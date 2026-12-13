/*
 * build-derived-data.mjs
 * ----------------------
 * Offline training pipeline for the InterviewAce own-NLP engine.
 * Downloads are NOT done here; raw datasets live OUTSIDE the repo
 * (default: server/scripts/nlp-datasets/, gitignored; override with
 * the NLP_DATASETS_DIR env var) and must NEVER be committed.
 * Only derived statistics (IDF table, Naive Bayes parameters) are
 * written into server/src/nlp/data/, plus two human-review reports
 * (skill-candidates.md, calibration-report.md) into the datasets dir.
 * Full guide: server/scripts/README.md.
 *
 * Datasets (see server/src/nlp/DATA.md for full provenance):
 *   resumes-kaggle.csv  2,484 resumes, 24 categories
 *                       (Kaggle snehaanbhawal via HF mirror, CC0/apache-2.0)
 *   jobs-india.json     2,500 Indian job postings
 *                       (HF oksomu/role-radar-dataset, apache-2.0)
 *   ats-*.csv           6.4K resumes with external ATS scores
 *                       (HF 0xnbk/resume-ats-score-v1-en, apache-2.0)
 *
 * Processing deliberately imports the engine's own extractTerms/stem/
 * tokenize so training tokenization matches runtime tokenization
 * exactly — a model trained on differently-tokenized text would be
 * silently wrong at inference time.
 *
 * Re-runnable:  node server/scripts/build-derived-data.mjs
 *   (from repo root; datasets in server/scripts/nlp-datasets/ or
 *   NLP_DATASETS_DIR=/path/to/datasets node server/scripts/build-derived-data.mjs)
 * Deterministic: fixed RNG seed for holdout split and samples.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ENGINE = path.resolve(HERE, "../src/nlp");
const DATA_DIR = path.join(ENGINE, "data");

/*
 * Raw datasets are NOT in this repo and must never be committed.
 * They live in DATASETS_DIR (default: server/scripts/nlp-datasets/,
 * gitignored; override with the NLP_DATASETS_DIR env var). See
 * server/scripts/README.md for download sources.
 */
const DATASETS_DIR =
  process.env.NLP_DATASETS_DIR || path.join(HERE, "nlp-datasets");
const REQUIRED_DATASETS = ["resumes-kaggle.csv", "jobs-india.json", "ats-validation.csv"];
const missingDatasets = REQUIRED_DATASETS.filter(
  (file) => !fs.existsSync(path.join(DATASETS_DIR, file))
);
if (missingDatasets.length > 0) {
  console.error(
    `Missing dataset file(s): ${missingDatasets.join(", ")}\n` +
      `Expected in: ${DATASETS_DIR}\n` +
      `Download them per server/scripts/README.md, place them there ` +
      `(or set NLP_DATASETS_DIR to the folder containing them), ` +
      `then re-run. Raw datasets must never be committed to the repo.`
  );
  process.exit(1);
}

/*
 * corpus.js statically imports the derived data files. On a first run
 * (or after deleting them) those files may not exist yet, which would
 * make even importing the engine fail before we can regenerate them.
 * Write empty placeholders first; they are overwritten below with the
 * real tables before the calibration step imports the analyzer.
 */
fs.mkdirSync(DATA_DIR, { recursive: true });
for (const [file, body] of [
  [
    "idfTable.js",
    "export const IDF_DOC_COUNT = 0;\nexport const IDF_TABLE = {};\nexport const SKILL_IDF_TABLE = {};\n",
  ],
  [
    "naiveBayesModel.js",
    "export const NB_MODEL = { labels: [], logPriors: {}, backgroundLogProb: {}, logLikelihoods: {}, vocabulary: [] };\n",
  ],
]) {
  const p = path.join(DATA_DIR, file);
  if (!fs.existsSync(p)) fs.writeFileSync(p, body);
}

const { extractTerms, STOPWORDS } = await import(
  path.join(ENGINE, "corpus.js")
);
const { stem } = await import(path.join(ENGINE, "stemmer.js"));
const { normalizeText, tokenize } = await import(
  path.join(ENGINE, "tokenizer.js")
);
const { SKILL_CATEGORIES } = await import(
  path.join(ENGINE, "skillsDictionary.js")
);
const { COMMON_WORDS, EXTRA_WHITELIST } = await import(
  path.join(ENGINE, "wordlist.js")
);

/* ------------------------------------------------------------------ */
/* Small utilities                                                     */
/* ------------------------------------------------------------------ */

/* Deterministic RNG (mulberry32) so splits/samples are reproducible. */
const mulberry32 = (seed) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const rng = mulberry32(42);

const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const round = (x, digits) => {
  const f = 10 ** digits;
  return Math.round(x * f) / f;
};

/*
 * Minimal RFC-4180 CSV parser: quoted fields may contain commas,
 * newlines and doubled quotes. The resume CSVs need all three.
 * Slice-based (indexOf scanning, not char-by-char concatenation) so
 * the 56MB resume file parses without exhausting the heap.
 * Returns an array of row objects keyed by the header row.
 */
const parseCsv = (text) => {
  const rows = [];
  let row = [];
  let i = 0;
  const n = text.length;
  while (i < n) {
    let field;
    if (text[i] === '"') {
      /* Quoted field: scan for the closing quote, "" is an escape. */
      let j = i + 1;
      const parts = [];
      for (;;) {
        const quote = text.indexOf('"', j);
        if (quote === -1) {
          parts.push(text.slice(j));
          j = n;
          break;
        }
        if (text[quote + 1] === '"') {
          parts.push(text.slice(j, quote), '"');
          j = quote + 2;
        } else {
          parts.push(text.slice(j, quote));
          j = quote + 1;
          break;
        }
      }
      field = parts.join("");
      i = j;
    } else {
      let end = i;
      while (end < n && text[end] !== "," && text[end] !== "\n") end++;
      field = text.slice(i, end).replace(/\r$/, "");
      i = end;
    }
    row.push(field);
    if (text[i] === ",") {
      i++;
      if (i >= n) row.push("");
    } else if (text[i] === "\n") {
      i++;
      rows.push(row);
      row = [];
    } else if (i < n) {
      /* Unexpected character after a quoted field: skip to delimiter. */
      while (i < n && text[i] !== "," && text[i] !== "\n") i++;
    }
  }
  if (row.length > 0) rows.push(row);
  const [header, ...body] = rows.filter((r) => r.length > 1);
  return body.map((r) =>
    Object.fromEntries(header.map((h, idx) => [h.trim(), r[idx] ?? ""]))
  );
};

const percentile = (sorted, p) =>
  sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];

const stats = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const mean = values.reduce((s, v) => s + v, 0) / values.length;
  return {
    n: values.length,
    mean: round(mean, 1),
    median: percentile(sorted, 0.5),
    p10: percentile(sorted, 0.1),
    p90: percentile(sorted, 0.9),
    min: sorted[0],
    max: sorted[sorted.length - 1],
  };
};

const pearson = (xs, ys) => {
  const n = xs.length;
  const mx = xs.reduce((s, v) => s + v, 0) / n;
  const my = ys.reduce((s, v) => s + v, 0) / n;
  let num = 0;
  let dx = 0;
  let dy = 0;
  for (let i = 0; i < n; i++) {
    num += (xs[i] - mx) * (ys[i] - my);
    dx += (xs[i] - mx) ** 2;
    dy += (ys[i] - my) ** 2;
  }
  return num / Math.sqrt(dx * dy);
};

/* Serialize a flat {key: number} map compactly, wrapped for diffs. */
const serializeNumberMap = (obj, indent = "  ") => {
  const entries = Object.entries(obj).map(
    ([k, v]) => `${JSON.stringify(k)}:${v}`
  );
  const lines = [];
  let line = indent;
  for (const entry of entries) {
    if (line.length + entry.length > 110 && line.trim().length > 0) {
      lines.push(line);
      line = indent;
    }
    line += entry + ",";
  }
  if (line.trim().length > 0) lines.push(line.replace(/,$/, ""));
  return `{\n${lines.join("\n")}\n}`;
};

/* ------------------------------------------------------------------ */
/* 1. Load datasets                                                    */
/* ------------------------------------------------------------------ */

console.log("Loading datasets...");
let resumeRows = parseCsv(
  fs.readFileSync(path.join(DATASETS_DIR, "resumes-kaggle.csv"), "utf8")
);
const resumes = resumeRows
  .map((r) => ({
    text: (r.Resume_str || "").trim(),
    category: (r.Category || "").trim(),
  }))
  .filter((r) => r.text.length > 0 && r.category.length > 0);
resumeRows = null; /* free the HTML column; only text+category are used */

const jobs = JSON.parse(
  fs.readFileSync(path.join(DATASETS_DIR, "jobs-india.json"), "utf8")
);
const jobList = Array.isArray(jobs) ? jobs : jobs.jobs || [];
const jdTexts = jobList
  .map((j) => (j.description || "").trim())
  .filter((t) => t.length > 0);

const categories = [...new Set(resumes.map((r) => r.category))].sort();
const categoryCounts = Object.fromEntries(
  categories.map((c) => [c, resumes.filter((r) => r.category === c).length])
);
console.log(
  `Resumes: ${resumes.length} across ${categories.length} categories`
);
console.log("Category counts:", categoryCounts);
console.log(`Indian JDs: ${jdTexts.length} descriptions`);

/*
 * Label-leakage handling: every Kaggle resume starts with a job-title
 * header line ("HR ADMINISTRATOR/MARKETING ASSOCIATE") that nearly
 * copies the category label. Training a classifier on it would inflate
 * holdout accuracy and teach the model to read titles, not resumes.
 * Strip the first non-empty line for classifier training. IDF keeps
 * the full text (title vocabulary is legitimate corpus statistics).
 */
const stripTitleLine = (text) => {
  const lines = text.split("\n");
  const first = lines.findIndex((l) => l.trim().length > 0);
  if (first === -1) return text;
  const rest = lines.slice(first + 1).join("\n");
  /*
   * Only strip a SHORT first line with substantial text after it.
   * Many resumes in this dataset are flattened to a single line;
   * stripping that "line" would empty the document (measured: most
   * resumes, and the classifier then predicts the highest prior for
   * all of them). A long first line is content, not a title header.
   * classifier.js applies the identical rule at inference.
   */
  return lines[first].trim().length <= 80 && rest.trim().length > 200
    ? rest
    : text;
};

/*
 * Term extraction once per document, reused by every step below.
 * extractTerms returns rich objects; immediately compact to
 * Map<stem, count> (the only thing IDF/NB need) and keep a surface-
 * form tally for skill mining. Retaining 5,000 rich term maps plus
 * the raw CSV would exhaust the heap.
 */
console.log("Extracting terms (engine tokenizer/stemmer)...");
const surfaceTally = new Map(); /* stem -> Map<surface, docs> */
const compactTerms = (text, tallySurfaces = false) => {
  const counts = new Map();
  for (const [term, { count, surface }] of extractTerms(text)) {
    counts.set(term, count);
    if (tallySurfaces) {
      if (!surfaceTally.has(term)) surfaceTally.set(term, new Map());
      const perSurface = surfaceTally.get(term);
      perSurface.set(surface, (perSurface.get(surface) || 0) + 1);
    }
  }
  return counts;
};
const resumeTermsFull = resumes.map((r) => compactTerms(r.text, true));
const resumeTermsStripped = resumes.map((r) =>
  compactTerms(stripTitleLine(r.text))
);
const jdTerms = jdTexts.map((t) => compactTerms(t, true));
const bestSurface = (term) => {
  const perSurface = surfaceTally.get(term);
  if (!perSurface) return term;
  return [...perSurface.entries()].sort((a, b) => b[1] - a[1])[0][0];
};

/* ------------------------------------------------------------------ */
/* 2. Real IDF over resumes + JDs                                      */
/* ------------------------------------------------------------------ */

/*
 * Same smoothing as corpus.js: idf = ln((N+1)/(df+1)) + 1.
 * Vocabulary pruning: df >= 3 (below that a term is a name/typo, not
 * vocabulary) and df <= 60% of docs (above that it is filler), capped
 * at ~20,000 terms by document frequency.
 */
const DOC_COUNT = resumes.length + jdTexts.length;
const idfOfDf = (df) => Math.log((DOC_COUNT + 1) / (df + 1)) + 1;

const dfAll = new Map();
for (const terms of [...resumeTermsFull, ...jdTerms]) {
  for (const term of terms.keys()) dfAll.set(term, (dfAll.get(term) || 0) + 1);
}

const idfEntries = [...dfAll.entries()]
  .filter(([, df]) => df >= 3 && df <= 0.6 * DOC_COUNT)
  .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  .slice(0, 20000)
  .sort((a, b) => a[0].localeCompare(b[0]));

const idfTable = Object.fromEntries(
  idfEntries.map(([term, df]) => [term, round(idfOfDf(df), 3)])
);
console.log(
  `IDF: ${dfAll.size} distinct terms -> ${idfEntries.length} kept ` +
    `(df 3..${Math.floor(0.6 * DOC_COUNT)}, cap 20000), N=${DOC_COUNT}`
);

/*
 * Skill IDF: document frequency of each dictionary skill across the
 * same corpus, using the analyzer's boundary-aware alias matching
 * (replicated here; analyzer does not export its matchers). This
 * replaces the 16-document skill IDF so skill features and term
 * features share one statistical scale.
 */
const NO_BARE_NAME = new Set(["C", "Go", "R", "Less", "Render"]);
const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const skillMatchers = Object.values(SKILL_CATEGORIES)
  .flat()
  .map(([name, ...aliases]) => {
    const forms = NO_BARE_NAME.has(name) ? aliases : [name, ...aliases];
    const pattern = [...new Set(forms.map((f) => f.toLowerCase()))]
      .sort((a, b) => b.length - a.length)
      .map(escapeRegExp)
      .join("|");
    return {
      name,
      regex: new RegExp(`(?<![a-z0-9.])(?:${pattern})(?![a-z0-9])`),
    };
  });

const skillDf = new Map(skillMatchers.map(({ name }) => [name, 0]));
/*
 * Prefilter: a skill can only match if the first token of one of its
 * forms appears in the document. Checking that against a token set
 * avoids running 258 regexes over every one of ~5,000 documents.
 */
const skillFirstTokens = new Map(
  Object.values(SKILL_CATEGORIES)
    .flat()
    .map(([name, ...aliases]) => {
      const forms = NO_BARE_NAME.has(name) ? aliases : [name, ...aliases];
      return [
        name,
        forms.map(
          (f) =>
            f.toLowerCase().split(/[^a-z0-9+#]+/).filter(Boolean)[0] || ""
        ),
      ];
    })
);
for (const text of [...resumes.map((r) => r.text), ...jdTexts]) {
  const normalized = normalizeText(text);
  const docTokens = new Set(
    (normalized.match(/[a-z0-9][a-z0-9.+#-]*/g) || []).flatMap((t) => [
      t.replace(/[.+-]+$/, ""),
      ...t.split(/[^a-z0-9+#]+/).filter(Boolean),
    ])
  );
  for (const { name, regex } of skillMatchers) {
    const possible = skillFirstTokens
      .get(name)
      .some((token) => docTokens.has(token));
    if (possible && regex.test(normalized)) {
      skillDf.set(name, skillDf.get(name) + 1);
    }
  }
}
const skillIdfTable = Object.fromEntries(
  [...skillDf.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([name, df]) => [name, round(idfOfDf(df), 3)])
);
const unseenSkills = [...skillDf.entries()].filter(([, df]) => df === 0);
console.log(
  `Skill IDF: ${skillDf.size} skills, ${unseenSkills.length} never seen ` +
    `in corpus (${unseenSkills.map(([n]) => n).join(", ") || "none"})`
);

/* ------------------------------------------------------------------ */
/* 3. Multinomial Naive Bayes resume-category classifier               */
/* ------------------------------------------------------------------ */

/*
 * Multinomial NB over stemmed term counts:
 *   score(c) = log P(c) + sum_t count(t) * log P(t|c)
 *   P(t|c)   = (count(t,c) + alpha) / (tokens(c) + alpha * V)
 * with Laplace smoothing alpha = 1 and V = training vocabulary size
 * (terms with df >= 2 in the training split).
 *
 * Shipped model prunes each class to ~400 terms ranked by class
 * document frequency x likelihood ratio
 * (log P(t|c) - log P(t|background)): expected evidence per resume.
 * Two traps measured on the holdout split, both ~26% accuracy:
 *  - Ranking by ratio alone fills the model with ultra-rare proper
 *    nouns (a chef resume's "sodexo", "sullivan") and prunes away
 *    core vocabulary ("kitchen", "food", "menu").
 *  - Keeping only positive evidence erases negative evidence: IT
 *    keeps generic terms ("system", "software") with positive
 *    delta, while other classes' below-background rates for those
 *    terms are replaced by the neutral background fallback, so IT
 *    accumulates spurious evidence on every resume and wins
 *    everywhere. Fix: keep both tails — top 300 positive-rank and
 *    top 100 negative-rank terms per class. Terms in the union vocabulary but pruned
 * from a class fall back to the pooled background log-probability
 * P(t|background) — the same for every class, so they contribute no
 * class evidence either way. (The obvious alternative, each class's
 * smoothed unseen-term probability, is a trap: classes with fewer
 * training tokens get a higher default, and hundreds of pruned terms
 * then systematically favour small classes. Measured: 4% holdout
 * accuracy with per-class defaults vs. the background fallback.)
 * Terms outside the vocabulary are ignored at inference.
 *
 * Alpha is selected on the holdout split (1 vs 0.1) and the winner
 * is retrained on 100% of the data for shipping.
 */
const TOP_POSITIVE_PER_CLASS = 300;
const TOP_NEGATIVE_PER_CLASS = 100;
const TOP_TERMS_PER_CLASS = TOP_POSITIVE_PER_CLASS + TOP_NEGATIVE_PER_CLASS;

const trainNaiveBayes = (docs, alpha) => {
  // docs: [{ category, terms: Map<stem, count> }]
  const classDocs = new Map(categories.map((c) => [c, 0]));
  const classTermCounts = new Map(categories.map((c) => [c, new Map()]));
  const classTermDf = new Map(categories.map((c) => [c, new Map()]));
  const classTokens = new Map(categories.map((c) => [c, 0]));
  const backgroundCounts = new Map();
  const trainDf = new Map();
  let backgroundTokens = 0;

  for (const doc of docs) {
    classDocs.set(doc.category, classDocs.get(doc.category) + 1);
    for (const [term, count] of doc.terms) {
      const perClass = classTermCounts.get(doc.category);
      perClass.set(term, (perClass.get(term) || 0) + count);
      const perClassDf = classTermDf.get(doc.category);
      perClassDf.set(term, (perClassDf.get(term) || 0) + 1);
      classTokens.set(doc.category, classTokens.get(doc.category) + count);
      backgroundCounts.set(term, (backgroundCounts.get(term) || 0) + count);
      backgroundTokens += count;
      trainDf.set(term, (trainDf.get(term) || 0) + 1);
    }
  }

  const vocabulary = new Set(
    [...trainDf.entries()].filter(([, df]) => df >= 2).map(([t]) => t)
  );
  const V = vocabulary.size;

  const logPriors = {};
  const logLikelihoods = {};
  const keptVocabulary = new Set();

  for (const category of categories) {
    logPriors[category] = round(
      Math.log(classDocs.get(category) / docs.length),
      4
    );
    const denom = classTokens.get(category) + alpha * V;

    const scored = [];
    for (const [term, count] of classTermCounts.get(category)) {
      if (!vocabulary.has(term) || count < 3) continue;
      const logP = Math.log((count + alpha) / denom);
      const logBackground = Math.log(
        (backgroundCounts.get(term) + alpha) /
          (backgroundTokens + alpha * V)
      );
      const ratio = logP - logBackground;
      const dfInClass = classTermDf.get(category).get(term) || 0;
      scored.push({ term, logP, rank: dfInClass * ratio });
    }
    const positives = scored
      .filter((s) => s.rank > 0)
      .sort((a, b) => b.rank - a.rank)
      .slice(0, TOP_POSITIVE_PER_CLASS);
    const negatives = scored
      .filter((s) => s.rank < 0)
      .sort((a, b) => a.rank - b.rank)
      .slice(0, TOP_NEGATIVE_PER_CLASS);
    logLikelihoods[category] = Object.fromEntries(
      [...positives, ...negatives]
        .sort((a, b) => a.term.localeCompare(b.term))
        .map(({ term, logP }) => {
          keptVocabulary.add(term);
          return [term, round(logP, 4)];
        })
    );
  }

  const backgroundLogProb = Object.fromEntries(
    [...keptVocabulary]
      .sort()
      .map((term) => [
        term,
        round(
          Math.log(
            (backgroundCounts.get(term) + alpha) /
              (backgroundTokens + alpha * V)
          ),
          4
        ),
      ])
  );

  return {
    labels: categories,
    logPriors,
    backgroundLogProb,
    logLikelihoods,
    vocabulary: [...keptVocabulary].sort(),
  };
};

const predict = (model, terms) => {
  const vocab = new Set(model.vocabulary);
  const scores = model.labels.map((label) => {
    let score = model.logPriors[label];
    const likelihoods = model.logLikelihoods[label];
    for (const [term, count] of terms) {
      if (!vocab.has(term)) continue;
      score += count * (likelihoods[term] ?? model.backgroundLogProb[term]);
    }
    return { label, score };
  });
  scores.sort((a, b) => b.score - a.score);
  return scores;
};

/* Stratified 80/20 holdout evaluation (title line stripped). */
const docsStripped = resumes.map((r, i) => ({
  category: r.category,
  terms: resumeTermsStripped[i],
}));
const trainDocs = [];
const testDocs = [];
for (const category of categories) {
  const inCategory = shuffle(
    docsStripped.filter((d) => d.category === category)
  );
  const cut = Math.floor(inCategory.length * 0.8);
  trainDocs.push(...inCategory.slice(0, cut));
  testDocs.push(...inCategory.slice(cut));
}
const evaluateHoldout = (alpha) => {
  const model = trainNaiveBayes(trainDocs, alpha);
  let correct = 0;
  const perClass = new Map(
    categories.map((c) => [c, { correct: 0, total: 0 }])
  );
  const confusions = new Map();
  for (const doc of testDocs) {
    const [top] = predict(model, doc.terms);
    const entry = perClass.get(doc.category);
    entry.total += 1;
    if (top.label === doc.category) {
      correct += 1;
      entry.correct += 1;
    } else {
      const key = `${doc.category} -> ${top.label}`;
      confusions.set(key, (confusions.get(key) || 0) + 1);
    }
  }
  return { alpha, accuracy: correct / testDocs.length, perClass, confusions };
};
const holdoutResults = [1, 0.1].map(evaluateHoldout);
for (const r of holdoutResults) {
  console.log(
    `  alpha=${r.alpha}: holdout accuracy ${(r.accuracy * 100).toFixed(1)}%`
  );
}
const bestHoldout = holdoutResults.sort((a, b) => b.accuracy - a.accuracy)[0];
const ALPHA = bestHoldout.alpha;
const perClass = bestHoldout.perClass;
const confusions = bestHoldout.confusions;
const holdoutAccuracy = bestHoldout.accuracy;
console.log(
  `\nNaive Bayes holdout: train ${trainDocs.length} / test ${testDocs.length}, ` +
    `accuracy ${(holdoutAccuracy * 100).toFixed(1)}%`
);
for (const category of ["INFORMATION-TECHNOLOGY", "ENGINEERING"]) {
  const { correct: c, total } = perClass.get(category);
  console.log(
    `  ${category}: ${c}/${total} = ${((c / total) * 100).toFixed(1)}%`
  );
}
console.log(
  "  Top confusions:",
  [...confusions.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([k, v]) => `${k} (${v})`)
    .join("; ")
);

/* Retrain on 100% for the shipped model. */
const nbModel = trainNaiveBayes(docsStripped, ALPHA);
console.log(
  `Shipped NB model: alpha=${ALPHA}, vocabulary ${nbModel.vocabulary.length} terms, ` +
    `${categories.length} classes x <=${TOP_TERMS_PER_CLASS} terms`
);

const SKIP_MINING = process.env.SKIP_MINING === "1";
const SKIP_CALIBRATION = process.env.SKIP_CALIBRATION === "1";

/* ------------------------------------------------------------------ */
/* 4. Skill-mining report (review only — dictionary NOT edited)        */
/* ------------------------------------------------------------------ */

/*
 * Frequent terms/bigrams in tech resumes (IT + Engineering) and
 * Indian tech JDs that the dictionary does not know, ranked by
 * frequency x specificity (lift vs non-tech resumes) so generic
 * resume English ("management", "development") does not crowd out
 * genuine tech vocabulary. Human review decides what enters the
 * dictionary; this script never edits it.
 */
if (!SKIP_MINING) {
const TECH_CATEGORIES = new Set(["INFORMATION-TECHNOLOGY", "ENGINEERING"]);
const TECH_ROLE_FAMILIES = new Set([
  "fullstack", "backend", "frontend", "devops", "data", "mobile",
  "systems", "engineering", "software", "qa", "ml", "ai",
]);
const techJdIndexes = jobList
  .map((j, i) => ({ j, i }))
  .filter(({ j }) =>
    TECH_ROLE_FAMILIES.has(String(j.role_family_hint || "").toLowerCase())
  )
  .map(({ i }) => i);
const jdMiningIndexes =
  techJdIndexes.length >= 100 ? techJdIndexes : jdTexts.map((_, i) => i);

const dictionaryForms = new Set();
for (const skills of Object.values(SKILL_CATEGORIES)) {
  for (const [name, ...aliases] of skills) {
    for (const form of [name, ...aliases]) {
      dictionaryForms.add(form.toLowerCase());
      dictionaryForms.add(stem(form.toLowerCase()));
      /* Stemmed token sequence, so bigram candidates ("backend
       * develop") match multiword dictionary entries. */
      dictionaryForms.add(
        form.toLowerCase().split(/\s+/).map((w) => stem(w)).join(" ")
      );
      for (const part of form.toLowerCase().split(/[^a-z0-9+#]+/)) {
        if (part) dictionaryForms.add(stem(part));
      }
    }
  }
}
const commonWordSet = new Set(
  [...COMMON_WORDS, ...EXTRA_WHITELIST.split(/\s+/)]
    .map((w) => w.trim().toLowerCase())
    .filter(Boolean)
);

const aggregateDf = (termMaps) => {
  const df = new Map();
  for (const terms of termMaps) {
    for (const term of terms.keys()) {
      df.set(term, (df.get(term) || 0) + 1);
    }
  }
  return { df };
};

const techResumeIdx = resumes
  .map((r, i) => (TECH_CATEGORIES.has(r.category) ? i : -1))
  .filter((i) => i >= 0);
const otherResumeIdx = resumes
  .map((r, i) => (TECH_CATEGORIES.has(r.category) ? -1 : i))
  .filter((i) => i >= 0);

const techAgg = aggregateDf(techResumeIdx.map((i) => resumeTermsFull[i]));
const otherAgg = aggregateDf(otherResumeIdx.map((i) => resumeTermsFull[i]));
const jdAgg = aggregateDf(jdMiningIndexes.map((i) => jdTerms[i]));

const liftOf = (dfTarget, targetDocs, dfOther, otherDocs) =>
  (dfTarget / targetDocs) / ((dfOther + 1) / (otherDocs + 1));

/* Resume/JD boilerplate stems: frequent everywhere, never skills. */
const BOILERPLATE = new Set([
  "technolog", "tool", "solut", "requir", "project", "skill",
  "support", "build", "implement", "product", "collabor", "like",
  "standard", "remot", "enterpris", "domain", "improv", "connect",
  "scalabl", "candid", "role", "respons", "experi", "knowledg",
  "abil", "strong", "excellent", "good", "new", "work", "team",
]);

const unigramCandidates = [];
for (const [term, dfTech] of techAgg.df) {
  const dfJd = jdAgg.df.get(term) || 0;
  const dfCombined = dfTech + dfJd;
  if (dfCombined < 25 || term.length < 3) continue;
  if (dictionaryForms.has(term) || BOILERPLATE.has(term)) continue;
  const lift = liftOf(
    dfTech,
    techResumeIdx.length,
    otherAgg.df.get(term) || 0,
    otherResumeIdx.length
  );
  if (lift < 2) continue;
  unigramCandidates.push({
    term,
    surface: bestSurface(term),
    dfTech,
    dfJd,
    lift,
    inWordlist: commonWordSet.has(term),
    score: Math.sqrt(dfCombined) * Math.log(1 + lift),
  });
}
unigramCandidates.sort((a, b) => b.score - a.score);

/* Bigrams over adjacent content tokens (stemmed, stopwords removed). */
const bigramDf = (texts) => {
  const df = new Map();
  const surfaces = new Map();
  for (const text of texts) {
    const tokens = tokenize(normalizeText(text))
      .filter((t) => /[a-z]/.test(t) && t.length >= 2 && !STOPWORDS.has(t))
      .map((t) => ({ surface: t, stemmed: stem(t) }));
    const seen = new Set();
    for (let i = 0; i + 1 < tokens.length; i++) {
      const key = `${tokens[i].stemmed} ${tokens[i + 1].stemmed}`;
      if (seen.has(key)) continue;
      seen.add(key);
      df.set(key, (df.get(key) || 0) + 1);
      if (!surfaces.has(key)) {
        surfaces.set(key, `${tokens[i].surface} ${tokens[i + 1].surface}`);
      }
    }
  }
  return { df, surfaces };
};

const techBigram = bigramDf(techResumeIdx.map((i) => resumes[i].text));
const otherBigram = bigramDf(otherResumeIdx.map((i) => resumes[i].text));
const jdBigram = bigramDf(jdMiningIndexes.map((i) => jdTexts[i]));

const bigramCandidates = [];
for (const [term, dfTech] of techBigram.df) {
  const dfJd = jdBigram.df.get(term) || 0;
  if (dfTech + dfJd < 15) continue;
  if (dictionaryForms.has(term)) continue;
  const lift = liftOf(
    dfTech,
    techResumeIdx.length,
    otherBigram.df.get(term) || 0,
    otherResumeIdx.length
  );
  if (lift < 3) continue;
  bigramCandidates.push({
    term,
    surface: techBigram.surfaces.get(term) || term,
    dfTech,
    dfJd,
    lift,
    score: Math.sqrt(dfTech + dfJd) * Math.log(1 + lift),
  });
}
bigramCandidates.sort((a, b) => b.score - a.score);

const skillReport = [
  "# Skill-mining candidates (review only — dictionary not edited)",
  "",
  `Sources: ${techResumeIdx.length} IT+Engineering resumes (Kaggle), ` +
    `${jdMiningIndexes.length} Indian tech JDs (role-radar), lift vs ` +
    `${otherResumeIdx.length} non-tech resumes. Ranked by ` +
    "sqrt(df) x ln(1+lift). df = documents containing the term.",
  "",
  "## Unigrams (top 30)",
  "",
  "| candidate | surface | df tech resumes | df Indian JDs | lift | common word? |",
  "|---|---|---|---|---|---|",
  ...unigramCandidates
    .slice(0, 30)
    .map(
      (c) =>
        `| ${c.term} | ${c.surface} | ${c.dfTech} | ${c.dfJd} | ${c.lift.toFixed(1)} | ${c.inWordlist ? "yes" : "no"} |`
    ),
  "",
  "## Bigrams (top 30)",
  "",
  "| candidate | df tech resumes | df Indian JDs | lift |",
  "|---|---|---|---|",
  ...bigramCandidates
    .slice(0, 30)
    .map(
      (c) =>
        `| ${c.surface} | ${c.dfTech} | ${c.dfJd} | ${c.lift.toFixed(1)} |`
    ),
  "",
].join("\n");
fs.writeFileSync(path.join(DATASETS_DIR, "skill-candidates.md"), skillReport);
console.log("\nTop unigram skill candidates:");
for (const c of unigramCandidates.slice(0, 20)) {
  console.log(
    `  ${c.surface} (stem ${c.term}) techDf=${c.dfTech} jdDf=${c.dfJd} lift=${c.lift.toFixed(1)}${c.inWordlist ? " [common word]" : ""}`
  );
}
console.log("Top bigram skill candidates:");
for (const c of bigramCandidates.slice(0, 10)) {
  console.log(
    `  ${c.surface} techDf=${c.dfTech} jdDf=${c.dfJd} lift=${c.lift.toFixed(1)}`
  );
}

}

/* ------------------------------------------------------------------ */
/* 5. Write derived data files                                         */
/* ------------------------------------------------------------------ */

const GENERATED_HEADER = `/*
 * GENERATED FILE — do not edit by hand.
 * Produced by server/scripts/build-derived-data.mjs from:
 *   - Kaggle Resume Dataset (snehaanbhawal, via HF mirror;
 *     CC0 / apache-2.0): ${resumes.length} resumes, ${categories.length} categories
 *   - HF oksomu/role-radar-dataset (apache-2.0):
 *     ${jdTexts.length} Indian job descriptions
 * Only derived statistics are stored here — no raw resume or job
 * text. See DATA.md for provenance and retraining instructions.
 */`;

fs.writeFileSync(
  path.join(DATA_DIR, "idfTable.js"),
  `${GENERATED_HEADER}

/* Documents the IDF statistics were computed over (resumes + JDs). */
export const IDF_DOC_COUNT = ${DOC_COUNT};

/*
 * Term -> inverse document frequency, idf = ln((N+1)/(df+1)) + 1,
 * terms stemmed with the engine stemmer, pruned to df >= 3 and
 * df <= 60% of documents, capped at 20,000 terms by df.
 */
export const IDF_TABLE = ${serializeNumberMap(idfTable)};

/*
 * Dictionary skill -> IDF by the same formula, from skill document
 * frequency across the same corpus (boundary-aware alias matching).
 */
export const SKILL_IDF_TABLE = ${serializeNumberMap(skillIdfTable)};
`
);

fs.writeFileSync(
  path.join(DATA_DIR, "naiveBayesModel.js"),
  `${GENERATED_HEADER}

/*
 * Multinomial Naive Bayes resume-category model: class priors,
 * pooled background log-probabilities (fallback for terms pruned
 * from a class), and per-class term log-likelihoods pruned to the
 * top ${TOP_TERMS_PER_CLASS} terms
 * per class by likelihood ratio vs the pooled background. Trained on
 * title-line-stripped resumes (label-leakage control), Laplace
 * alpha = ${ALPHA}. Holdout accuracy and method: see DATA.md.
 */
export const NB_MODEL = {
  labels: ${JSON.stringify(nbModel.labels)},
  logPriors: ${serializeNumberMap(nbModel.logPriors)},
  backgroundLogProb: ${serializeNumberMap(nbModel.backgroundLogProb)},
  vocabulary: ${JSON.stringify(nbModel.vocabulary)},
  logLikelihoods: {
${categories
  .map(
    (c) => `    ${JSON.stringify(c)}: ${serializeNumberMap(nbModel.logLikelihoods[c], "      ")},`
  )
  .join("\n")}
  },
};
`
);

for (const file of ["idfTable.js", "naiveBayesModel.js"]) {
  const size = fs.statSync(path.join(DATA_DIR, file)).size;
  console.log(`Wrote data/${file}: ${(size / 1024).toFixed(0)} KB`);
}

/* ------------------------------------------------------------------ */
/* 6. Calibration report (report only — no formula changes)            */
/* ------------------------------------------------------------------ */

/*
 * Imported after data files are written so a re-run calibrates with
 * the freshly generated tables in place.
 */
if (!SKIP_CALIBRATION) {
const { analyzeResumeLocal } = await import(path.join(ENGINE, "analyzer.js"));

const scoreSample = (texts, label) => {
  const scores = [];
  let skipped = 0;
  let done = 0;
  for (const text of texts) {
    done += 1;
    if (done % 200 === 0) console.log(`  ${label}: ${done}/${texts.length}`);
    try {
      scores.push(analyzeResumeLocal(text).atsScore);
    } catch {
      skipped += 1;
    }
  }
  return { scores, skipped };
};

/* Stratified ~600-resume sample across all categories. */
const stratified = [];
for (const category of categories) {
  const inCategory = shuffle(resumes.filter((r) => r.category === category));
  const take = Math.max(
    1,
    Math.round((600 * inCategory.length) / resumes.length)
  );
  stratified.push(...inCategory.slice(0, take));
}
const kaggleSample = scoreSample(stratified.map((r) => r.text), "kaggle sample");
const kaggleStats = stats(kaggleSample.scores);

const itResumes = resumes.filter(
  (r) => r.category === "INFORMATION-TECHNOLOGY"
);
const itSample = scoreSample(itResumes.map((r) => r.text), "IT subset");
const itStats = stats(itSample.scores);

/* External ATS-score correlation on ~500 validation rows. */
const atsRows = parseCsv(
  fs.readFileSync(path.join(DATASETS_DIR, "ats-validation.csv"), "utf8")
).filter((r) => r.text && Number.isFinite(Number(r.ats_score)));
const atsSampleRows = shuffle(atsRows).slice(0, 500);
const ours = [];
const theirs = [];
let atsSkipped = 0;
let atsDone = 0;
for (const row of atsSampleRows) {
  atsDone += 1;
  if (atsDone % 200 === 0) console.log(`  ats validation: ${atsDone}/${atsSampleRows.length}`);
  try {
    ours.push(analyzeResumeLocal(row.text).atsScore);
    theirs.push(Number(row.ats_score));
  } catch {
    atsSkipped += 1;
  }
}
const correlation = pearson(ours, theirs);

const calibrationReport = [
  "# Calibration report (report only — no formula changes)",
  "",
  `Generated by build-derived-data.mjs. Analyzer run over real resumes;`,
  "ATS score distribution and external-score correlation.",
  "",
  "## Kaggle resumes, stratified sample (all 24 categories)",
  "",
  `- n scored: ${kaggleStats.n} (skipped ${kaggleSample.skipped})`,
  `- mean ${kaggleStats.mean}, median ${kaggleStats.median}, ` +
    `p10 ${kaggleStats.p10}, p90 ${kaggleStats.p90}, ` +
    `range ${kaggleStats.min}-${kaggleStats.max}`,
  "",
  "## Kaggle INFORMATION-TECHNOLOGY subset (all)",
  "",
  `- n scored: ${itStats.n} (skipped ${itSample.skipped})`,
  `- mean ${itStats.mean}, median ${itStats.median}, ` +
    `p10 ${itStats.p10}, p90 ${itStats.p90}, range ${itStats.min}-${itStats.max}`,
  "",
  "## External ATS scores (HF 0xnbk/resume-ats-score-v1-en, validation)",
  "",
  `- n compared: ${ours.length} (skipped ${atsSkipped})`,
  `- Pearson correlation (our atsScore vs their ats_score): ` +
    correlation.toFixed(3),
  `- our mean ${stats(ours).mean}, their mean ${stats(theirs).mean}`,
  "",
  "Notes: Kaggle resumes are mostly experienced US professionals",
  "(LiveCareer 2021), not Indian freshers — distribution is a sanity",
  "band, not a fresher target. Low absolute scores are expected:",
  "the analyzer is a tech-resume scorer (258-skill dictionary, core",
  "tech keywords, projects section), so non-tech and pre-2015 IT",
  "resumes score low on skills/keywords/projects by construction.",
  "External ATS scores come from a",
  "different, undisclosed formula; correlation measures agreement in",
  "ranking, not correctness.",
  "",
].join("\n");
fs.writeFileSync(path.join(DATASETS_DIR, "calibration-report.md"), calibrationReport);

console.log("\nCalibration:");
console.log(
  `  Kaggle stratified n=${kaggleStats.n} mean=${kaggleStats.mean} ` +
    `median=${kaggleStats.median} p10=${kaggleStats.p10} p90=${kaggleStats.p90}`
);
console.log(
  `  Kaggle IT n=${itStats.n} mean=${itStats.mean} median=${itStats.median} ` +
    `p10=${itStats.p10} p90=${itStats.p90}`
);
console.log(
  `  External ATS correlation r=${correlation.toFixed(3)} (n=${ours.length})`
);
}

console.log("\nDone.");
