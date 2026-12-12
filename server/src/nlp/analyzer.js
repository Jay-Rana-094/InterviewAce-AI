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
 *   tokenize -> dictionary skill matching (aliases + frequency)
 *   -> section detection -> contact extraction
 *   -> quantified-metrics detection -> action-verb counting
 *   -> readability (Flesch) -> sentiment/tone lexicons
 *   -> grammar/style checks (passive voice, weak phrases, buzzwords,
 *      first-person pronouns, repeated words)
 *   -> extractive summary facts -> transparent rule-based scoring
 *   -> optional job-description matching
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

const ACTION_VERB_SET = new Set(ACTION_VERBS);

const countActionVerbs = (tokens) => {
  let hits = 0;
  const distinct = new Set();
  for (const token of tokens) {
    if (ACTION_VERB_SET.has(token)) {
      hits += 1;
      distinct.add(token);
    }
  }
  return { hits, distinct: distinct.size };
};

/* Count lexicon phrase hits; returns { hits, found: [phrases present] }. */
const countPhrases = (normalizedText, phrases) => {
  let hits = 0;
  const found = [];
  for (const phrase of phrases) {
    const regex = new RegExp(
      `(?<![a-z0-9])${escapeRegExp(phrase)}(?![a-z0-9])`,
      "g"
    );
    const matches = normalizedText.match(regex);
    if (matches) {
      hits += matches.length;
      found.push(phrase);
    }
  }
  return { hits, found };
};

/*
 * Grammar / style checks. Each is a classic resume-writing fault that
 * human reviewers flag; we surface counts so improvements can cite them.
 */
const grammarChecks = (originalText, normalizedText) => {
  const passive = (
    normalizedText.match(
      /\b(?:am|is|are|was|were|be|been|being)\s+(?:\w+ed|done|made|built|written|given|taken|shown|known)\b/g
    ) || []
  ).length;

  const weak = countPhrases(normalizedText, WEAK_PHRASES);
  const buzzwords = countPhrases(normalizedText, BUZZWORDS);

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
 * skillsScore — breadth of the technical vocabulary.
 *   distinct skills: asymptotic, 75 * (1 - e^(-distinct/22)) — the first
 *     skills matter most; going from 30 to 40 named skills adds little,
 *     which stops keyword-stuffed skills sections from maxing the score.
 *   category coverage: up to 25 pts across the 7 categories.
 * ~15 skills in 5 categories scores ~56; ~25 in 6 scores ~72;
 * 35+ across all categories scores in the high 80s.
 */
const scoreSkills = (foundSkills) => {
  const distinct = foundSkills.size;
  const categoriesCovered = new Set(
    [...foundSkills.values()].map((s) => s.category)
  ).size;

  return {
    score: clampScore(
      75 * (1 - Math.exp(-distinct / 22)) +
        (categoriesCovered / CATEGORY_NAMES.length) * 25
    ),
    distinct,
    categoriesCovered,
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
  const coverage = matchedCore.length / CORE_EXPECTED_KEYWORDS.length;

  return {
    score: clampScore(100 * Math.pow(coverage, 0.65)),
    matchedCore,
    coverage,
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
 *                             passive voice and repeated words deduct)
 */
const scoreFormat = ({
  sections, contact, lines, wordCount, flesch, grammar,
}) => {
  let score = 0;

  if (sections.skills.present) score += 9;
  if (sections.experience.present) score += 9;
  if (sections.projects.present) score += 9;
  if (sections.education.present) score += 9;
  if (sections.summary.present) score += 4;

  if (contact.email) score += 6;
  if (contact.phone) score += 5;
  if (contact.linkedin) score += 4;
  if (contact.github) score += 3;

  const bulletLines = lines.filter((l) =>
    /^[•\-*▪◦·]/.test(l) || l.includes(" • ")
  ).length;
  if (bulletLines >= 5) score += 8;
  else if (bulletLines >= 1) score += 4;

  if (wordCount >= 300 && wordCount <= 1200) score += 14;
  else if (
    (wordCount >= 200 && wordCount < 300) ||
    (wordCount > 1200 && wordCount <= 1600)
  )
    score += 10;
  else if (
    (wordCount >= 120 && wordCount < 200) ||
    (wordCount > 1600 && wordCount <= 2200)
  )
    score += 5;

  if (flesch >= 30 && flesch <= 75) score += 10;
  else if ((flesch >= 20 && flesch < 30) || (flesch > 75 && flesch <= 85))
    score += 7;
  else if ((flesch >= 10 && flesch < 20) || flesch > 85) score += 4;
  else score += 2;

  let style = 10;
  style -= Math.min(6, grammar.weak.hits * 2);
  style -= Math.min(3, grammar.buzzwords.hits);
  style -= Math.min(3, Math.floor(grammar.passive / 2));
  if (grammar.repeatedWords > 0) style -= 2;
  score += Math.max(0, style);

  return clampScore(score);
};

/*
 * experienceScore — evidence of having done the work.
 *   experience/internship section ... 25
 *   role titles mentioned ........... up to 10 (5 per distinct role)
 *   quantified metrics .............. up to 25 (4 each)
 *   distinct action verbs ........... up to 20 (1.5 each)
 *   dates present ................... 15 (>=2 years mentioned, 8 for one)
 */
const scoreExperience = ({
  sections,
  roleMentions,
  metrics,
  actionVerbs,
  dateMentions,
}) => {
  let score = 0;

  if (sections.experience.present) score += 25;
  score += Math.min(10, roleMentions * 5);
  score += Math.min(25, metrics * 4);
  score += Math.min(20, actionVerbs.distinct * 1.5);
  if (dateMentions >= 2) score += 15;
  else if (dateMentions === 1) score += 8;

  return clampScore(score);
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

  if (sections.projects.present) score += 20;
  score += Math.min(21, projectEntries * 7);
  score += Math.min(15, projectTechCount * 1.2);
  if (contact.github) score += 7;
  if (contact.urls.some((u) => !/github\.com/i.test(u))) score += 5;
  score += Math.min(15, projectMetrics * 4);
  score += Math.min(12, projectVerbCount * 1.5);
  if (projectEntries >= 3 && contact.github) score += 5;

  return clampScore(score);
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
 * screens search for), then the rest — each group by frequency, ties
 * broken alphabetically so output is deterministic.
 */
const pickMatchedKeywords = (foundSkills) => {
  const byFrequency = (a, b) =>
    b.count - a.count || a.name.localeCompare(b.name);

  const core = [...foundSkills.values()]
    .filter((s) => CORE_EXPECTED_KEYWORDS.includes(s.name))
    .sort(byFrequency);
  const rest = [...foundSkills.values()]
    .filter((s) => !CORE_EXPECTED_KEYWORDS.includes(s.name))
    .sort(byFrequency);

  return [...core, ...rest].slice(0, 5).map((s) => s.name);
};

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
    wordCount,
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
    projectEntries, wordCount, toneScore,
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
 * Score the resume against one specific job description. Required skills
 * are extracted from the JD with the same dictionary; each is weighted
 * by how often the JD repeats it (1 + log2(count), so repetition matters
 * but with diminishing returns). The score is weighted coverage: the
 * share of the JD's total skill weight that the resume actually has.
 */
const matchJobDescription = (foundSkills, jobDescription) => {
  const jdSkills = matchSkills(normalizeText(jobDescription));

  if (jdSkills.size === 0) {
    return { score: 0, matchedKeywords: [], missingKeywords: [] };
  }

  const weighted = [...jdSkills.values()].map((skill) => ({
    name: skill.name,
    weight: 1 + Math.log2(skill.count),
    inResume: foundSkills.has(skill.name),
  }));

  const totalWeight = weighted.reduce((sum, s) => sum + s.weight, 0);
  const matchedWeight = weighted
    .filter((s) => s.inResume)
    .reduce((sum, s) => sum + s.weight, 0);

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
    score: clampScore((100 * matchedWeight) / totalWeight),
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
  const lines = splitLines(resumeText);
  const wordCount = tokens.length;

  const foundSkills = matchSkills(normalized);
  const sections = detectSections(lines);
  const contact = extractContact(resumeText);
  const metrics = countMetrics(normalized);
  const actionVerbs = countActionVerbs(tokens);
  const confidentHits = countPhrases(normalized, CONFIDENT_WORDS).hits;
  const grammar = grammarChecks(resumeText, normalized);
  const flesch = fleschReadingEase(normalized);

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
    ? countActionVerbs(
        tokenize(normalizeText(sections.projects.text))
      ).distinct
    : 0;

  /* "5 years of experience" / "3+ years experience" for the summary. */
  const yearsMatch = normalized.match(
    /(\d{1,2})\+?\s*years?\s+(?:of\s+)?experience/
  );
  const yearsExperience = yearsMatch ? parseInt(yearsMatch[1], 10) : 0;

  /* ---- scores ---- */
  const skills = scoreSkills(foundSkills);
  const keywords = scoreKeywords(foundSkills);
  const formatScore = scoreFormat({
    sections, contact, lines, wordCount, flesch, grammar,
  });
  const experienceScore = scoreExperience({
    sections,
    roleMentions: countRoleMentions(tokens),
    metrics,
    actionVerbs,
    dateMentions: countDateMentions(normalized),
  });
  const projectsScore = scoreProjects({
    sections, projectEntries, projectTechCount, contact, projectMetrics,
    projectVerbCount,
  });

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

  const toneScore = scoreTone({ actionVerbs, confidentHits, grammar });
  const readabilityScore = clampScore(flesch);

  /* ---- keywords / narrative ---- */
  const matchedKeywords = pickMatchedKeywords(foundSkills);
  const missingKeywords = pickMissingKeywords(foundSkills);

  const facts = {
    atsScore,
    foundSkills,
    distinct: skills.distinct,
    categoriesCovered: skills.categoriesCovered,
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
  };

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
    jdMatch:
      typeof jobDescription === "string" && jobDescription.trim().length > 0
        ? matchJobDescription(foundSkills, jobDescription)
        : null,
    engine: "interviewace-nlp",
  };
};
