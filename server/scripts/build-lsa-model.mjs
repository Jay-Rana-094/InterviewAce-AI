/*
 * build-lsa-model.mjs
 * -------------------
 * Offline training for Phase E3 semantic JD matching: Latent Semantic
 * Analysis (truncated SVD of the TF-IDF term-document matrix) over
 * the same corpus that feeds the IDF table and Naive Bayes
 * classifier — 2,483 Kaggle resumes + 2,500 Indian job descriptions
 * (see server/src/nlp/DATA.md for provenance). Raw datasets live
 * OUTSIDE the repo (default: server/scripts/nlp-datasets/,
 * gitignored; override with the NLP_DATASETS_DIR env var) and must
 * NEVER be committed; only the derived term embeddings are written
 * to server/src/nlp/data/lsaModel.js.
 * Full guide: server/scripts/README.md.
 *
 * Method:
 *   - Terms come from the engine's own extractTerms (tokenizer,
 *     stopwords, Porter stemmer), so training and runtime vocabulary
 *     agree exactly.
 *   - Vocab: stemmed terms with 5 <= df <= 40% of documents, capped
 *     at 8,500 by TF-IDF energy (sum of squared tfidf weights — the
 *     terms that carry the most variance in the matrix).
 *   - Matrix entries: sublinear tf * idf, idf = ln((N+1)/(df+1))+1
 *     (identical to corpus.js / idfTable.js), each document column
 *     L2-normalized so long resumes do not dominate the factors.
 *   - Truncated SVD, k = 96, via randomized SVD (Halko et al.):
 *     Gaussian sketch with oversampling 16, 2 power iterations with
 *     re-orthonormalization, then exact SVD of the small projected
 *     matrix via Jacobi eigendecomposition of B*B^T. Implemented
 *     here with typed arrays — training-time only, nothing ships.
 *   - Term embeddings are the rows of U*Sigma, int8-quantized with a
 *     per-row scale and base64-encoded (~1.2MB file). Runtime
 *     (server/src/nlp/semantic.js) embeds a document as the
 *     TF-IDF-weighted sum of its term vectors, L2-normalized, and
 *     compares resume vs JD by cosine — documents that use related
 *     vocabulary ("REST APIs" vs "backend services") land near each
 *     other even with few exact term matches. Component c is
 *     weighted by sigma_c^-0.5 at embed time (effective U*sqrt(Sigma)
 *     geometry): raw U*Sigma lets the first component (sigma1=19.1,
 *     a generic "professional document" direction) swamp the rest —
 *     a real MERN resume scored cosine 0.754 vs a full-stack JD and
 *     0.732 vs a data-analyst JD, nearly indistinguishable. With the
 *     tempering those become 0.716 vs 0.437. The calibration pairs
 *     printed below use the tempered embedding, identical to runtime.
 *
 * The script also prints calibration data: raw LSA cosines for
 * hand-written related/unrelated resume-JD pairs (not in the corpus)
 * and same/different-category corpus pairs. Those numbers set the
 * raw-cosine -> 0-100 curve documented in semantic.js; if you
 * retrain, re-check the curve against the printed pairs.
 *
 * Re-runnable:  node server/scripts/build-lsa-model.mjs
 *   (from repo root; datasets in server/scripts/nlp-datasets/ or
 *   NLP_DATASETS_DIR=/path/to/datasets node server/scripts/build-lsa-model.mjs)
 * Deterministic: fixed RNG seed for the Gaussian sketch.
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
const REQUIRED_DATASETS = ["resumes-kaggle.csv", "jobs-india.json"];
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

const TRAINED_ON = "2026-12-13"; // update when retraining
const K = 96; // latent dimensions kept
const OVERSAMPLE = 16;
const POWER_ITERATIONS = 2;
const VOCAB_CAP = 8500;
const MIN_DF = 5;
const MAX_DF_FRACTION = 0.4;

const { extractTerms, sublinearTf, termIdf } = await import(
  path.join(ENGINE, "corpus.js")
);

/* ------------------------------------------------------------------ */
/* Small utilities (mirrors build-derived-data.mjs)                    */
/* ------------------------------------------------------------------ */

const mulberry32 = (seed) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const rng = mulberry32(42);

/* Standard-normal samples via Box-Muller on the seeded RNG. */
let spareGaussian = null;
const gaussian = () => {
  if (spareGaussian !== null) {
    const value = spareGaussian;
    spareGaussian = null;
    return value;
  }
  let u = 0;
  let v = 0;
  while (u === 0) u = rng();
  v = rng();
  const magnitude = Math.sqrt(-2 * Math.log(u));
  spareGaussian = magnitude * Math.sin(2 * Math.PI * v);
  return magnitude * Math.cos(2 * Math.PI * v);
};

const parseCsv = (text) => {
  const rows = [];
  let row = [];
  let i = 0;
  const n = text.length;
  while (i < n) {
    let field;
    if (text[i] === '"') {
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
      while (i < n && text[i] !== "," && text[i] !== "\n") i++;
    }
  }
  if (row.length > 0) rows.push(row);
  const [header, ...body] = rows.filter((r) => r.length > 1);
  return body.map((r) =>
    Object.fromEntries(header.map((h, idx) => [h.trim(), r[idx] ?? ""]))
  );
};

const round = (x, digits) => {
  const f = 10 ** digits;
  return Math.round(x * f) / f;
};

/* ------------------------------------------------------------------ */
/* 1. Load corpus (same parsing as build-derived-data.mjs)             */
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
resumeRows = null;

const jobs = JSON.parse(
  fs.readFileSync(path.join(DATASETS_DIR, "jobs-india.json"), "utf8")
);
const jobList = Array.isArray(jobs) ? jobs : jobs.jobs || [];
const jdTexts = jobList
  .map((j) => (j.description || "").trim())
  .filter((t) => t.length > 0);

const docs = [...resumes.map((r) => r.text), ...jdTexts];
const N = docs.length;
console.log(
  `Corpus: ${resumes.length} resumes + ${jdTexts.length} JDs = ${N} documents`
);

/* ------------------------------------------------------------------ */
/* 2. Term extraction, document frequencies, vocabulary                */
/* ------------------------------------------------------------------ */

console.log("Extracting terms...");
const docTerms = docs.map((text) => extractTerms(text));

const df = new Map();
for (const terms of docTerms) {
  for (const term of terms.keys()) {
    df.set(term, (df.get(term) || 0) + 1);
  }
}

const idf = (freq) => Math.log((N + 1) / (freq + 1)) + 1;
const maxDf = Math.floor(MAX_DF_FRACTION * N);

/*
 * Importance = TF-IDF energy, sum over documents of (tf*idf)^2.
 * This is exactly each term's contribution to ||A||_F^2, so keeping
 * the top-energy terms keeps the most matrix variance per vocab slot.
 */
const energy = new Map();
for (const terms of docTerms) {
  for (const [term, { count }] of terms) {
    const freq = df.get(term);
    if (freq < MIN_DF || freq > maxDf) continue;
    const w = sublinearTf(count) * idf(freq);
    energy.set(term, (energy.get(term) || 0) + w * w);
  }
}

const vocab = [...energy.entries()]
  .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  .slice(0, VOCAB_CAP)
  .map(([term]) => term)
  .sort(); // alphabetical storage; index is the row number

const termIndex = new Map(vocab.map((term, i) => [term, i]));
const M = vocab.length;
console.log(
  `Vocabulary: ${M} terms (df ${MIN_DF}..${maxDf}, cap ${VOCAB_CAP}; ` +
    `${energy.size} terms passed the df filter)`
);

/*
 * Sparse TF-IDF matrix, document-major: for each document the vocab
 * row indices and weights, column L2-normalized.
 */
const columns = docTerms.map((terms) => {
  const idx = [];
  const weights = [];
  let normSq = 0;
  for (const [term, { count }] of terms) {
    const row = termIndex.get(term);
    if (row === undefined) continue;
    const w = sublinearTf(count) * idf(df.get(term));
    idx.push(row);
    weights.push(w);
    normSq += w * w;
  }
  const norm = Math.sqrt(normSq) || 1;
  return {
    idx: Int32Array.from(idx),
    w: Float64Array.from(weights, (w) => w / norm),
  };
});
const nnz = columns.reduce((sum, c) => sum + c.idx.length, 0);
console.log(`Matrix: ${M} x ${N}, nnz=${nnz}`);

/* ------------------------------------------------------------------ */
/* 3. Randomized SVD                                                   */
/*                                                                     */
/* A is M x N (terms x docs), sparse, stored document-major above.     */
/*   Y  = A * Omega        (M x L sketch, Omega Gaussian N x L)        */
/*   power iterations: Y = A * (A^T * Y), re-orthonormalized           */
/*   Q  = qr(Y)            (M x L orthonormal basis of range(A))       */
/*   Bt = A^T * Q          (N x L; B = Q^T A is L x N)                */
/*   SVD of B via eigendecomposition of B*B^T = Bt^T * Bt (L x L)      */
/*   U  = Q * Uhat         (M x K), Sigma = sqrt(eigenvalues)         */
/* All dense blocks are row-major Float64Array with L columns.         */
/* ------------------------------------------------------------------ */

const L = K + OVERSAMPLE;

/* Y = A * X where X is N x L (doc-major rows) -> M x L. */
const multiplyA = (X) => {
  const Y = new Float64Array(M * L);
  for (let j = 0; j < N; j++) {
    const { idx, w } = columns[j];
    const xBase = j * L;
    for (let t = 0; t < idx.length; t++) {
      const yBase = idx[t] * L;
      const weight = w[t];
      for (let k = 0; k < L; k++) {
        Y[yBase + k] += weight * X[xBase + k];
      }
    }
  }
  return Y;
};

/* Z = A^T * Y where Y is M x L -> N x L (doc-major rows). */
const multiplyAT = (Y) => {
  const Z = new Float64Array(N * L);
  for (let j = 0; j < N; j++) {
    const { idx, w } = columns[j];
    const zBase = j * L;
    for (let t = 0; t < idx.length; t++) {
      const yBase = idx[t] * L;
      const weight = w[t];
      for (let k = 0; k < L; k++) {
        Z[zBase + k] += weight * Y[yBase + k];
      }
    }
  }
  return Z;
};

/*
 * Thin QR by modified Gram-Schmidt (twice-is-enough reorthogonalization
 * is unnecessary here: power iteration + MGS keeps Q orthonormal to
 * ~1e-12, verified below). Input/output M x L row-major.
 */
const qr = (Y) => {
  const Q = Float64Array.from(Y);
  for (let col = 0; col < L; col++) {
    for (let prev = 0; prev < col; prev++) {
      let dot = 0;
      for (let i = 0; i < M; i++) dot += Q[i * L + prev] * Q[i * L + col];
      for (let i = 0; i < M; i++) Q[i * L + col] -= dot * Q[i * L + prev];
    }
    let norm = 0;
    for (let i = 0; i < M; i++) norm += Q[i * L + col] ** 2;
    norm = Math.sqrt(norm);
    if (norm === 0) throw new Error(`QR: column ${col} collapsed`);
    for (let i = 0; i < M; i++) Q[i * L + col] /= norm;
  }
  return Q;
};

console.log(`Randomized SVD: k=${K}, sketch L=${L}, power=${POWER_ITERATIONS}`);
let started = Date.now();
const omega = new Float64Array(N * L);
for (let i = 0; i < omega.length; i++) omega[i] = gaussian();

let Q = qr(multiplyA(omega));
for (let iter = 0; iter < POWER_ITERATIONS; iter++) {
  Q = qr(multiplyA(multiplyAT(Q)));
  console.log(`  power iteration ${iter + 1} done (${Date.now() - started}ms)`);
}

/* Orthonormality check: max |Q^T Q - I|. */
let maxOrthoError = 0;
for (let a = 0; a < L; a++) {
  for (let b = a; b < L; b++) {
    let dot = 0;
    for (let i = 0; i < M; i++) dot += Q[i * L + a] * Q[i * L + b];
    const expected = a === b ? 1 : 0;
    maxOrthoError = Math.max(maxOrthoError, Math.abs(dot - expected));
  }
}
console.log(`  Q orthonormality max error: ${maxOrthoError.toExponential(2)}`);

/* Bt = A^T Q (N x L); Gram = Bt^T Bt = B B^T (L x L symmetric). */
const Bt = multiplyAT(Q);
const gram = new Float64Array(L * L);
for (let j = 0; j < N; j++) {
  const base = j * L;
  for (let a = 0; a < L; a++) {
    const va = Bt[base + a];
    if (va === 0) continue;
    for (let b = a; b < L; b++) {
      gram[a * L + b] += va * Bt[base + b];
    }
  }
}
for (let a = 0; a < L; a++) {
  for (let b = a + 1; b < L; b++) gram[b * L + a] = gram[a * L + b];
}

/*
 * Eigendecomposition of a symmetric matrix by cyclic Jacobi rotations.
 * Returns eigenvalues and eigenvector matrix V (columns) such that
 * gram = V * diag(eigenvalues) * V^T.
 */
const jacobiEigen = (input, size) => {
  const a = Float64Array.from(input);
  const v = new Float64Array(size * size);
  for (let i = 0; i < size; i++) v[i * size + i] = 1;

  for (let sweep = 0; sweep < 100; sweep++) {
    let off = 0;
    for (let p = 0; p < size; p++) {
      for (let q = p + 1; q < size; q++) off += a[p * size + q] ** 2;
    }
    if (Math.sqrt(off) < 1e-12) break;

    for (let p = 0; p < size - 1; p++) {
      for (let q = p + 1; q < size; q++) {
        const apq = a[p * size + q];
        if (Math.abs(apq) < 1e-15) continue;
        const app = a[p * size + p];
        const aqq = a[q * size + q];
        const theta = 0.5 * Math.atan2(2 * apq, aqq - app);
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        for (let i = 0; i < size; i++) {
          const aip = a[i * size + p];
          const aiq = a[i * size + q];
          a[i * size + p] = c * aip - s * aiq;
          a[i * size + q] = s * aip + c * aiq;
        }
        for (let i = 0; i < size; i++) {
          const api = a[p * size + i];
          const aqi = a[q * size + i];
          a[p * size + i] = c * api - s * aqi;
          a[q * size + i] = s * api + c * aqi;
        }
        for (let i = 0; i < size; i++) {
          const vip = v[i * size + p];
          const viq = v[i * size + q];
          v[i * size + p] = c * vip - s * viq;
          v[i * size + q] = s * vip + c * viq;
        }
      }
    }
  }

  const eigenvalues = Array.from({ length: size }, (_, i) => a[i * size + i]);
  return { eigenvalues, vectors: v };
};

const { eigenvalues, vectors } = jacobiEigen(gram, L);
const order = eigenvalues
  .map((value, i) => [value, i])
  .sort((a, b) => b[0] - a[0]);
const sigma = order.slice(0, K).map(([value]) => Math.sqrt(Math.max(0, value)));

console.log(
  `  singular values: sigma1=${round(sigma[0], 3)} ` +
    `sigma10=${round(sigma[9], 3)} sigma50=${round(sigma[49], 3)} ` +
    `sigma${K}=${round(sigma[K - 1], 3)} ` +
    `(next discarded ~${round(Math.sqrt(Math.max(0, order[K][0])), 3)})`
);
const decreasing = sigma.every((s, i) => i === 0 || s <= sigma[i - 1] + 1e-9);
console.log(`  singular values decreasing: ${decreasing}`);
if (!decreasing) throw new Error("Singular values are not decreasing");

/*
 * Term embeddings E = U * Sigma (M x K): U = Q * Uhat where Uhat's
 * columns are the top-K eigenvectors. Fold Sigma in per column.
 */
const embeddings = new Float64Array(M * K);
for (let i = 0; i < M; i++) {
  const qBase = i * L;
  const eBase = i * K;
  for (let comp = 0; comp < K; comp++) {
    const eigCol = order[comp][1];
    let sum = 0;
    for (let j = 0; j < L; j++) {
      sum += Q[qBase + j] * vectors[j * L + eigCol];
    }
    embeddings[eBase + comp] = sum * sigma[comp];
  }
}
console.log(`  SVD done in ${Date.now() - started}ms`);

/* ------------------------------------------------------------------ */
/* 4. Quantize to int8 with per-row scale                              */
/* ------------------------------------------------------------------ */

const quantized = new Int8Array(M * K);
const scales = new Float32Array(M);
for (let i = 0; i < M; i++) {
  const base = i * K;
  let maxAbs = 0;
  for (let comp = 0; comp < K; comp++) {
    maxAbs = Math.max(maxAbs, Math.abs(embeddings[base + comp]));
  }
  const scale = maxAbs / 127 || 1;
  scales[i] = scale;
  for (let comp = 0; comp < K; comp++) {
    quantized[base + comp] = Math.round(embeddings[base + comp] / scale);
  }
}

const dequantized = new Float64Array(M * K);
for (let i = 0; i < M; i++) {
  const base = i * K;
  for (let comp = 0; comp < K; comp++) {
    dequantized[base + comp] = quantized[base + comp] * scales[i];
  }
}

/* ------------------------------------------------------------------ */
/* 5. Runtime-identical embedding + calibration pairs                  */
/*                                                                     */
/* embed(text) mirrors server/src/nlp/semantic.js exactly: extract     */
/* terms, weight by sublinear tf * termIdf (the shipped IDF table),    */
/* sum term vectors, L2-normalize. Calibration pairs are hand-written  */
/* and NOT in the corpus, so their cosines reflect runtime behaviour   */
/* on unseen resume/JD text; corpus pairs are shown for contrast       */
/* (in-training cosines run higher).                                   */
/* ------------------------------------------------------------------ */

const embedWith = (matrix) => (text) => {
  const vec = new Float64Array(K);
  let hits = 0;
  for (const [term, { count }] of extractTerms(text)) {
    const row = termIndex.get(term);
    if (row === undefined) continue;
    hits++;
    const w = sublinearTf(count) * termIdf(term);
    const base = row * K;
    for (let comp = 0; comp < K; comp++) {
      /* sigma^-0.5 tempering — must match semantic.js exactly. */
      vec[comp] += (w * matrix[base + comp]) / Math.sqrt(sigma[comp]);
    }
  }
  if (hits === 0) return null;
  let norm = 0;
  for (let comp = 0; comp < K; comp++) norm += vec[comp] ** 2;
  norm = Math.sqrt(norm);
  if (norm === 0) return null;
  for (let comp = 0; comp < K; comp++) vec[comp] /= norm;
  return vec;
};

const embedFloat = embedWith(embeddings);
const embedQuantized = embedWith(dequantized);

const cosine = (a, b) => {
  if (!a || !b) return null;
  let dot = 0;
  for (let comp = 0; comp < K; comp++) dot += a[comp] * b[comp];
  return dot;
};

const MERN_RESUME = `Final-year B.Tech CSE student and Full-Stack Developer. Built InterviewAce AI, an AI-powered interview preparation platform with React, Node.js, Express and MongoDB, deployed on AWS EC2 with Nginx and PM2. Implemented JWT and Google OAuth authentication, REST APIs, and a resume analyser with ATS scoring. Built AURA, a voice-controlled desktop assistant in Python using Vosk speech recognition and SQLite. Customer support associate handling 100 chats per shift. Skills: JavaScript, Python, Java, React.js, HTML, CSS, Tailwind CSS, Node.js, Express.js, MongoDB, MySQL, Git, Linux.`;

const FULLSTACK_JD = `Full Stack Developer Intern. We are looking for a full stack developer intern with React, Node.js, Express and MongoDB experience. You will build REST APIs, work with databases, implement JWT authentication, deploy applications on AWS, and collaborate with the team using Git. Knowledge of JavaScript, HTML, CSS, Tailwind CSS and Linux is required. Docker and TypeScript are nice to have.`;

const DATA_JD = `Data Analyst. We need a data analyst skilled in SQL, Excel, Tableau and Power BI to build dashboards and business reports. You will clean and analyze large datasets with Python and Pandas, run statistical analysis, and present insights to stakeholders. Experience with data visualization, MySQL and PostgreSQL querying is required.`;

const CHEF_JD = `Head Chef. We are hiring a head chef to lead our kitchen team, design seasonal menus, manage food inventory and supplier orders, and maintain hygiene and food safety standards. Experience with continental and Indian cuisine, plating, and training junior cooks is required.`;

const calibrationPairs = [
  ["identical text", MERN_RESUME, MERN_RESUME],
  ["paraphrase (task pair)",
    "Built REST APIs with Node and Express, deployed on AWS",
    "Develop backend services and server-side applications, cloud deployment"],
  ["paraphrase vs chef JD",
    "Built REST APIs with Node and Express, deployed on AWS",
    "Head chef, kitchen management, menu planning"],
  ["MERN resume vs full-stack JD", MERN_RESUME, FULLSTACK_JD],
  ["MERN resume vs data-analyst JD", MERN_RESUME, DATA_JD],
  ["MERN resume vs chef JD", MERN_RESUME, CHEF_JD],
  ["frontend resume vs frontend JD",
    "Frontend developer building responsive interfaces with React, TypeScript and CSS. Created reusable components, managed state with Redux, consumed REST APIs, wrote Jest unit tests.",
    "Frontend Developer. Build web interfaces with React and TypeScript. Reusable components, state management, API integration, accessibility and performance optimization."],
  ["frontend resume vs backend JD",
    "Frontend developer building responsive interfaces with React, TypeScript and CSS. Created reusable components, managed state with Redux, consumed REST APIs, wrote Jest unit tests.",
    "Backend Engineer. Design scalable APIs and microservices with Node.js, Express and PostgreSQL. Databases, Redis caching, authentication, message queues, Docker and AWS."],
  ["data resume vs data JD",
    "Data analyst experienced in SQL, Excel, Tableau and Power BI. Built dashboards for business reporting, automated data cleaning with Python and Pandas, presented insights to stakeholders.",
    DATA_JD],
  ["data resume vs chef JD",
    "Data analyst experienced in SQL, Excel, Tableau and Power BI. Built dashboards for business reporting, automated data cleaning with Python and Pandas, presented insights to stakeholders.",
    CHEF_JD],
  ["support resume vs support JD",
    "Customer support representative resolving technical queries, training new team members, maintaining service quality metrics and customer satisfaction.",
    "Customer Support Executive. Handle customer queries over chat and email, resolve tickets, maintain response quality and satisfaction scores."],
  ["support resume vs full-stack JD",
    "Customer support representative resolving technical queries, training new team members, maintaining service quality metrics and customer satisfaction.",
    FULLSTACK_JD],
];

console.log("\nCalibration pairs (raw LSA cosine, float vs quantized):");
let maxQuantDelta = 0;
for (const [label, a, b] of calibrationPairs) {
  const rawFloat = cosine(embedFloat(a), embedFloat(b));
  const rawQuant = cosine(embedQuantized(a), embedQuantized(b));
  if (rawFloat !== null && rawQuant !== null) {
    maxQuantDelta = Math.max(maxQuantDelta, Math.abs(rawFloat - rawQuant));
  }
  console.log(
    `  ${label.padEnd(34)} float=${rawFloat?.toFixed(4)} quantized=${rawQuant?.toFixed(4)}`
  );
}

/* Corpus pairs: same-category resumes vs cross-category (contrast). */
const byCategory = new Map();
resumes.forEach((r, i) => {
  if (!byCategory.has(r.category)) byCategory.set(r.category, []);
  byCategory.get(r.category).push(i);
});
const sampleCosines = (pairs) => {
  const values = pairs
    .map(([a, b]) => cosine(embedQuantized(docs[a]), embedQuantized(docs[b])))
    .filter((v) => v !== null)
    .sort((a, b) => a - b);
  const pick = (p) => values[Math.min(values.length - 1, Math.floor(p * values.length))];
  return {
    n: values.length,
    p10: round(pick(0.1), 3),
    median: round(pick(0.5), 3),
    p90: round(pick(0.9), 3),
  };
};
const sameCategoryPairs = [];
const crossCategoryPairs = [];
const categoryList = [...byCategory.keys()];
for (let t = 0; t < 300; t++) {
  const cat = categoryList[Math.floor(rng() * categoryList.length)];
  const members = byCategory.get(cat);
  if (members.length >= 2) {
    const a = members[Math.floor(rng() * members.length)];
    const b = members[Math.floor(rng() * members.length)];
    if (a !== b) sameCategoryPairs.push([a, b]);
  }
  const a = Math.floor(rng() * resumes.length);
  const b = Math.floor(rng() * resumes.length);
  if (resumes[a].category !== resumes[b].category) {
    crossCategoryPairs.push([a, b]);
  }
}
console.log("Corpus resume pairs (quantized, in-training):");
console.log("  same category :", JSON.stringify(sampleCosines(sameCategoryPairs)));
console.log("  cross category:", JSON.stringify(sampleCosines(crossCategoryPairs)));

/* Quantization error on random corpus doc pairs. */
let quantPairMax = 0;
let quantPairSum = 0;
let quantPairCount = 0;
for (let t = 0; t < 200; t++) {
  const a = docs[Math.floor(rng() * N)];
  const b = docs[Math.floor(rng() * N)];
  const rawFloat = cosine(embedFloat(a), embedFloat(b));
  const rawQuant = cosine(embedQuantized(a), embedQuantized(b));
  if (rawFloat === null || rawQuant === null) continue;
  const delta = Math.abs(rawFloat - rawQuant);
  quantPairMax = Math.max(quantPairMax, delta);
  quantPairSum += delta;
  quantPairCount++;
}
console.log(
  `Quantization cosine delta: calibration max=${maxQuantDelta.toFixed(5)}, ` +
    `corpus pairs mean=${(quantPairSum / quantPairCount).toFixed(5)} ` +
    `max=${quantPairMax.toFixed(5)} (n=${quantPairCount})`
);

/* Nearest neighbours of a few probe terms (qualitative sanity). */
const neighbours = (probe, count = 8) => {
  const row = termIndex.get(probe);
  if (row === undefined) return `${probe}: not in vocab`;
  const base = row * K;
  let norm = 0;
  for (let comp = 0; comp < K; comp++) norm += dequantized[base + comp] ** 2;
  norm = Math.sqrt(norm);
  const scored = [];
  for (let i = 0; i < M; i++) {
    if (i === row) continue;
    const b = i * K;
    let dot = 0;
    let n2 = 0;
    for (let comp = 0; comp < K; comp++) {
      dot += dequantized[base + comp] * dequantized[b + comp];
      n2 += dequantized[b + comp] ** 2;
    }
    scored.push([vocab[i], dot / (norm * Math.sqrt(n2))]);
  }
  return (
    `${probe}: ` +
    scored
      .sort((a, b) => b[1] - a[1])
      .slice(0, count)
      .map(([term, sim]) => `${term} (${sim.toFixed(2)})`)
      .join(", ")
  );
};
console.log("\nNearest term neighbours:");
for (const probe of ["react", "databas", "api", "chef", "sql"]) {
  console.log("  " + neighbours(probe));
}

/* ------------------------------------------------------------------ */
/* 6. Write server/src/nlp/data/lsaModel.js                            */
/* ------------------------------------------------------------------ */

const embeddingsB64 = Buffer.from(
  quantized.buffer,
  quantized.byteOffset,
  quantized.byteLength
).toString("base64");
const scalesB64 = Buffer.from(
  scales.buffer,
  scales.byteOffset,
  scales.byteLength
).toString("base64");

const wrapBase64 = (b64) => b64.match(/.{1,100}/g).join("\n");

const modelSource = `/*
 * GENERATED FILE — do not edit by hand.
 * Produced by server/scripts/build-lsa-model.mjs on
 * ${TRAINED_ON} from:
 *   - Kaggle Resume Dataset (snehaanbhawal, via HF mirror;
 *     CC0 / apache-2.0): ${resumes.length} resumes, 24 categories
 *   - HF oksomu/role-radar-dataset (apache-2.0):
 *     ${jdTexts.length} Indian job descriptions
 * Latent Semantic Analysis term embeddings: truncated SVD (k=${K},
 * randomized SVD, seed 42) of the TF-IDF term-document matrix over
 * ${N} documents, vocabulary ${M} stemmed terms (df ${MIN_DF}..${maxDf},
 * capped by TF-IDF energy). Only derived statistics are stored
 * here — no raw resume or job text. See DATA.md for provenance
 * and retraining instructions.
 *
 * Layout: LSA_VOCAB[i] is the stemmed term for row i of the
 * embedding matrix. LSA_EMBEDDINGS_B64 decodes to an Int8Array of
 * ${M} x ${K} row-major quantized values; the real value is
 * int8 * LSA_SCALES[i] (per-row scale, Float32Array base64).
 * Rows are U*Sigma from the SVD. semantic.js decodes lazily, once.
 */

export const LSA_DIMS = ${K};

export const LSA_DOC_COUNT = ${N};

/* Singular values, descending — semantic.js uses them to temper
 * the dominant first components when embedding (see its header). */
export const LSA_SIGMA = ${JSON.stringify(sigma.map((s) => round(s, 4)))};

export const LSA_VOCAB = ${JSON.stringify(vocab)};

export const LSA_SCALES_B64 =
\`${wrapBase64(scalesB64)}\`;

export const LSA_EMBEDDINGS_B64 =
\`${wrapBase64(embeddingsB64)}\`;
`;

const outPath = path.join(DATA_DIR, "lsaModel.js");
fs.writeFileSync(outPath, modelSource);
const sizeKb = Math.round(fs.statSync(outPath).size / 1024);
console.log(`\nWrote ${outPath} (${sizeKb} KB)`);
console.log(
  JSON.stringify({
    vocab: M,
    dims: K,
    docs: N,
    sigma1: round(sigma[0], 3),
    sigmaK: round(sigma[K - 1], 3),
    maxOrthoError,
    quantCalibrationMaxDelta: round(maxQuantDelta, 5),
    quantCorpusMeanDelta: round(quantPairSum / quantPairCount, 5),
    quantCorpusMaxDelta: round(quantPairMax, 5),
    fileSizeKb: sizeKb,
  })
);
