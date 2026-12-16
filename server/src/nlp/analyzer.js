/*
 * analyzer.js
 * -----------
 * The InterviewAce own-NLP resume analyzer.
 *
 * A dependency-free, rule-based NLP pipeline that reads a resume and
 * produces the same analysis shape the Dashboard already renders:
 * five 0-100 scores (plus a projects score), matched/missing keywords,
 * strengths, improvements and a summary. Every number and every sentence
 * is traceable to something actually found in the resume text — no
 * external API, no black box. The AI analyzer remains only as a fallback
 * if this module ever throws.
 *
 * Pipeline:
 *   tokenize -> stem (Porter) -> dictionary skill matching (aliases +
 *   frequency) -> skill-depth evidence scoring -> section detection
 *   -> contact extraction -> quantified-metrics detection
 *   -> action-verb counting (stemmed, so developed/developing/developer
 *   count together) -> readability (Flesch) -> sentiment/tone lexicons
 *   -> grammar/style checks (passive voice, weak phrases, buzzwords,
 *      first-person pronouns, repeated words — phrase matching on
 *      stems, so "working on" matches the weak phrase "worked on")
 *   -> TF-IDF keyword ranking against a bundled background corpus
 *   -> employment-timeline parsing (experience months, gaps, overlaps)
 *   -> conservative tech-aware spell-check
 *   -> extractive summary facts -> transparent rule-based scoring
 *   -> score breakdown (Phase B explainability: every component's
 *      factors, cited from the same findings the formula consumed)
 *   -> bullet-level feedback (weakest bullets + fixes; feedback only,
 *      never feeds the ATS blend)
 *   -> multi-role fit (weighted role profiles over detected skills +
 *      evidence depth; additive interpretation, never feeds ATS)
 *   -> optional job-description matching (dictionary coverage blended
 *      with TF-IDF cosine similarity)
 *
 * Scoring calibration target: a decent fresher resume lands ~65-85 ATS,
 * a strong one 85+, a thin one below 55. Each sub-score documents its
 * own rules where it is computed.
 */

import {
  SKILL_CATEGORIES,
  CORE_EXPECTED_KEYWORDS,
  MISSING_PRIORITY,
  MISSING_EXTENDED,
  ACTION_VERBS,
  CONFIDENT_WORDS,
  WEAK_PHRASES,
  BUZZWORDS,
} from "./skillsDictionary.js";

import {
  normalizeText,
  tokenize,
  splitLines,
  fleschReadingEase,
} from "./tokenizer.js";

import { stem, stemTokens } from "./stemmer.js";

import {
  skillIdf,
  sublinearTf,
  tfidfVector,
  topTerms,
  cosineSimilarity,
} from "./corpus.js";

import { classifyResume } from "./classifier.js";

import { checkSpelling } from "./spellcheck.js";
import { parseTimeline } from "./timeline.js";
import { analyzeBullets } from "./bullets.js";
import { scoreRoleFit } from "./roles.js";
import { semanticSimilarity } from "./semantic.js";

/* ------------------------------------------------------------------ */
/* Skill matching                                                      */
/* ------------------------------------------------------------------ */

/*
 * Canonical names that must never match bare, because the bare word is
 * ordinary English ("go", "less", "render") or a single letter ("C", "R").
 * For these, only their explicit aliases are matchable.
 */
const NO_BARE_NAME = new Set(["C", "Go", "R", "Less", "Render"]);

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/*
 * Compile one regex per skill at module load. Aliases are alternated
 * longest-first so "react.js" is consumed as one React hit instead of
 * "react" + a stray "js". Boundaries are lookarounds:
 *   (?<![a-z0-9.])  not preceded by a letter/digit/dot
 *                   -> "js" does not match inside "node.js",
 *                      "sql" does not match inside "mysql"
 *   (?![a-z0-9])    not followed by a letter/digit
 *                   -> "java" does not match inside "javascript",
 *                      "git" does not match inside "github"
 */
const SKILL_MATCHERS = Object.entries(SKILL_CATEGORIES).flatMap(
  ([category, skills]) =>
    skills.map(([name, ...aliases]) => {
      const forms = NO_BARE_NAME.has(name)
        ? aliases
        : [name, ...aliases];
      const pattern = [...new Set(forms.map((f) => f.toLowerCase()))]
        .sort((a, b) => b.length - a.length)
        .map(escapeRegExp)
        .join("|");
      return {
        name,
        category,
        regex: new RegExp(`(?<![a-z0-9.])(?:${pattern})(?![a-z0-9])`, "g"),
      };
    })
);

const CATEGORY_NAMES = Object.keys(SKILL_CATEGORIES);

/*
 * Find every dictionary skill present in normalized text.
 * Returns a Map: canonical name -> { name, category, count }.
 */
const matchSkills = (normalizedText) => {
  const found = new Map();
  for (const { name, category, regex } of SKILL_MATCHERS) {
    regex.lastIndex = 0;
    const matches = normalizedText.match(regex);
    if (matches && matches.length > 0) {
      found.set(name, { name, category, count: matches.length });
    }
  }
  return found;
};

const MATCHER_BY_NAME = new Map(
  SKILL_MATCHERS.map((matcher) => [matcher.name, matcher])
);

/*
 * Skill IDF: how distinctive each dictionary skill is across the
 * real background corpus (2,483 resumes + 2,500 Indian JDs, see
 * corpus.js / DATA.md). A skill every document mentions (Excel,
 * Testing) is generic; one few mention (Kubernetes, GraphQL) is a
 * differentiator. Used to rank matched keywords by TF-IDF instead of
 * raw frequency, and to weight skill features in JD cosine similarity.
 */
const SKILL_IDF = new Map(
  SKILL_MATCHERS.map(({ name }) => [name, skillIdf(name)])
);

/* ------------------------------------------------------------------ */
/* Skill-depth evidence                                                */
/* ------------------------------------------------------------------ */

/*
 * Depth of evidence per detected skill. Naming a skill in a list is a
 * claim; using it in a project is evidence; using it in a bullet with
 * a metric or strong action verb is proof. Recruiters read resumes
 * exactly this way, so skillsScore weights by depth:
 *
 *   depth 1 — mentioned once, or only in the skills section (claim)
 *   depth 2 — appears in the projects/experience section, or 3+ times
 *             across the resume (used)
 *   depth 3 — appears on a line that also contains a quantified
 *             metric or a strong action verb (proven)
 *
 * Returns a Map: canonical name -> { depth, mentions }.
 */
const DEPTH_WEIGHTS = [1, 1.6, 2.2];

const computeSkillDepth = (foundSkills, normalizedLines, sections) => {
  const evidenceText = normalizeText(
    `${sections.projects.text}\n${sections.experience.text}`
  );

  const depthMap = new Map();

  for (const skill of foundSkills.values()) {
    const { regex } = MATCHER_BY_NAME.get(skill.name);

    let depth = 1;

    regex.lastIndex = 0;
    if (skill.count >= 3 || regex.test(evidenceText)) depth = 2;

    for (const line of normalizedLines) {
      regex.lastIndex = 0;
      if (!regex.test(line)) continue;
      if (
        lineHasMetric(line) ||
        tokenize(line).some((token) => STRONG_VERB_FORMS.has(token))
      ) {
        depth = 3;
        break;
      }
    }

    depthMap.set(skill.name, { depth, mentions: skill.count });
  }

  return depthMap;
};

/* ------------------------------------------------------------------ */
/* Section detection                                                   */
/* ------------------------------------------------------------------ */

const SECTION_PATTERNS = {
  skills: [
    /^(technical\s+)?skills?\b/,
    /^core competencies\b/,
    /^tech(nical)?\s+stack\b/,
    /^technologies\b/,
    /^tools?\s*(&|and)\s*technologies\b/,
  ],
  experience: [
    /^(work\s+|professional\s+)?experience\b/,
    /^employment(\s+history)?\b/,
    /^internships?\b/,
    /^work history\b/,
  ],
  projects: [
    /^projects?\b/,
    /^(personal|academic|key|featured)\s+projects?\b/,
  ],
  education: [
    /^education\b/,
    /^academic\s+(background|qualifications?|history)\b/,
    /^qualifications?\b/,
  ],
  summary: [
    /^(professional\s+)?summary\b/,
    /^(career\s+)?objective\b/,
    /^profile\b/,
    /^about(\s+me)?\b/,
  ],
  certifications: [
    /^certifications?\b/,
    /^certificates?\b/,
    /^achievements?\b/,
    /^awards?\b/,
    /^honou?rs?\b/,
    /^accomplishments?\b/,
  ],
};

/*
 * A line is a heading if it is short, does not end like a sentence, and
 * either matches a known section pattern or is written in ALL CAPS
 * (the classic resume heading style). Unknown ALL-CAPS headings still
 * bound the previous section, they just don't get a type.
 */
const classifyHeading = (line) => {
  if (line.length > 45 || line.endsWith(".")) return undefined;

  const lower = line.toLowerCase().replace(/[:\-–—]\s*$/, "").trim();

  for (const [section, patterns] of Object.entries(SECTION_PATTERNS)) {
    if (patterns.some((p) => p.test(lower))) return section;
  }

  const letters = line.replace(/[^A-Za-z]/g, "");
  if (
    letters.length >= 3 &&
    letters === letters.toUpperCase() &&
    line.split(/\s+/).length <= 5
  ) {
    return "other";
  }

  return undefined;
};

/*
 * Split the resume into typed sections. Returns
 * { skills: {present, text}, experience: {...}, ..., count }
 * where text is the section body (heading line included, since lines
 * like "Skills: React, Node" carry content on the heading line itself).
 */
const detectSections = (lines) => {
  const sections = {};
  for (const key of Object.keys(SECTION_PATTERNS)) {
    sections[key] = { present: false, text: "" };
  }

  let current = null;
  let headingCount = 0;

  for (const line of lines) {
    const heading = classifyHeading(line);
    if (heading !== undefined) {
      headingCount += 1;
      current = heading === "other" ? null : heading;
      if (current && !sections[current].present) {
        sections[current].present = true;
      }
    }
    if (current) {
      sections[current].text += line + "\n";
    }
  }

  sections.count = headingCount;
  return sections;
};

/* ------------------------------------------------------------------ */
/* Contact extraction                                                  */
/* ------------------------------------------------------------------ */

const extractContact = (text) => {
  const email = text.match(/[\w.+-]+@[\w-]+\.[\w.]+/)?.[0] || null;
  const linkedin =
    text.match(/linkedin\.com\/in\/[\w-]+/i)?.[0] || null;
  const github = text.match(/github\.com\/[\w-]+/i)?.[0] || null;
  const urls = text.match(/https?:\/\/[^\s)]+/gi) || [];

  /*
   * Phone: digit runs with spaces/dashes, validated by total digit count
   * (10-13 covers Indian mobiles with/without +91 and most intl formats).
   * Year ranges like "2023 - 2027" total 8 digits and are rejected.
   */
  let phone = null;
  for (const candidate of text.match(/\+?\d[\d\s-]{8,}\d/g) || []) {
    const digits = candidate.replace(/\D/g, "");
    if (digits.length >= 10 && digits.length <= 13) {
      phone = candidate.trim();
      break;
    }
  }

  return { email, phone, linkedin, github, urls };
};

/* ------------------------------------------------------------------ */
/* Metrics, verbs, tone, grammar                                       */
/* ------------------------------------------------------------------ */

/*
 * Quantified achievements: percentages, multipliers, money, counted
 * nouns ("500+ users") and improvement verbs tied to a number.
 * Recruiters skim for these; ATS guides rank them highly.
 */
const METRIC_PATTERNS = [
  /\d+(?:\.\d+)?\s*%/g,
  /\d+(?:\.\d+)?\s*x\b/g,
  /\d+\+/g,
  /(?:\$|₹|\brs\.?)\s?\d/g,
  /\d+\+?\s*(?:users|customers|clients|students|downloads|requests|records|queries|endpoints|features|members|visitors|transactions|orders|sessions|questions|problems|companies|pages|components|apis|modules)\b/g,
  /\b(?:reduced|improved|increased|decreased|cut|saved|boosted|grew|raised|lowered)\b[^.\n]{0,50}?\d/g,
];

const countMetrics = (normalizedText) =>
  METRIC_PATTERNS.reduce(
    (sum, pattern) => sum + (normalizedText.match(pattern) || []).length,
    0
  );

/* Does one line contain a quantified metric? (For skill-depth evidence.) */
const lineHasMetric = (normalizedLine) =>
  METRIC_PATTERNS.some((pattern) => {
    pattern.lastIndex = 0;
    return pattern.test(normalizedLine);
  });

/*
 * Stemmed lexicons. Matching on Porter stems means developed /
 * developing / developer are one verb, "working on" matches the weak
 * phrase "worked on", and "leveraged" matches the buzzword "leverage".
 * Skill names are never stemmed (proper nouns, matched by alias).
 *
 * EXTRA_VERB_FORMS covers irregulars stemming cannot unify
 * (led/leading, built/building, wrote/writing, drove/driving...).
 */
const EXTRA_VERB_FORMS = [
  "leading", "building", "writing", "wrote", "written", "driving",
  "drove", "taking", "took", "giving", "gave", "making", "made",
  "run", "ran", "win", "won", "grow", "grew", "choose", "chose",
  "speak", "spoke", "draw", "pay", "paid", "rise", "rose", "send",
  "sent", "spend", "spent", "deal", "dealt", "learn", "learnt",
];

const ACTION_VERB_STEMS = new Set(
  [...ACTION_VERBS, ...EXTRA_VERB_FORMS].map(stem)
);

const CONFIDENT_STEMS = new Set(CONFIDENT_WORDS.map(stem));

/*
 * Strong action verbs: ownership/impact verbs, as opposed to neutral
 * ones (handled, wrote, coded). A skill mentioned on a line with one
 * of these (or a metric) counts as evidenced at depth 3.
 *
 * Surface forms, deliberately NOT stemmed: stemming conflates the
 * noun "development" with the verb "developed", which would mark
 * every skill on a "Web Development Intern" line as proven.
 */
const STRONG_VERB_FORMS = new Set([
  "built", "developed", "designed", "implemented", "created",
  "engineered", "architected", "launched", "deployed", "optimized",
  "optimised", "improved", "reduced", "increased", "automated",
  "integrated", "led", "leading", "delivered", "shipped", "scaled",
  "migrated", "refactored", "spearheaded", "initiated", "established",
  "streamlined", "enhanced", "achieved", "drove", "owned",
  "accelerated", "boosted", "generated", "founded", "building",
  "designing", "implementing", "creating", "launching", "deploying",
  "optimizing", "improving", "reducing", "increasing", "automating",
  "integrating", "delivering", "shipping", "scaling", "migrating",
  "refactoring", "enhancing", "achieving", "driving", "owning",
  "accelerating", "boosting", "generating", "founding", "engineering",
  "architecting",
]);

/*
 * Noun forms that share a stem with an action verb: development /
 * developer (develop), management / manager (manage), designer
 * (design), engineer / engineering (engineer), founder (found),
 * owner (own), improvement (improve), achievement (achieve),
 * learning (learn), training (train), programming (program)...
 * Counting those as action verbs would reward job titles and section
 * names, not accomplishments, so verb counting skips them. An explicit
 * list, not a suffix rule: a suffix rule would also kill legitimate
 * base-form verbs (deliver, monitor, mentor, author).
 */
const NOUN_FORMS = new Set([
  "development", "developments", "developer", "developers",
  "management", "manager", "managers", "designer", "designers",
  "engineer", "engineers", "engineering", "founder", "founders",
  "owner", "owners", "improvement", "improvements", "achievement",
  "achievements", "leadership", "builder", "builders", "writer",
  "writers", "teacher", "teachers", "tester", "testers", "coder",
  "coders", "programmer", "programmers", "programming", "creator",
  "creators", "driver", "drivers", "learner", "learners", "learning",
  "speaker", "speakers", "reader", "readers", "leader", "leaders",
  "worker", "workers", "helper", "helpers", "trainer", "trainers",
  "training", "presenter", "presenters", "researcher", "researchers",
  "analyst", "analysts", "mentor", "mentors", "author", "authors",
  "editor", "editors", "director", "directors", "instructor",
  "instructors", "supervisor", "supervisors", "coordinator",
  "coordinators", "administrator", "administrators", "consultant",
  "consultants", "specialist", "specialists", "representative",
  "representatives", "associate", "associates", "intern", "interns",
  "trainee", "trainees", "freelancer", "freelancers", "contractor",
  "contractors", "vendor", "vendors", "client", "clients", "customer",
  "customers", "user", "users", "member", "members", "partner",
  "partners", "stakeholder", "stakeholders", "recruiter", "recruiters",
  "assistant", "assistants", "assistance", "involvement",
  "participation", "dynamics", "season", "seasons",
]);

/*
 * Count action verbs: stemmed matching (developed / developing /
 * develops are one verb) with the noun-form guard above. Distinct
 * counts distinct stems.
 */
const countActionVerbs = (tokens) => {
  let hits = 0;
  const distinct = new Set();
  for (const token of tokens) {
    if (NOUN_FORMS.has(token)) continue;
    const stemmed = stem(token);
    if (ACTION_VERB_STEMS.has(stemmed)) {
      hits += 1;
      distinct.add(stemmed);
    }
  }
  return { hits, distinct: distinct.size };
};

/*
 * Phrase lexicons pre-stemmed into token sequences:
 * "responsible for" -> ["respons", "for"], so the resume's
 * "responsibility for" or "responsible for" both match. Surface forms
 * are kept alongside for the noun guard in countStemPhrases.
 */
const stemPhrase = (phrase) => ({
  phrase,
  surfaces: tokenize(normalizeText(phrase)),
  stems: stemTokens(tokenize(normalizeText(phrase))),
});

const WEAK_PHRASE_STEMS = WEAK_PHRASES.map(stemPhrase);
const BUZZWORD_STEMS = BUZZWORDS.map(stemPhrase);

/*
 * Count stemmed-phrase occurrences in the token stream via a sliding
 * window. Returns { hits, found: [original phrases present] }.
 *
 * Noun guard: a window position whose surface token is a noun form
 * (assistant, involvement, dynamics...) only matches if it is the
 * phrase's own word — otherwise "voice assistant with offline speech"
 * would match the weak phrase "assisted with" via the shared stem
 * "assist", and "fluid dynamics" would match the buzzword "dynamic".
 */
const countStemPhrases = (tokens, stemmedTokens, phraseStems) => {
  let hits = 0;
  const found = [];

  for (const { phrase, surfaces, stems } of phraseStems) {
    if (stems.length === 0) continue;
    let phraseHits = 0;
    for (let i = 0; i + stems.length <= stemmedTokens.length; i += 1) {
      let match = true;
      for (let j = 0; j < stems.length; j += 1) {
        if (stemmedTokens[i + j] !== stems[j]) {
          match = false;
          break;
        }
        if (
          tokens[i + j] !== surfaces[j] &&
          NOUN_FORMS.has(tokens[i + j])
        ) {
          match = false;
          break;
        }
      }
      if (match) phraseHits += 1;
    }
    if (phraseHits > 0) {
      hits += phraseHits;
      found.push(phrase);
    }
  }

  return { hits, found };
};

/*
 * Grammar / style checks. Each is a classic resume-writing fault that
 * human reviewers flag; we surface counts so improvements can cite them.
 */
const grammarChecks = (originalText, normalizedText, tokens, stemmedTokens) => {
  const passive = (
    normalizedText.match(
      /\b(?:am|is|are|was|were|be|been|being)\s+(?:\w+ed|done|made|built|written|given|taken|shown|known)\b/g
    ) || []
  ).length;

  const weak = countStemPhrases(tokens, stemmedTokens, WEAK_PHRASE_STEMS);
  const buzzwords = countStemPhrases(tokens, stemmedTokens, BUZZWORD_STEMS);

  /* "I" is case-sensitive (roman numerals, grades); my/me/mine are not. */
  const firstPerson =
    (originalText.match(/\bI\b/g) || []).length +
    (normalizedText.match(/\b(?:my|me|mine)\b/g) || []).length;

  const repeatedWords = (
    normalizedText.match(/\b(\w{3,})\s+\1\b/g) || []
  ).length;

  return { passive, weak, buzzwords, firstPerson, repeatedWords };
};

/* ------------------------------------------------------------------ */
/* Project / experience evidence                                       */
/* ------------------------------------------------------------------ */

/*
 * Estimate project entries inside the projects section: non-bullet lines
 * that look like titles (short, title-cased, or carrying a separator /
 * link). Falls back to 1 when a section exists but titles are unclear.
 */
const countProjectEntries = (sectionText) => {
  if (!sectionText) return 0;

  const lines = splitLines(sectionText).slice(1); // drop the heading
  let entries = 0;

  for (const line of lines) {
    if (/^[•\-*▪◦·]/.test(line)) continue; // bullet = detail, not title
    if (line.length < 3 || line.length > 70) continue;
    if (!/[A-Za-z]/.test(line)) continue;

    const words = line.split(/\s+/);
    const titleWords = words.filter((w) => /^[A-Z]/.test(w)).length;
    const looksLikeTitle =
      titleWords >= Math.ceil(words.length / 2) ||
      line.includes("|") ||
      line.includes(" - ") ||
      line.endsWith(":") ||
      /https?:\/\//.test(line);

    if (looksLikeTitle) entries += 1;
  }

  return Math.max(entries, 1);
};

const ROLE_WORDS = [
  "intern", "internship", "developer", "engineer", "trainee",
  "freelancer", "consultant", "analyst", "associate", "architect",
];

const countRoleMentions = (tokens) => {
  const tokenSet = new Set(tokens);
  return ROLE_WORDS.filter((role) => tokenSet.has(role)).length;
};

const countDateMentions = (normalizedText) =>
  (normalizedText.match(/\b(?:19|20)\d{2}\b/g) || []).length;

/* ------------------------------------------------------------------ */
/* Scoring                                                             */
/* ------------------------------------------------------------------ */

const clampScore = (value) =>
  Math.max(0, Math.min(100, Math.round(value)));

/*
 * skillsScore — breadth AND depth of the technical vocabulary.
 *   depth-weighted skills: each skill contributes its evidence weight
 *     (depth 1 = 1, depth 2 = 1.6, depth 3 = 2.2; see
 *     computeSkillDepth), summed into W, then asymptotic:
 *     75 * (1 - e^(-W/34)). The divisor is scaled up from Round 1's
 *     distinct-count curve (/22) by the average depth weight, so a
 *     typical resume scores as before while list-only skills earn less
 *     and proven skills earn more. The asymptote still stops
 *     keyword-stuffed skills sections from maxing the score.
 *   category coverage: up to 25 pts across the 7 categories.
 */
const scoreSkills = (foundSkills, depthMap) => {
  const distinct = foundSkills.size;
  const covered = new Set(
    [...foundSkills.values()].map((s) => s.category)
  );
  const categoriesCovered = covered.size;
  const missingCategories = CATEGORY_NAMES.filter((c) => !covered.has(c));

  let weighted = 0;
  let depth3Count = 0;
  let depth2Count = 0;
  for (const { depth } of depthMap.values()) {
    weighted += DEPTH_WEIGHTS[depth - 1];
    if (depth === 3) depth3Count += 1;
    else if (depth === 2) depth2Count += 1;
  }
  const depth1Count = distinct - depth2Count - depth3Count;

  /*
   * Phase B explainability: the same findings the formula consumed,
   * phrased for the "Why this score?" panel. Factors never feed back
   * into the score — they only narrate it.
   */
  const factors = [
    {
      label: `${distinct} distinct skills detected`,
      detail:
        "Depth-weighted evidence (listed = 1, used = 1.6, proven with a metric or strong verb = 2.2) on an asymptotic curve, so keyword stuffing cannot max this out.",
      kind: distinct >= 18 ? "positive" : distinct >= 8 ? "neutral" : "negative",
    },
    {
      label: `${depth3Count} proven, ${depth2Count} used, ${depth1Count} list-only`,
      detail:
        depth3Count >= 5
          ? "Skills shown in bullets with metrics or strong action verbs carry the most weight."
          : "Skills named only in a list carry the least weight — use them in project/experience bullets to raise this.",
      kind: depth3Count >= 5 ? "positive" : depth3Count >= 1 ? "neutral" : "negative",
    },
    {
      label: `Covers ${categoriesCovered} of ${CATEGORY_NAMES.length} skill categories`,
      detail:
        missingCategories.length === 0
          ? "Full category coverage: languages, frontend, backend, databases, cloud/DevOps, tools and concepts."
          : `No skills detected in: ${missingCategories.join(", ")}.`,
      kind:
        categoriesCovered >= 6
          ? "positive"
          : categoriesCovered >= 4
            ? "neutral"
            : "negative",
    },
  ];

  return {
    score: clampScore(
      75 * (1 - Math.exp(-weighted / 34)) +
        (categoriesCovered / CATEGORY_NAMES.length) * 25
    ),
    distinct,
    categoriesCovered,
    depth3Count,
    factors,
  };
};

/*
 * keywordScore — coverage of the 30 core expected keywords, curved with
 * a 0.65 power: matching half the set (15/30) scores 64, two-thirds
 * scores 77, 25/30 scores 89. Raw percentage would punish every real
 * resume, since nobody legitimately has all 30.
 */
const scoreKeywords = (foundSkills) => {
  const matchedCore = CORE_EXPECTED_KEYWORDS.filter((k) =>
    foundSkills.has(k)
  );
  const missingCore = CORE_EXPECTED_KEYWORDS.filter(
    (k) => !foundSkills.has(k)
  );
  const coverage = matchedCore.length / CORE_EXPECTED_KEYWORDS.length;

  const factors = [
    {
      label: `Matches ${matchedCore.length} of ${CORE_EXPECTED_KEYWORDS.length} core keywords`,
      detail:
        "The core set is what software-role ATS screens search for; coverage is curved (half the set scores 64) because nobody legitimately has all 30.",
      kind:
        matchedCore.length >= 18
          ? "positive"
          : matchedCore.length >= 10
            ? "neutral"
            : "negative",
    },
  ];
  if (missingCore.length > 0) {
    factors.push({
      label: `Missing: ${missingCore.slice(0, 5).join(", ")}${missingCore.length > 5 ? ` and ${missingCore.length - 5} more` : ""}`,
      detail:
        "Each missing core keyword is a screen this resume can fail before a human reads it.",
      kind: "negative",
    });
  }

  return {
    score: clampScore(100 * Math.pow(coverage, 0.65)),
    matchedCore,
    coverage,
    factors,
  };
};

/*
 * formatScore — can an ATS parse it, can a human scan it, is it written
 * like a professional document?
 *   sections present .... 40 (skills/experience/projects/education 9
 *                             each, summary 4)
 *   contact block ....... 18 (email 6, phone 5, LinkedIn 4, GitHub 3)
 *   bullet usage ........ 8  (>=5 bullet lines full, >=1 half)
 *   word-count sanity ... 14 (ideal 300-1200 words)
 *   readability band .... 10 (Flesch 30-75 ideal for technical resumes;
 *                             dense tech vocabulary lowers Flesch, so
 *                             the band sits below plain-English norms)
 *   writing style ....... 10 (starts full; weak phrases, buzzwords,
 *                             passive voice, repeated words and
 *                             spelling errors deduct. Spelling counts
 *                             HIGH-confidence issues only (known
 *                             misspellings / one edit from a very
 *                             common word): 1-2 typos cost ~1 pt,
 *                             5+ cost up to 4 — small, because typos
 *                             are fixable, but real ATS/recruiter
 *                             trust is at stake. Low-confidence flags
 *                             (likely names/jargon) never deduct.
 */
const scoreFormat = ({
  sections, contact, lines, wordCount, flesch, grammar, spellingCount,
}) => {
  let score = 0;
  const factors = [];

  /* Sections (40): four core sections at 9, summary at 4. */
  const sectionPoints = [
    ["skills", "Skills", 9],
    ["experience", "Experience", 9],
    ["projects", "Projects", 9],
    ["education", "Education", 9],
    ["summary", "Summary", 4],
  ];
  let sectionsEarned = 0;
  const missingSections = [];
  for (const [key, label, points] of sectionPoints) {
    if (sections[key].present) {
      score += points;
      sectionsEarned += points;
    } else {
      missingSections.push(label);
    }
  }
  factors.push({
    label: `Sections: ${5 - missingSections.length} of 5 present (+${sectionsEarned}/40)`,
    detail:
      missingSections.length === 0
        ? "Skills, experience, projects, education and summary are all clearly headed, so an ATS can file every line."
        : `Missing a clear ${missingSections.join(", ")} section — unheaded content is hard for an ATS to file.`,
    kind:
      missingSections.length === 0
        ? "positive"
        : missingSections.length <= 2
          ? "neutral"
          : "negative",
  });

  /* Contact block (18): email 6, phone 5, LinkedIn 4, GitHub 3. */
  const contactPoints = [
    ["email", "Email", 6],
    ["phone", "Phone", 5],
    ["linkedin", "LinkedIn", 4],
    ["github", "GitHub", 3],
  ];
  let contactEarned = 0;
  const missingContact = [];
  for (const [key, label, points] of contactPoints) {
    if (contact[key]) {
      score += points;
      contactEarned += points;
    } else {
      missingContact.push(label);
    }
  }
  factors.push({
    label: `Contact block (+${contactEarned}/18)`,
    detail:
      missingContact.length === 0
        ? "Email, phone, LinkedIn and GitHub are all present and machine-readable."
        : `Missing: ${missingContact.join(", ")}.`,
    kind:
      missingContact.length === 0
        ? "positive"
        : missingContact.length <= 2
          ? "neutral"
          : "negative",
  });

  const bulletLines = lines.filter((l) =>
    /^[•\-*▪◦·]/.test(l) || l.includes(" • ")
  ).length;
  let bulletPoints = 0;
  if (bulletLines >= 5) bulletPoints = 8;
  else if (bulletLines >= 1) bulletPoints = 4;
  score += bulletPoints;
  factors.push({
    label: `${bulletLines} bullet line${bulletLines === 1 ? "" : "s"} (+${bulletPoints}/8)`,
    detail:
      bulletLines >= 5
        ? "Accomplishments are bulleted, the easiest structure for recruiters and parsers to scan."
        : "Few or no bullets — accomplishments buried in paragraphs get skimmed past.",
    kind: bulletLines >= 5 ? "positive" : bulletLines >= 1 ? "neutral" : "negative",
  });

  let lengthPoints = 0;
  if (wordCount >= 300 && wordCount <= 1200) lengthPoints = 14;
  else if (
    (wordCount >= 200 && wordCount < 300) ||
    (wordCount > 1200 && wordCount <= 1600)
  )
    lengthPoints = 10;
  else if (
    (wordCount >= 120 && wordCount < 200) ||
    (wordCount > 1600 && wordCount <= 2200)
  )
    lengthPoints = 5;
  score += lengthPoints;
  factors.push({
    label: `${wordCount} words (+${lengthPoints}/14)`,
    detail:
      lengthPoints === 14
        ? "Length sits in the ideal 300-1200 word band for ATS parsing."
        : wordCount < 300
          ? "Thin for an ATS — expand project and experience bullets toward 400-800 words."
          : "Long — key points risk being buried; trim toward one dense page.",
    kind: lengthPoints === 14 ? "positive" : lengthPoints >= 10 ? "neutral" : "negative",
  });

  let readabilityPoints;
  if (flesch >= 30 && flesch <= 75) readabilityPoints = 10;
  else if ((flesch >= 20 && flesch < 30) || (flesch > 75 && flesch <= 85))
    readabilityPoints = 7;
  else if ((flesch >= 10 && flesch < 20) || flesch > 85)
    readabilityPoints = 4;
  else readabilityPoints = 2;
  score += readabilityPoints;
  factors.push({
    label: `Readability: Flesch ${Math.round(flesch)} (+${readabilityPoints}/10)`,
    detail:
      readabilityPoints === 10
        ? "In the 30-75 band technical resumes should sit in — dense vocabulary, still scannable."
        : flesch < 30
          ? "Very dense sentences; shorter bullets would scan better."
          : "Unusually simple prose for a technical resume; more specific detail would help.",
    kind:
      readabilityPoints === 10
        ? "positive"
        : readabilityPoints >= 7
          ? "neutral"
          : "negative",
  });

  let style = 10;
  const styleDeductions = [];
  const weakDeduction = Math.min(6, grammar.weak.hits * 2);
  if (weakDeduction > 0) {
    style -= weakDeduction;
    styleDeductions.push(
      `weak phrases ×${grammar.weak.hits} (-${weakDeduction})`
    );
  }
  const buzzDeduction = Math.min(3, grammar.buzzwords.hits);
  if (buzzDeduction > 0) {
    style -= buzzDeduction;
    styleDeductions.push(
      `buzzwords ×${grammar.buzzwords.hits} (-${buzzDeduction})`
    );
  }
  const passiveDeduction = Math.min(3, Math.floor(grammar.passive / 2));
  if (passiveDeduction > 0) {
    style -= passiveDeduction;
    styleDeductions.push(
      `passive voice ×${grammar.passive} (-${passiveDeduction})`
    );
  }
  if (grammar.repeatedWords > 0) {
    style -= 2;
    styleDeductions.push(`repeated words (-2)`);
  }
  if (spellingCount > 0) {
    const spellingDeduction = Math.min(
      4,
      Math.round(spellingCount * 0.7)
    );
    style -= spellingDeduction;
    styleDeductions.push(
      `spelling errors ×${spellingCount} (-${spellingDeduction})`
    );
  }
  const styleEarned = Math.max(0, style);
  score += styleEarned;
  factors.push({
    label: `Writing style (+${styleEarned}/10)`,
    detail:
      styleDeductions.length === 0
        ? "No weak phrases, buzzwords, passive constructions or spelling errors deducted."
        : `Deducted for ${styleDeductions.join(", ")}.`,
    kind:
      styleDeductions.length === 0
        ? "positive"
        : styleEarned >= 6
          ? "neutral"
          : "negative",
  });

  return { score: clampScore(score), factors };
};

/*
 * experienceScore — evidence of having done the work.
 *   experience/internship section ... 25
 *   role titles mentioned ........... up to 10 (5 per distinct role)
 *   quantified metrics .............. up to 25 (4 each)
 *   distinct action verbs ........... up to 15 (1 each)
 *   dates present ................... 12 (>=2 years mentioned, 6 for one)
 *   verified timeline duration ...... up to 6 (month-precision date
 *     ranges only, see timeline.js: 3+ months +2, 6+ months +3,
 *     12+ months +6)
 *
 * Calibration note (2026-12-12): Phase A's stemmed verb counting
 * recognises far more verb forms than Round 1 did, which silently
 * inflated this score (a final-year student with ~9 verified months
 * and 2 metrics jumped 66 -> 82). Verb and bare-date evidence now
 * saturate lower, and measured duration carries more of the weight,
 * so the score differentiates on how long and how measurably someone
 * worked — not on how many verb forms the stemmer knows. The same
 * student lands ~70; a senior with years of verified ranges and
 * metrics still maxes near 93.
 */
const scoreExperience = ({
  sections,
  roleMentions,
  metrics,
  actionVerbs,
  dateMentions,
  timelineMonths,
}) => {
  let score = 0;
  const factors = [];

  const sectionPoints = sections.experience.present ? 25 : 0;
  score += sectionPoints;
  factors.push({
    label: sections.experience.present
      ? `Experience section present (+${sectionPoints}/25)`
      : "No experience section detected (+0/25)",
    detail: sections.experience.present
      ? "A headed experience/internship section is where ATS parsers look for work history."
      : "Head the section \"Experience\" or \"Internships\" so parsers can file the work history.",
    kind: sections.experience.present ? "positive" : "negative",
  });

  const rolePoints = Math.min(10, roleMentions * 5);
  score += rolePoints;
  factors.push({
    label: `${roleMentions} role title${roleMentions === 1 ? "" : "s"} mentioned (+${rolePoints}/10)`,
    detail:
      roleMentions >= 2
        ? "Recognisable role titles (intern, developer, engineer...) anchor the work history."
        : "Name the roles held — intern, developer, engineer — so the history reads as employment.",
    kind: roleMentions >= 2 ? "positive" : roleMentions === 1 ? "neutral" : "negative",
  });

  const metricPoints = Math.min(25, metrics * 4);
  score += metricPoints;
  factors.push({
    label: `${metrics} quantified result${metrics === 1 ? "" : "s"} (+${metricPoints}/25)`,
    detail:
      metrics >= 4
        ? "Percentages, counts and gains a recruiter can verify — the strongest experience evidence there is."
        : "Add numbers to bullets: percentages, user counts, time saved. Each measurable result earns points here.",
    kind: metrics >= 4 ? "positive" : metrics >= 2 ? "neutral" : "negative",
  });

  const verbPoints = Math.min(15, actionVerbs.distinct);
  score += verbPoints;
  factors.push({
    label: `${actionVerbs.distinct} distinct action verbs (+${verbPoints}/15)`,
    detail:
      actionVerbs.distinct >= 10
        ? "Varied, ownership-style verbs drive the bullets instead of duty language."
        : "Lead more bullets with distinct action verbs (built, automated, shipped...).",
    kind:
      actionVerbs.distinct >= 10
        ? "positive"
        : actionVerbs.distinct >= 5
          ? "neutral"
          : "negative",
  });

  const datePoints = dateMentions >= 2 ? 12 : dateMentions === 1 ? 6 : 0;
  score += datePoints;
  factors.push({
    label: `${dateMentions} date${dateMentions === 1 ? "" : "s"} mentioned (+${datePoints}/12)`,
    detail:
      dateMentions >= 2
        ? "Dated entries let parsers build an employment timeline."
        : "Date each role (month + year) so parsers can build a timeline.",
    kind: dateMentions >= 2 ? "positive" : dateMentions === 1 ? "neutral" : "negative",
  });

  const timelineBonus =
    timelineMonths >= 12 ? 6 : timelineMonths >= 6 ? 3 : timelineMonths >= 3 ? 2 : 0;
  score += timelineBonus;
  factors.push({
    label: `${timelineMonths} verified month${timelineMonths === 1 ? "" : "s"} of experience (+${timelineBonus}/6)`,
    detail:
      timelineMonths >= 6
        ? "Month-precision date ranges (e.g. \"Aug 2025 - Mar 2026\") verify real duration; year-only spans do not count."
        : "Only month-precision ranges (\"Aug 2025 - Mar 2026\") verify duration — year-only spans like \"2025 - 2026\" earn nothing here.",
    kind:
      timelineMonths >= 12
        ? "positive"
        : timelineMonths >= 3
          ? "neutral"
          : "negative",
  });

  return { score: clampScore(score), factors };
};

/*
 * projectsScore — for students/freshers this is where proof lives.
 *   projects section ................ 20
 *   project entries ................. up to 21 (7 each, 3+ maxes it)
 *   tech named inside projects ...... up to 15 (1.2 per distinct skill)
 *   verifiable links ................ 12 (GitHub 7 + other URL 5)
 *   quantified outcomes in projects . up to 15 (4 each)
 *   action verbs in projects ........ up to 12 (1.5 per distinct verb)
 *   verifiable-portfolio bonus ...... 5  (3+ entries AND a GitHub link)
 */
const scoreProjects = ({
  sections,
  projectEntries,
  projectTechCount,
  contact,
  projectMetrics,
  projectVerbCount,
}) => {
  let score = 0;
  const factors = [];

  const sectionPoints = sections.projects.present ? 20 : 0;
  score += sectionPoints;
  factors.push({
    label: sections.projects.present
      ? `Projects section present (+${sectionPoints}/20)`
      : "No projects section detected (+0/20)",
    detail: sections.projects.present
      ? "For students and freshers, projects are where proof of skill lives."
      : "Add a headed Projects section — for freshers it carries the proof of skill.",
    kind: sections.projects.present ? "positive" : "negative",
  });

  const entryPoints = Math.min(21, projectEntries * 7);
  score += entryPoints;
  factors.push({
    label: `${projectEntries} project entr${projectEntries === 1 ? "y" : "ies"} (+${entryPoints}/21)`,
    detail:
      projectEntries >= 3
        ? "Three or more projects maxes this out — breadth of applied work."
        : "Aim for 2-3 projects, each with its own title line.",
    kind: projectEntries >= 3 ? "positive" : projectEntries >= 1 ? "neutral" : "negative",
  });

  const techPoints = Math.min(15, projectTechCount * 1.2);
  score += techPoints;
  factors.push({
    label: `${projectTechCount} technologies named inside projects (+${Math.round(techPoints)}/15)`,
    detail:
      projectTechCount >= 8
        ? "The stack is named where the work is described, not just listed — exactly what keyword screens reward."
        : "Name the stack inside each project description, not only in the skills list.",
    kind: projectTechCount >= 8 ? "positive" : projectTechCount >= 3 ? "neutral" : "negative",
  });

  const hasOtherUrl = contact.urls.some((u) => !/github\.com/i.test(u));
  const linkPoints = (contact.github ? 7 : 0) + (hasOtherUrl ? 5 : 0);
  score += linkPoints;
  factors.push({
    label: `Verifiable links (+${linkPoints}/12)`,
    detail:
      contact.github && hasOtherUrl
        ? "GitHub plus a live/other URL — the work can be inspected directly."
        : contact.github
          ? "GitHub is linked; a live demo URL would earn the rest."
          : "Link GitHub (and a live demo if there is one) so the work can be verified.",
    kind: linkPoints === 12 ? "positive" : linkPoints > 0 ? "neutral" : "negative",
  });

  const metricPoints = Math.min(15, projectMetrics * 4);
  score += metricPoints;
  factors.push({
    label: `${projectMetrics} quantified outcome${projectMetrics === 1 ? "" : "s"} in projects (+${metricPoints}/15)`,
    detail:
      projectMetrics >= 3
        ? "Project bullets carry numbers — users, percentages, scale."
        : "Give projects measurable outcomes: users, load-time cuts, accuracy, scale.",
    kind: projectMetrics >= 3 ? "positive" : projectMetrics >= 1 ? "neutral" : "negative",
  });

  const verbPoints = Math.min(12, projectVerbCount * 1.5);
  score += verbPoints;
  factors.push({
    label: `${projectVerbCount} distinct action verbs in projects (+${Math.round(verbPoints)}/12)`,
    detail:
      projectVerbCount >= 6
        ? "Project bullets are driven by varied action verbs."
        : "Lead project bullets with distinct action verbs (built, deployed, optimized...).",
    kind: projectVerbCount >= 6 ? "positive" : projectVerbCount >= 3 ? "neutral" : "negative",
  });

  const portfolioBonus = projectEntries >= 3 && contact.github ? 5 : 0;
  score += portfolioBonus;
  if (portfolioBonus > 0) {
    factors.push({
      label: `Verifiable-portfolio bonus (+${portfolioBonus}/5)`,
      detail: "3+ projects and a GitHub link: a portfolio a recruiter can actually open.",
      kind: "positive",
    });
  }

  return { score: clampScore(score), factors };
};

/*
 * toneScore — confident, achievement-focused language vs weak/passive
 * phrasing. Confident hits = action verbs + achievement words; weak
 * hits = weak phrases + buzzwords + passive constructions + first
 * person. Smoothed so a resume with neither lands near the middle.
 */
const scoreTone = ({ actionVerbs, confidentHits, grammar }) => {
  const confident = actionVerbs.hits + confidentHits;
  const weak =
    grammar.weak.hits +
    grammar.buzzwords.hits +
    grammar.passive +
    grammar.firstPerson;

  if (confident === 0 && weak === 0) return 50;
  /* +1/+3 priors keep an all-weak resume near 10 instead of a flat 0. */
  return clampScore((100 * (confident + 1)) / (confident + weak + 3));
};

/* ------------------------------------------------------------------ */
/* Keywords, strengths, improvements, summary                          */
/* ------------------------------------------------------------------ */

/*
 * Top 5 matched keywords: core-expected skills first (they are what ATS
 * screens search for), then the rest. Within each group, ranked by
 * TF-IDF — sublinear term frequency x corpus IDF (see corpus.js) — so
 * a distinctive skill mentioned twice (Kubernetes) outranks a generic
 * one mentioned five times (Git). Depth breaks ties, then name, so
 * output is deterministic. The summary's "strongest in" list inherits
 * this ranking.
 */
const pickMatchedKeywords = (foundSkills, depthMap) => {
  const rank = (skill) =>
    sublinearTf(skill.count) * SKILL_IDF.get(skill.name);
  const byTfidf = (a, b) =>
    rank(b) - rank(a) ||
    (depthMap.get(b.name)?.depth ?? 1) -
      (depthMap.get(a.name)?.depth ?? 1) ||
    a.name.localeCompare(b.name);

  const core = [...foundSkills.values()]
    .filter((s) => CORE_EXPECTED_KEYWORDS.includes(s.name))
    .sort(byTfidf);
  const rest = [...foundSkills.values()]
    .filter((s) => !CORE_EXPECTED_KEYWORDS.includes(s.name))
    .sort(byTfidf);

  return [...core, ...rest].slice(0, 5).map((s) => s.name);
};

/*
 * Top 8 skills by evidence depth, then mentions: the skills the resume
 * actually proves, not just names. Additive output for the Phase B UI.
 */
const pickTopSkills = (depthMap) =>
  [...depthMap.entries()]
    .map(([skill, { depth, mentions }]) => ({ skill, depth, mentions }))
    .sort(
      (a, b) =>
        b.depth - a.depth ||
        b.mentions - a.mentions ||
        a.skill.localeCompare(b.skill)
    )
    .slice(0, 8);

/* Top 5 missing keywords, highest-value gaps first. */
const pickMissingKeywords = (foundSkills) => {
  const candidates = [
    ...MISSING_PRIORITY,
    ...CORE_EXPECTED_KEYWORDS,
    ...MISSING_EXTENDED,
  ];
  const seen = new Set();
  const missing = [];

  for (const name of candidates) {
    if (seen.has(name)) continue;
    seen.add(name);
    if (!foundSkills.has(name)) missing.push(name);
    if (missing.length === 5) break;
  }

  return missing;
};

/*
 * Strengths: exactly 3, each citing a real finding. Candidates are
 * priority-ordered; conditioned fallbacks guarantee we can always
 * name three truthful ones.
 */
const buildStrengths = (facts) => {
  const {
    foundSkills, distinct, categoriesCovered, matchedCore, metrics,
    projectEntries, contact, actionVerbs, sections, toneScore, flesch,
    wordCount, depth3Count,
  } = facts;

  const pool = [];

  if (
    ["MongoDB", "Express", "React", "Node.js"].every((s) =>
      foundSkills.has(s)
    )
  ) {
    pool.push(
      "Complete MERN stack coverage — MongoDB, Express, React and Node.js are all present."
    );
  }
  if (metrics >= 4) {
    pool.push(
      `Quantified impact: ${metrics} measurable results (percentages, counts, gains) that recruiters can verify.`
    );
  }
  if (depth3Count >= 5) {
    pool.push(
      `Skills backed by evidence: ${depth3Count} skills appear in bullets with metrics or strong action verbs, not just in a list.`
    );
  }
  if (categoriesCovered >= 6) {
    pool.push(
      `Broad skill coverage across ${categoriesCovered} of 7 skill categories, not just one stack.`
    );
  }
  if (matchedCore.length >= 18) {
    pool.push(
      `Matches ${matchedCore.length} of 30 core software-role keywords that ATS screens search for.`
    );
  }
  if (projectEntries >= 3 && contact.github) {
    pool.push(
      `${projectEntries} projects with a GitHub profile linked, so the work can be inspected directly.`
    );
  }
  if (distinct >= 18) {
    pool.push(
      `Deep technical vocabulary — ${distinct} distinct skills detected across the resume.`
    );
  }
  if (actionVerbs.distinct >= 10) {
    pool.push(
      `Strong action language with ${actionVerbs.distinct} distinct action verbs driving the bullet points.`
    );
  }
  if (contact.email && contact.phone && contact.linkedin && contact.github) {
    pool.push(
      "Complete contact block — email, phone, LinkedIn and GitHub are all present."
    );
  }
  if (sections.certifications.present) {
    pool.push(
      "A certifications/achievements section adds verified credentials beyond coursework."
    );
  }
  if (toneScore >= 75) {
    pool.push(
      "Confident, achievement-focused tone with very little weak or passive phrasing."
    );
  }
  if (flesch >= 30 && flesch <= 75) {
    pool.push(
      "Clear, scannable writing that both recruiters and ATS parsers handle easily."
    );
  }

  /* Conditioned fallbacks — still factual, just less distinctive. */
  if (sections.skills.present) {
    pool.push(
      "A dedicated skills section makes keyword scanning easy for ATS systems."
    );
  }
  if (sections.education.present) {
    pool.push("Education section clearly presents the degree details.");
  }
  if (contact.email) {
    pool.push("Contact email is clearly listed at the top of the resume.");
  }
  if (wordCount >= 300 && wordCount <= 1200) {
    pool.push(
      `Resume length (${wordCount} words) sits in the ideal range for ATS parsing.`
    );
  }
  if (distinct >= 1) {
    pool.push(
      `Covers ${distinct} technical keyword${distinct === 1 ? "" : "s"} across ${categoriesCovered} categor${categoriesCovered === 1 ? "y" : "ies"} that recruiters search for.`
    );
  }
  pool.push(
    `The resume text (${wordCount} words) parses cleanly, so ATS systems can read every section.`
  );

  return pool.slice(0, 3);
};

/*
 * Improvements: exactly 3, each citing a real gap with the evidence
 * (counts, the actual weak phrases found, the actual missing keywords).
 */
const buildImprovements = (facts) => {
  const {
    missingKeywords, metrics, contact, grammar, sections,
    projectEntries, wordCount, toneScore, spellingIssues,
  } = facts;

  const pool = [];

  if (missingKeywords.length > 0) {
    pool.push(
      `Add in-demand keywords you are missing — ${missingKeywords.slice(0, 3).join(", ")} — by learning them or surfacing them if you already have them.`
    );
  }
  if (metrics < 3) {
    pool.push(
      `Quantify your achievements: only ${metrics} measurable result${metrics === 1 ? "" : "s"} found. Add numbers — percentages, user counts, time saved.`
    );
  }
  if (spellingIssues.length >= 2) {
    const examples = spellingIssues
      .slice(0, 2)
      .map((issue) => `"${issue.word}" should be "${issue.suggestion}"`)
      .join(", ");
    pool.push(
      `Fix spelling errors — ${examples} (${spellingIssues.length} distinct misspellings found). Typos cost credibility with recruiters and ATS parsers.`
    );
  }
  if (!contact.github) {
    pool.push(
      "Add your GitHub profile link so recruiters can see and verify your code."
    );
  }
  if (grammar.weak.hits > 0) {
    pool.push(
      `Replace weak phrases like "${grammar.weak.found[0]}" with strong action verbs that show ownership.`
    );
  }
  if (!sections.summary.present) {
    pool.push(
      "Add a 2-3 line professional summary at the top stating your role, stack and strongest result."
    );
  }
  if (!sections.projects.present || projectEntries < 2) {
    pool.push(
      "Strengthen the projects section — aim for 2-3 projects, each with its tech stack and a measurable outcome."
    );
  }
  if (grammar.passive >= 3) {
    pool.push(
      `Reduce passive voice (${grammar.passive} instances) — lead each bullet with an action verb instead.`
    );
  }
  if (!contact.linkedin) {
    pool.push("Add your LinkedIn URL to the contact block.");
  }
  if (grammar.buzzwords.hits >= 2) {
    pool.push(
      `Cut empty buzzwords (${grammar.buzzwords.found.slice(0, 2).join(", ")}) and show evidence instead of adjectives.`
    );
  }
  if (grammar.firstPerson >= 3) {
    pool.push(
      "Remove first-person pronouns (I / my) — resumes read stronger without them."
    );
  }
  if (wordCount < 300) {
    pool.push(
      `The resume is thin at ${wordCount} words — expand project and experience bullets toward 400-800 words.`
    );
  } else if (wordCount > 1200) {
    pool.push(
      `At ${wordCount} words the resume is long — trim toward one dense page so key points are not buried.`
    );
  }
  if (!sections.certifications.present) {
    pool.push(
      "A relevant certification (cloud, DSA, or a framework) would add verified weight to the profile."
    );
  }
  if (toneScore < 55) {
    pool.push(
      "Use more confident, achievement-focused language — state what you built and what changed because of it."
    );
  }
  if (grammar.repeatedWords >= 1) {
    pool.push(
      "Proofread for repeated words spotted in the text — small typos cost credibility."
    );
  }

  /* Always-valid advice, used only if real gaps run out. */
  pool.push(
    "Tailor keywords to each job description before applying — mirror the exact terms the posting uses."
  );
  pool.push(
    "Keep each bullet to one line: action verb, what you did, measurable result."
  );
  pool.push(
    "Group skills by category so recruiters can scan your stack in seconds."
  );

  return pool.slice(0, 3);
};

/*
 * Extractive-style summary: 4-5 sentences assembled only from extracted
 * facts (top skills, coverage, project count, metrics, main gaps, score
 * band), targeted at 100-130 words like the AI summary it replaces.
 */
const buildSummary = (facts) => {
  const {
    atsScore, sections, matchedKeywords, missingKeywords, distinct,
    categoriesCovered, matchedCore, projectEntries, metrics, toneScore,
    yearsExperience,
  } = facts;

  const profile =
    yearsExperience >= 3
      ? `an experienced software engineer with ${yearsExperience}+ years in the field`
      : sections.experience.present
        ? "an early-career software candidate with hands-on experience"
        : "a software candidate building toward a first full-time role";

  const sentences = [
    `This resume presents ${profile}, strongest in ${matchedKeywords.slice(0, 4).join(", ") || "core development skills"}.`,
    `The analysis detected ${distinct} distinct technical skills spanning ${categoriesCovered} of 7 categories, matching ${matchedCore.length} of the 30 core keywords most software-role ATS screens search for.`,
    projectEntries > 0
      ? `The claims are backed by ${projectEntries} project${projectEntries === 1 ? "" : "s"}${metrics > 0 ? ` and ${metrics} quantified result${metrics === 1 ? "" : "s"}` : ""}, which gives recruiters concrete evidence to probe in interviews.`
      : `The resume would carry more weight with a projects section showing applied work${metrics > 0 ? `, though its ${metrics} quantified result${metrics === 1 ? "" : "s"} help` : ""}.`,
    missingKeywords.length > 0
      ? `The main gaps are ${missingKeywords.slice(0, 3).join(", ")}, high-value keywords whose absence can filter the resume out before a human sees it.`
      : `Keyword coverage is unusually complete, with no major gaps against the core set.`,
  ];

  if (atsScore >= 85) {
    sentences.push(
      "Overall this is a strong, ATS-ready resume; targeted keyword additions per job posting are the main remaining lever."
    );
  } else if (atsScore >= 65) {
    sentences.push(
      "Overall this is a solid resume that should pass most keyword screens, with small targeted additions lifting it further."
    );
  } else if (atsScore >= 55) {
    sentences.push(
      "Overall this is a developing resume — the foundation is there, but keyword coverage and quantified evidence need work."
    );
  } else {
    sentences.push(
      "Overall the resume needs significant strengthening in skills coverage, structure and measurable evidence before it will pass ATS screens."
    );
  }

  const optional =
    toneScore >= 70
      ? "The writing tone is confident and achievement-focused throughout."
      : "Tightening the language toward confident, metric-led bullets would raise the impression further.";

  let summary = sentences.join(" ");
  const wordTotal = summary.split(/\s+/).filter(Boolean).length;
  if (wordTotal < 100) summary += " " + optional;

  return summary;
};

/* ------------------------------------------------------------------ */
/* Job-description matching                                            */
/* ------------------------------------------------------------------ */

/*
 * Score the resume against one specific job description, two ways:
 *
 * 1. Dictionary coverage (coverageScore): required skills are extracted
 *    from the JD with the same dictionary; each is weighted by how
 *    often the JD repeats it (1 + log2(count), so repetition matters
 *    but with diminishing returns). Coverage is the share of the JD's
 *    total skill weight the resume actually has, curved with a 0.7
 *    power (raw 50% -> 62, raw 65% -> 74): JDs list stretch and
 *    nice-to-have skills alongside hard requirements, so raw coverage
 *    reads far harsher than the fit a human would judge. This is the
 *    checklist view — precise about named skills, blind to the rest.
 *
 *    Three weighting rules keep the checklist honest (calibration
 *    fix, 2026-12-12, after a MERN resume scored 51 against a MERN JD):
 *    - Generic role phrases (Full Stack / Frontend / Backend / Web /
 *      Mobile Development, API Development, Version Control) are
 *      excluded from the required set entirely. "Full Stack Developer"
 *      in a JD title is the job name, not a skill; "REST API
 *      development" double-counts REST API; "Version control with
 *      Git" is satisfied by Git, which is counted separately. They
 *      diluted coverage for every candidate equally.
 *    - Concept-category skills (Agile, OOP, Problem Solving...) weigh
 *      0.6x: named tools/frameworks are the hard ATS filters, concept
 *      phrases are soft signals candidates often evidence without
 *      naming.
 *    - Skills first mentioned after a "nice to have" marker weigh
 *      0.5x: the JD itself says they are optional.
 *
 * 2. TF-IDF cosine similarity (cosineScore): resume and JD become
 *    TF-IDF vectors over a shared vocabulary — stemmed content terms
 *    plus dictionary-skill features (weighted x2, skills are the
 *    strongest signal; generic role phrases excluded as above) — and
 *    we measure the angle between them (see corpus.js). This is the
 *    topical view: it rewards a resume written in the JD's language
 *    ("api, backend, database, deployment") even where exact skill
 *    names differ. Real resume-vs-JD cosine is naturally low (the
 *    documents differ in purpose and length), typically 0.1-0.5 even
 *    for strong fits, so it is scaled with a 0.4 power above a 0.02
 *    noise floor (0.10 -> 40, 0.28 -> 59, 0.50 -> 75; below the
 *    floor -> 0, so an unrelated JD cannot score on shared filler
 *    vocabulary) rather than the square root Phase A shipped, which
 *    read a solid 0.28 overlap as 53.
 *
 * score = 65% coverage + 35% cosine (tuned 2026-12-16, see
 * server/scripts/sara-tuning/RESULTS.md). Coverage leads because named
 * skills are what ATS filters check; cosine keeps the score honest
 * about overall fit. Calibration targets: a MERN resume vs a MERN
 * intern JD (missing only stretch skills) lands 68-80, a thin resume
 * under 40, an unrelated JD near 0. Matched/missing chips stay
 * dictionary-based: they must name concrete skills, which a vector
 * cannot.
 *
 * 3. Semantic score (semanticScore, Phase E3, additive): LSA
 *    meaning-based similarity (semantic.js), displayed beside the
 *    blended score and NEVER blended into it. Null when either
 *    document has no in-vocabulary terms for the LSA model.
 */
const SKILL_FEATURE_WEIGHT = 2;
const CONCEPT_WEIGHT = 0.6;
const NICE_TO_HAVE_WEIGHT = 0.5;

const GENERIC_JD_SKILLS = new Set([
  "Full Stack Development",
  "Frontend Development",
  "Backend Development",
  "Web Development",
  "Mobile Development",
  "API Development",
  "Version Control",
]);

const NICE_TO_HAVE_MARKER =
  /\b(nice[-\s]to[-\s]have|good to have|preferred qualifications|bonus points)\b/;

const documentVector = (text, foundSkills) => {
  const vector = tfidfVector(text);
  for (const skill of foundSkills.values()) {
    if (GENERIC_JD_SKILLS.has(skill.name)) continue;
    vector.set(
      `skill:${skill.name}`,
      sublinearTf(skill.count) *
        SKILL_IDF.get(skill.name) *
        SKILL_FEATURE_WEIGHT
    );
  }
  return vector;
};

const matchJobDescription = (foundSkills, resumeText, jobDescription) => {
  const normalizedJd = normalizeText(jobDescription);
  const jdSkills = new Map(
    [...matchSkills(normalizedJd)].filter(
      ([name]) => !GENERIC_JD_SKILLS.has(name)
    )
  );

  const cosine = cosineSimilarity(
    documentVector(resumeText, foundSkills),
    documentVector(jobDescription, jdSkills)
  );
  const cosineScore = clampScore(
    100 * Math.pow(Math.max(0, cosine - 0.02) / 0.98, 0.4)
  );

  /* Phase E3 additive semantic score; never feeds the blend. */
  const semanticScore =
    semanticSimilarity(resumeText, jobDescription)?.score ?? null;

  if (jdSkills.size === 0) {
    /*
     * No dictionary skills in the JD: coverage is 0 and there are no
     * chips to show, but topical overlap can still be real, so the
     * blended score keeps its cosine component instead of a flat 0.
     * An unrelated JD (pastry chef vs developer resume) has cosine
     * near 0.02, so this still lands in single digits.
     */
    return {
      score: clampScore(0.35 * cosineScore),
      coverageScore: 0,
      cosineScore,
      semanticScore,
      matchedKeywords: [],
      missingKeywords: [],
    };
  }

  /*
   * Nice-to-have section: skills whose FIRST mention falls after the
   * marker are optional by the JD's own admission. First-mention
   * position comes from the skill's compiled matcher on the
   * normalized JD text.
   */
  const markerIndex = normalizedJd.search(NICE_TO_HAVE_MARKER);

  const weighted = [...jdSkills.values()].map((skill) => {
    let weight = 1 + Math.log2(skill.count);
    if (skill.category === "concepts") weight *= CONCEPT_WEIGHT;
    if (markerIndex >= 0) {
      const { regex } = MATCHER_BY_NAME.get(skill.name);
      regex.lastIndex = 0;
      const first = regex.exec(normalizedJd);
      if (first && first.index > markerIndex) {
        weight *= NICE_TO_HAVE_WEIGHT;
      }
    }
    return {
      name: skill.name,
      weight,
      inResume: foundSkills.has(skill.name),
    };
  });

  const totalWeight = weighted.reduce((sum, s) => sum + s.weight, 0);
  const matchedWeight = weighted
    .filter((s) => s.inResume)
    .reduce((sum, s) => sum + s.weight, 0);
  const rawCoverage = totalWeight === 0 ? 0 : matchedWeight / totalWeight;
  const coverageScore = clampScore(100 * Math.pow(rawCoverage, 0.7));

  /*
   * Rank by JD weight; ties go to core-expected keywords first (they are
   * the headline requirements), then alphabetically for determinism.
   */
  const byWeight = (a, b) =>
    b.weight - a.weight ||
    Number(CORE_EXPECTED_KEYWORDS.includes(b.name)) -
      Number(CORE_EXPECTED_KEYWORDS.includes(a.name)) ||
    a.name.localeCompare(b.name);

  return {
    /* Blend tuned 2026-12-16 via SARA/Lenz Bayesian optimization
       (server/scripts/sara-tuning/RESULTS.md): coverage share 0.55 -> 0.65
       improved held-out match separation 4.94 -> 5.64. */
    score: clampScore(0.65 * coverageScore + 0.35 * cosineScore),
    coverageScore,
    cosineScore,
    semanticScore,
    matchedKeywords: weighted
      .filter((s) => s.inResume)
      .sort(byWeight)
      .slice(0, 8)
      .map((s) => s.name),
    missingKeywords: weighted
      .filter((s) => !s.inResume)
      .sort(byWeight)
      .slice(0, 8)
      .map((s) => s.name),
  };
};

/* ------------------------------------------------------------------ */
/* Main entry point                                                    */
/* ------------------------------------------------------------------ */

/*
 * Spell-check whitelist derived from the skills dictionary itself —
 * every canonical name and alias tokenized — so the checker can never
 * flag a skill the matcher knows ("kubernetes", "mongodb", "oauth").
 * Derived, not duplicated: add a skill to the dictionary and the
 * spell-checker learns it for free.
 */
const SPELL_WHITELIST = Object.values(SKILL_CATEGORIES).flatMap((skills) =>
  skills.flatMap(([name, ...aliases]) =>
    [name, ...aliases].flatMap((form) =>
      form
        .toLowerCase()
        .split(/[^a-z0-9+#]+/)
        .filter(Boolean)
    )
  )
);

/*
 * Timeline scoping: when an experience section was detected, scan its
 * lines only. Otherwise (PDF extraction broke heading detection) scan
 * every line but require a role keyword on the range's line or the
 * line above it — see timeline.js. Either way, only month-precision
 * ranges count as verified experience, so degree spans like
 * "2023 - 2027" can never inflate the total.
 */
const timelineFor = (lines, sections) =>
  sections.experience.present
    ? parseTimeline(splitLines(sections.experience.text))
    : parseTimeline(lines, new Date(), { requireRoleKeyword: true });

/**
 * Analyze a resume locally.
 *
 * @param {string} resumeText - extracted resume text (PDF/DOCX already read)
 * @param {string} [jobDescription] - optional JD to match against
 * @returns analysis object in the exact shape the Dashboard renders,
 *          plus projectsScore, toneScore, readabilityScore, jdMatch
 *          and engine: "interviewace-nlp".
 * @throws if the text is empty/too short — the controller treats a throw
 *         as the signal to fall back to the AI analyzer.
 */
export const analyzeResumeLocal = (resumeText, jobDescription = "") => {
  if (
    typeof resumeText !== "string" ||
    resumeText.trim().length < 20
  ) {
    throw new Error("Resume text is empty or too short to analyze.");
  }

  /* ---- pipeline ---- */
  const normalized = normalizeText(resumeText);
  const tokens = tokenize(normalized);
  const stemmedTokens = stemTokens(tokens);
  const lines = splitLines(resumeText);
  const normalizedLines = lines.map((line) => normalizeText(line));
  const wordCount = tokens.length;

  const foundSkills = matchSkills(normalized);
  const sections = detectSections(lines);
  const depthMap = computeSkillDepth(foundSkills, normalizedLines, sections);
  const contact = extractContact(resumeText);
  const metrics = countMetrics(normalized);
  const actionVerbs = countActionVerbs(tokens);
  const confidentHits = stemmedTokens.filter((token) =>
    CONFIDENT_STEMS.has(token)
  ).length;
  const grammar = grammarChecks(resumeText, normalized, tokens, stemmedTokens);
  const flesch = fleschReadingEase(normalized);
  const timeline = timelineFor(lines, sections);
  const spellingIssues = checkSpelling(resumeText, SPELL_WHITELIST);
  /*
   * Only high-confidence spelling issues (known misspellings, or one
   * edit from a very common word) may cost format points or generate
   * an improvement. Low-confidence flags — likely names/jargon the
   * wordlist lacks — stay visible in spellingIssues but are never
   * penalised. See spellcheck.js confidenceOf.
   */
  const highConfidenceSpelling = spellingIssues.filter(
    (issue) => issue.confidence === "high"
  );
  const spellingCount = highConfidenceSpelling.reduce(
    (sum, issue) => sum + issue.count,
    0
  );

  const projectEntries = sections.projects.present
    ? countProjectEntries(sections.projects.text)
    : 0;
  const projectTechCount = sections.projects.present
    ? matchSkills(normalizeText(sections.projects.text)).size
    : 0;
  const projectMetrics = sections.projects.present
    ? countMetrics(normalizeText(sections.projects.text))
    : 0;
  const projectVerbCount = sections.projects.present
    ? countActionVerbs(tokenize(normalizeText(sections.projects.text)))
        .distinct
    : 0;

  /*
   * Years of experience for the summary: the candidate's explicit claim
   * ("5 years of experience") wins; otherwise derive it from the parsed
   * timeline so a senior who only lists date ranges still reads as one.
   */
  const yearsMatch = normalized.match(
    /(\d{1,2})\+?\s*years?\s+(?:of\s+)?experience/
  );
  const yearsExperience = yearsMatch
    ? parseInt(yearsMatch[1], 10)
    : Math.floor(timeline.totalExperienceMonths / 12);

  /* ---- scores ---- */
  const skills = scoreSkills(foundSkills, depthMap);
  const keywords = scoreKeywords(foundSkills);
  const format = scoreFormat({
    sections, contact, lines, wordCount, flesch, grammar, spellingCount,
  });
  const experience = scoreExperience({
    sections,
    roleMentions: countRoleMentions(tokens),
    metrics,
    actionVerbs,
    dateMentions: countDateMentions(normalized),
    timelineMonths: timeline.totalExperienceMonths,
  });
  const projects = scoreProjects({
    sections, projectEntries, projectTechCount, contact, projectMetrics,
    projectVerbCount,
  });
  const formatScore = format.score;
  const experienceScore = experience.score;
  const projectsScore = projects.score;

  /*
   * atsScore — weighted blend:
   * skills 25 / keywords 25 / format 20 / experience 15 / projects 15.
   * Skills and keywords dominate because that is what ATS screens
   * actually filter on; format is the parseability gate.
   */
  const atsScore = clampScore(
    skills.score * 0.25 +
      keywords.score * 0.25 +
      formatScore * 0.2 +
      experienceScore * 0.15 +
      projectsScore * 0.15
  );

  /*
   * Phase B explainability: the "Why this score?" breakdown. Each
   * component carries its score, blend weight, contribution in ATS
   * points (1 decimal) and the factor list its scoring function
   * produced from the actual findings. Contributions are reconciled
   * to sum EXACTLY to atsScore: raw contributions (score x weight)
   * are floored to tenths and the remaining tenths distributed by
   * largest fractional remainder (removed from the smallest when the
   * rounded ATS total sits below the floored sum). Without this, the
   * displayed parts can total 80.3 against a headline 80 — a rounding
   * artifact that reads as a bug in an explainability panel.
   */
  const breakdownComponents = [
    { component: "Skills", score: skills.score, weight: 0.25, factors: skills.factors },
    { component: "Keywords", score: keywords.score, weight: 0.25, factors: keywords.factors },
    { component: "Format", score: formatScore, weight: 0.2, factors: format.factors },
    { component: "Experience", score: experienceScore, weight: 0.15, factors: experience.factors },
    { component: "Projects", score: projectsScore, weight: 0.15, factors: projects.factors },
  ];
  const rawTenths = breakdownComponents.map(
    (c) => c.score * c.weight * 10
  );
  const contributionTenths = rawTenths.map((t) => Math.floor(t));
  let tenthsDiff =
    atsScore * 10 -
    contributionTenths.reduce((sum, t) => sum + t, 0);
  const byRemainder = rawTenths
    .map((t, i) => ({ i, remainder: t - Math.floor(t) }))
    .sort((a, b) => b.remainder - a.remainder);
  for (let k = 0; tenthsDiff > 0; k += 1) {
    contributionTenths[byRemainder[k % byRemainder.length].i] += 1;
    tenthsDiff -= 1;
  }
  for (let k = byRemainder.length - 1; tenthsDiff < 0; k -= 1) {
    const idx = byRemainder[((k % byRemainder.length) + byRemainder.length) % byRemainder.length].i;
    if (contributionTenths[idx] > 0) {
      contributionTenths[idx] -= 1;
      tenthsDiff += 1;
    }
  }
  const scoreBreakdown = breakdownComponents.map((c, i) => ({
    ...c,
    contribution: contributionTenths[i] / 10,
  }));

  const toneScore = scoreTone({ actionVerbs, confidentHits, grammar });
  const readabilityScore = clampScore(flesch);

  /* ---- keywords / narrative ---- */
  const matchedKeywords = pickMatchedKeywords(foundSkills, depthMap);
  const missingKeywords = pickMissingKeywords(foundSkills);

  const facts = {
    atsScore,
    foundSkills,
    distinct: skills.distinct,
    categoriesCovered: skills.categoriesCovered,
    depth3Count: skills.depth3Count,
    matchedCore: keywords.matchedCore,
    matchedKeywords,
    missingKeywords,
    metrics,
    projectEntries,
    contact,
    actionVerbs,
    sections,
    grammar,
    toneScore,
    flesch,
    wordCount,
    yearsExperience,
    /* Improvements cite high-confidence typos only (see above). */
    spellingIssues: highConfidenceSpelling,
  };

  /*
   * Phase C multi-role fit. Reuse this pipeline's detected skills and
   * evidence depths rather than re-matching the dictionary: role fit
   * is an additive interpretation of the same evidence, and it never
   * feeds atsScore or any existing component score.
   */
  const detectedSkills = new Map(
    [...foundSkills.values()].map((skill) => {
      const evidence = depthMap.get(skill.name);
      return [
        skill.name,
        {
          ...skill,
          depth: evidence?.depth ?? 1,
          mentions: evidence?.mentions ?? skill.count,
        },
      ];
    })
  );
  const roleFit = scoreRoleFit(detectedSkills);

  return {
    atsScore,
    skillsScore: skills.score,
    keywordScore: keywords.score,
    formatScore,
    experienceScore,
    projectsScore,
    matchedKeywords,
    missingKeywords,
    strengths: buildStrengths(facts),
    improvements: buildImprovements(facts),
    summary: buildSummary(facts),
    toneScore,
    readabilityScore,
    /* Additive Phase A fields (Phase B UI displays them). */
    topSkills: pickTopSkills(depthMap),
    topKeywords: topTerms(resumeText, 10),
    timeline,
    spellingIssues,
    /* Additive Phase C field: Naive Bayes category prediction
     * (classifier.js, trained on 2,483 labeled resumes). */
    predictedCategory: classifyResume(resumeText),
    /* Additive Phase B fields: explainability + bullet feedback.
     * Neither feeds any score above — they narrate and coach. */
    scoreBreakdown,
    bulletAnalysis: analyzeBullets(resumeText, sections),
    /* Additive Phase C fields: ranked role fit + the top role. */
    roleFit,
    bestFitRole: roleFit[0]?.role ?? null,
    jdMatch:
      typeof jobDescription === "string" && jobDescription.trim().length > 0
        ? matchJobDescription(foundSkills, resumeText, jobDescription)
        : null,
    engine: "interviewace-nlp",
  };
};
