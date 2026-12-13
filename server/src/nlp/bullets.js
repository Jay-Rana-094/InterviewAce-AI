/*
 * bullets.js
 * ----------
 * Bullet-level feedback for the InterviewAce own-NLP analyzer.
 *
 * The component scores say HOW GOOD a resume is; this module says
 * WHERE it is weak, bullet by bullet. Each bullet is scored 0-100 on
 * the formula recruiters actually skim for:
 *
 *     strong action verb + named technology + quantified result,
 *     in one scannable line.
 *
 *   action-verb start ... 30 (strong ownership verb; 20 for a neutral
 *                              action verb)
 *   named technology .... 25 (a dictionary skill appears in the bullet)
 *   quantified metric ... 25 (%, multiplier, counted noun, money...)
 *   length sanity ....... 20 (ideal 12-30 words; partial credit either
 *                              side, nothing for fragments or paragraphs)
 *   penalties ........... weak phrase -15, passive voice -10,
 *                         first-person -10, buzzword -5 each (cap -10)
 *
 * So verb + tech + metric + right length = 100; verb + tech + length
 * with no number = 75; "Responsible for various tasks" lands near 0.
 * The score is FEEDBACK ONLY — it never feeds the ATS blend, so adding
 * this module cannot move anyone's headline number. Its job is to name
 * the three weakest bullets, say exactly what is wrong with each, and
 * suggest the fix in one line.
 *
 * Extraction: glyph bullets (•, -, *, ▪...) with wrapped continuation
 * lines merged back in (PDF extraction breaks long bullets
 * mid-sentence), inline " • "-joined segments (extraction sometimes
 * glues bullets together), marker-only lines (pdf-parse puts the "•"
 * glyph alone on its own line with the bullet text on the following
 * lines, and sometimes glues the next bullet's glyph to the end of
 * the previous bullet's last line as "\t•"), and — when the caller
 * passes detected sections — glyph bullets restricted to
 * experience/projects plus bullet-like lines inside those sections
 * for resumes written without glyphs. Title lines, date lines,
 * tech-list lines and headings are filtered out conservatively: a
 * missed bullet costs a little feedback, a false bullet (a job title
 * scored as an accomplishment) costs trust.
 *
 * Self-contained on purpose: it imports the dictionary/tokenizer/
 * stemmer directly instead of reaching into analyzer.js, so there is
 * no import cycle and analyzeBullets() is usable standalone. The small
 * lexicons duplicated from analyzer.js (metric patterns, strong verbs)
 * are stable; keep them in sync if either changes.
 */

import {
  SKILL_CATEGORIES,
  ACTION_VERBS,
  WEAK_PHRASES,
  BUZZWORDS,
} from "./skillsDictionary.js";
import { normalizeText, tokenize, splitLines } from "./tokenizer.js";
import { stem, stemTokens } from "./stemmer.js";

/* ------------------------------------------------------------------ */
/* Skill matching (same compilation as analyzer.js)                    */
/* ------------------------------------------------------------------ */

/* Bare names that are ordinary English or single letters: aliases only. */
const NO_BARE_NAME = new Set(["C", "Go", "R", "Less", "Render"]);

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const SKILL_MATCHERS = Object.entries(SKILL_CATEGORIES).flatMap(
  ([category, skills]) =>
    skills.map(([name, ...aliases]) => {
      const forms = NO_BARE_NAME.has(name) ? aliases : [name, ...aliases];
      const pattern = [...new Set(forms.map((f) => f.toLowerCase()))]
        .sort((a, b) => b.length - a.length)
        .map(escapeRegExp)
        .join("|");
      return {
        name,
        regex: new RegExp(`(?<![a-z0-9.])(?:${pattern})(?![a-z0-9])`, "g"),
      };
    })
);

/* Canonical names of dictionary skills present in one normalized line. */
const skillsInLine = (normalizedLine) => {
  const found = [];
  for (const { name, regex } of SKILL_MATCHERS) {
    regex.lastIndex = 0;
    if (regex.test(normalizedLine)) found.push(name);
  }
  return found;
};

/* ------------------------------------------------------------------ */
/* Lexicons                                                            */
/* ------------------------------------------------------------------ */

/* Quantified achievements — same patterns as analyzer.js countMetrics. */
const METRIC_PATTERNS = [
  /\d+(?:\.\d+)?\s*%/g,
  /\d+(?:\.\d+)?\s*x\b/g,
  /\d+\+/g,
  /(?:\$|₹|\brs\.?)\s?\d/g,
  /\d+\+?\s*(?:users|customers|clients|students|downloads|requests|records|queries|endpoints|features|members|visitors|transactions|orders|sessions|questions|problems|companies|pages|components|apis|modules)\b/g,
  /\b(?:reduced|improved|increased|decreased|cut|saved|boosted|grew|raised|lowered)\b[^.\n]{0,50}?\d/g,
];

const lineHasMetric = (normalizedLine) =>
  METRIC_PATTERNS.some((pattern) => {
    pattern.lastIndex = 0;
    return pattern.test(normalizedLine);
  });

/*
 * Strong ownership verbs (surface forms, mirroring analyzer.js
 * STRONG_VERB_FORMS): a bullet starting with one of these earns the
 * full verb points; any other action verb earns partial credit.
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

/* Irregulars stemming cannot unify (led/leading, built/building...). */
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

/*
 * Weak phrases / buzzwords matched on stems, like analyzer.js — with
 * the same noun guard: a window position whose surface token is a noun
 * form (assistant, involvement, dynamics...) only matches if it is the
 * phrase's own word, otherwise "voice assistant with offline speech"
 * matches the weak phrase "assisted with" via the shared stem
 * "assist". NOUN_FORMS mirrors analyzer.js; keep in sync.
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

const stemPhrase = (phrase) => ({
  phrase,
  surfaces: tokenize(normalizeText(phrase)),
  stems: stemTokens(tokenize(normalizeText(phrase))),
});
const WEAK_PHRASE_STEMS = WEAK_PHRASES.map(stemPhrase);
const BUZZWORD_STEMS = BUZZWORDS.map(stemPhrase);

/*
 * First phrase (original wording) found in the stemmed token stream,
 * or null. Returns the match position too, so callers can inspect the
 * original casing (proper-noun guard for buzzwords).
 */
const findPhrase = (tokens, stemmedTokens, phraseStems) => {
  for (const { phrase, surfaces, stems } of phraseStems) {
    if (stems.length === 0) continue;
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
      if (match) return { phrase, index: i };
    }
  }
  return null;
};

const PASSIVE_PATTERN =
  /\b(?:am|is|are|was|were|be|been|being)\s+(?:\w+ed|done|made|built|written|given|taken|shown|known)\b/;

/* ------------------------------------------------------------------ */
/* Bullet extraction                                                   */
/* ------------------------------------------------------------------ */

const BULLET_GLYPH = /^[•\-*▪◦·–—>✓✔➤►»]\s+/;
/*
 * Marker-only line: pdf-parse emits the bullet glyph alone on its own
 * line ("•") with the bullet text on the following lines. Dashes and
 * ">" are excluded here — a lone "-" is as likely a separator or a
 * hyphenation artifact as a bullet, and dash bullets virtually always
 * carry their text on the same line.
 */
const BULLET_MARKER_ONLY = /^[•*▪◦·✓✔➤►»]\s*$/;
/*
 * Trailing marker: pdf-parse also glues the NEXT bullet's glyph onto
 * the end of the previous bullet's last line ("...standards.\t•").
 * Require a tab, 2+ spaces, or sentence punctuation before the glyph
 * so ordinary text ending in " *" or similar is not misread.
 */
const TRAILING_MARKER_TAB = /(?:\t|\s{2,})[•*▪◦·✓✔➤►»]\s*$/;
const TRAILING_MARKER_PUNCT = /([.!?])\s[•*▪◦·✓✔➤►»]\s*$/;
const MAX_BULLETS = 60;

const wordCount = (text) => text.split(/\s+/).filter(Boolean).length;

/*
 * A line that is probably a title/label/date/tech-list rather than an
 * accomplishment sentence. Used only for glyph-less section lines,
 * where false positives are the risk.
 */
const looksLikeNonBullet = (line) => {
  /* Lowercase start = wrapped-line fragment, not a new accomplishment. */
  if (/^[a-z]/.test(line)) return true;
  if (line.endsWith(":")) return true; // "Tech Stack:" label
  if (/\b(?:19|20)\d{2}\b/.test(line)) return true; // role/date line
  if (line.includes("|")) return true; // "Project | React, Node" title
  const words = line.split(/\s+/).filter(Boolean);
  if (words.length < 6 || words.length > 45) return true;
  /* Tech lists are comma-dense: "React, Node.js, MongoDB, Express". */
  const commas = (line.match(/,/g) || []).length;
  if (commas >= words.length / 3) return true;
  /* Short title-case lines are headings/titles, not sentences. */
  const titleWords = words.filter((w) => /^[A-Z]/.test(w)).length;
  if (words.length <= 8 && titleWords >= Math.ceil(words.length / 2)) {
    return true;
  }
  const letters = line.replace(/[^A-Za-z]/g, "");
  if (letters.length >= 3 && letters === letters.toUpperCase()) return true;
  return false;
};

/*
 * Could this line be the wrapped continuation of the previous bullet?
 * PDF extraction breaks long bullets mid-sentence: the bullet's last
 * line ends without terminal punctuation and the next line carries on
 * ("...with role, experience and difficulty" / "configuration and
 * AI-scored answer evaluations."). Continuations may start lowercase
 * or with a tech name ("JWT/OAuth authentication..."), so the filter
 * is lighter than looksLikeNonBullet — it only blocks lines that are
 * clearly something else: headings, titles with "|", date lines, and
 * short title-case lines (company names).
 */
const looksLikeContinuation = (line) => {
  if (line.includes("|")) return false;
  if (/\b(?:19|20)\d{2}\b/.test(line)) return false;
  const words = line.split(/\s+/).filter(Boolean);
  const letters = line.replace(/[^A-Za-z]/g, "");
  if (
    letters.length >= 3 &&
    letters === letters.toUpperCase() &&
    words.length <= 5
  ) {
    return false; // section heading
  }
  const titleWords = words.filter((w) => /^[A-Z]/.test(w)).length;
  if (words.length <= 4 && titleWords >= Math.ceil(words.length / 2)) {
    return false; // company / title line
  }
  return true;
};

/* A bullet is "open" while its text has not reached a sentence end. */
const isOpenEnded = (text) => !/[.!?:]["')\]]?$/.test(text.trim());

/*
 * Section heading ("PROFESSIONAL EXPERIENCE", "PROJECTS"): short and
 * all-caps. A marker-only line followed by a heading had no bullet
 * text (the glyph belonged to a list extraction dropped), so the
 * pending bullet is discarded rather than swallowing the heading.
 */
const isSectionHeading = (line) => {
  const words = line.split(/\s+/).filter(Boolean);
  const letters = line.replace(/[^A-Za-z]/g, "");
  return (
    words.length <= 5 &&
    letters.length >= 3 &&
    letters === letters.toUpperCase()
  );
};

/*
 * Collect bullet texts (original case, glyph stripped), de-duplicated.
 * `sections` is analyzer.js's detectSections() output when available;
 * standalone callers omit it and get glyph bullets only.
 *
 * When sections are known, glyph bullets are restricted to the
 * experience/projects sections: bullets elsewhere (certifications,
 * additional information) are credentials, not accomplishments, and
 * scoring "Certified participant, ..." as a weak bullet is noise.
 * If that restriction would empty the list, all glyph bullets are
 * kept — some feedback beats none.
 */
const extractBullets = (lines, sections) => {
  const collected = []; // { text } in document order
  let openBullet = null; // last bullet still awaiting continuation
  /*
   * True while openBullet came from a marker-only (or trailing)
   * glyph and has no text yet: the next content line IS the bullet
   * text, even if it would fail the continuation filter (it may
   * start with a year or a short title-case phrase).
   */
  let awaitingText = false;

  const push = (text) => {
    const bullet = { text: text.replace(/\s+/g, " ").trim() };
    collected.push(bullet);
    openBullet = isOpenEnded(bullet.text) ? bullet : null;
    awaitingText = false;
    return bullet;
  };

  /* Marker seen, text still to come on the following lines. */
  const startPending = () => {
    const bullet = { text: "" };
    collected.push(bullet);
    openBullet = bullet;
    awaitingText = true;
  };

  const closeBullet = () => {
    openBullet = null;
    awaitingText = false;
  };

  for (const line of lines) {
    /* Blank line ends the current bullet block. */
    if (!line) {
      closeBullet();
      continue;
    }
    if (BULLET_MARKER_ONLY.test(line)) {
      startPending();
      continue;
    }
    /*
     * Trailing marker: strip the next bullet's glyph off this line's
     * end; it opens a pending bullet once this line is consumed.
     */
    let text = line;
    let trailingMarker = false;
    if (TRAILING_MARKER_TAB.test(text)) {
      text = text.replace(TRAILING_MARKER_TAB, "").trim();
      trailingMarker = true;
    } else if (TRAILING_MARKER_PUNCT.test(text)) {
      text = text.replace(TRAILING_MARKER_PUNCT, "$1").trim();
      trailingMarker = true;
    }

    if (BULLET_GLYPH.test(text)) {
      push(text.replace(BULLET_GLYPH, ""));
      if (trailingMarker) startPending();
      continue;
    }
    /*
     * Inline bullets: PDF extraction sometimes joins a whole list into
     * one line separated by " • ". Split when every segment is long
     * enough to be a real bullet.
     */
    if (text.includes(" • ")) {
      const segments = text.split(/\s•\s/).map((s) => s.trim());
      if (segments.length >= 2 && segments.every((s) => wordCount(s) >= 4)) {
        segments.forEach(push);
        if (trailingMarker) startPending();
        continue;
      }
    }
    /* First text line after a marker-only glyph. */
    if (awaitingText && openBullet) {
      if (isSectionHeading(text)) {
        /* Glyph with no bullet behind it — discard the pending shell. */
        collected.pop();
        closeBullet();
      } else {
        openBullet.text = text.replace(/\s+/g, " ").trim();
        awaitingText = false;
        if (!isOpenEnded(openBullet.text)) openBullet = null;
      }
      if (trailingMarker) startPending();
      continue;
    }
    /* Wrapped continuation of the previous bullet. */
    if (openBullet && looksLikeContinuation(text)) {
      openBullet.text = `${openBullet.text} ${text.replace(/\s+/g, " ").trim()}`;
      if (!isOpenEnded(openBullet.text)) openBullet = null;
      if (trailingMarker) startPending();
      continue;
    }
    closeBullet();
    if (trailingMarker) startPending();
  }

  /*
   * Drop empty pending shells (a trailing marker with no text behind
   * it) before scoping: "" is a substring of every haystack, so a
   * shell would otherwise count as the only in-scope bullet and wipe
   * the real list.
   */
  let bullets = collected
    .map((b) => b.text)
    .filter((text) => wordCount(text) >= 3);

  if (sections?.experience?.present || sections?.projects?.present) {
    const haystack = normalizeText(
      `${sections.experience?.text || ""}\n${sections.projects?.text || ""}`
    );
    const inScope = bullets.filter((text) =>
      haystack.includes(normalizeText(text).slice(0, 60))
    );
    if (inScope.length > 0) bullets = inScope;

    /* Glyph-less accomplishment lines inside the two sections. */
    const collectedNormalized = bullets.map((b) => normalizeText(b));
    for (const key of ["experience", "projects"]) {
      const section = sections[key];
      if (!section?.present) continue;
      /* First line is the heading (may carry content after a colon). */
      for (const line of splitLines(section.text).slice(1)) {
        if (BULLET_GLYPH.test(line)) continue; // already collected
        /* Marker-only / trailing-marker lines were collected above. */
        if (BULLET_MARKER_ONLY.test(line)) continue;
        if (
          TRAILING_MARKER_TAB.test(line) ||
          TRAILING_MARKER_PUNCT.test(line)
        ) {
          continue;
        }
        if (looksLikeNonBullet(line)) continue;
        /*
         * Skip lines already absorbed as a merged continuation of a
         * glyph bullet ("OpenCV hand tracking..." closing the
         * AirSketch bullet) — they are part of that bullet, not
         * accomplishments of their own.
         */
        const normalizedLine = normalizeText(line);
        if (
          collectedNormalized.some((b) => b.includes(normalizedLine))
        ) {
          continue;
        }
        bullets.push(line.replace(/\s+/g, " ").trim());
      }
    }
  }

  const seen = new Set();
  return bullets
    .filter((text) => wordCount(text) >= 3)
    .filter((text) => {
      const key = text.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, MAX_BULLETS);
};

/* ------------------------------------------------------------------ */
/* Bullet scoring                                                      */
/* ------------------------------------------------------------------ */

const clampScore = (value) => Math.max(0, Math.min(100, Math.round(value)));

/*
 * Score one bullet and explain it. Issues are ordered by point impact
 * so the UI can show the most valuable fix first; `fix` is a one-line
 * rewrite instruction built from the top issue.
 */
const scoreBullet = (text) => {
  const normalized = normalizeText(text);
  const tokens = tokenize(normalized);
  const stemmedTokens = stemTokens(tokens);
  const words = wordCount(text);
  const issues = [];
  let score = 0;

  /* --- action-verb start (30 strong / 20 neutral / 0 none) --- */
  const firstWord = (tokens[0] || "").replace(/[^a-z]/g, "");
  const startsStrong = STRONG_VERB_FORMS.has(firstWord);
  const startsAction =
    startsStrong || ACTION_VERB_STEMS.has(stem(firstWord));
  if (startsStrong) score += 30;
  else if (startsAction) {
    score += 20;
    issues.push(
      "Starts with a neutral verb — a stronger ownership verb (built, led, shipped) earns more"
    );
  } else {
    issues.push(
      "Doesn't start with an action verb — lead with what you did (built, designed, automated)"
    );
  }

  /* --- named technology (25) --- */
  const skills = skillsInLine(normalized);
  if (skills.length > 0) score += 25;
  else {
    issues.push(
      "No named technology — mention the stack or tools you used"
    );
  }

  /* --- quantified metric (25) --- */
  if (lineHasMetric(normalized)) score += 25;
  else {
    issues.push(
      "No quantified result — add a number (%, users, time saved, scale)"
    );
  }

  /* --- length sanity (20 ideal 12-30 words) --- */
  if (words >= 12 && words <= 30) score += 20;
  else if ((words >= 8 && words < 12) || (words > 30 && words <= 40)) {
    score += 12;
    issues.push(
      words < 12
        ? "A bit short — expand with what you did and the outcome"
        : "A bit long — trim toward one scannable line (12-30 words)"
    );
  } else {
    score += 5;
    issues.push(
      words < 8
        ? "Too short to prove anything — expand with action, tech and result"
        : "Too long to scan — split or trim to one line (12-30 words)"
    );
  }

  /* --- penalties --- */
  const weakMatch = findPhrase(tokens, stemmedTokens, WEAK_PHRASE_STEMS);
  if (weakMatch) {
    score -= 15;
    issues.push(
      `Weak phrase "${weakMatch.phrase}" — describe the accomplishment, not the duty`
    );
  }
  if (PASSIVE_PATTERN.test(normalized)) {
    score -= 10;
    issues.push("Passive voice — say who did it, starting with the verb");
  }
  if (/\bI\b/.test(text) || /\b(?:my|me|mine)\b/.test(normalized)) {
    score -= 10;
    issues.push("First-person pronoun — resumes read stronger without I/my");
  }
  /*
   * Buzzword, with a proper-noun guard: "Dynamic Island" is a feature
   * name, not the buzzword "dynamic". If the matched word is
   * Capitalized mid-bullet in the original text, it is a name — skip.
   * Original-case tokens are aligned with normalized tokens by index
   * (same token regex); if alignment fails, penalise as before.
   */
  const buzzMatch = findPhrase(tokens, stemmedTokens, BUZZWORD_STEMS);
  if (buzzMatch) {
    const origTokens = (text.match(/[A-Za-z0-9][A-Za-z0-9.+#-]*/g) || [])
      .map((t) => t.replace(/[.+-]+$/, ""))
      .filter(Boolean);
    const origWord =
      origTokens.length === tokens.length
        ? origTokens[buzzMatch.index]
        : null;
    const isProperNoun =
      buzzMatch.index > 0 &&
      origWord !== null &&
      /^[A-Z]/.test(origWord);
    if (!isProperNoun) {
      score -= 5;
      issues.push(
        `Buzzword "${buzzMatch.phrase}" — show evidence instead of adjectives`
      );
    }
  }

  score = clampScore(score);

  /*
   * One-line fix, keyed to the highest-impact issue. The template
   * bullet is the formula itself: verb + tech + number.
   */
  let fix;
  if (!startsAction || weakMatch) {
    fix =
      "Rewrite as: strong verb + what you built + tech + number — e.g. \"Built X with React, cutting load time 40%.\"";
  } else if (!lineHasMetric(normalized)) {
    fix =
      "Add the outcome as a number — users, %, time saved, or scale handled.";
  } else if (skills.length === 0) {
    fix = "Name the technology you used so ATS keyword screens catch it.";
  } else if (words > 30) {
    fix = "Trim to the verb, the tech and the number; cut the rest.";
  } else if (words < 12) {
    fix = "Expand: what you did, with what tech, and what changed.";
  } else {
    fix = "Tighten the wording and lead with the strongest verb.";
  }

  return { text, score, issues, fix };
};

const trimBulletText = (text) =>
  text.length > 160 ? `${text.slice(0, 157).trimEnd()}...` : text;

/**
 * Analyze a resume's bullet points.
 *
 * @param {string} resumeText - extracted resume text
 * @param {object} [sections] - analyzer.js detectSections() output;
 *        enables bullet-like line detection inside experience/projects
 * @returns {{ totalBullets: number, averageScore: number|null,
 *             weakest: [{text, score, issues, fix}], note: string|null }}
 *          weakest holds up to 3 bullets scoring under 70, weakest
 *          first; when every bullet is strong it is empty and `note`
 *          says so. averageScore is null when no bullets were found.
 */
export const analyzeBullets = (resumeText, sections = null) => {
  /*
   * Split preserving blank lines (unlike splitLines): a blank line
   * ends a bullet block, which matters for marker-only extraction
   * where the bullet text follows its glyph on later lines.
   */
  const lines = String(resumeText ?? "")
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.trim());
  const bulletTexts = extractBullets(lines, sections);

  if (bulletTexts.length === 0) {
    return {
      totalBullets: 0,
      averageScore: null,
      weakest: [],
      note: "No bullet points detected — accomplishments written as bullets are far easier for recruiters and ATS parsers to scan.",
    };
  }

  const scored = bulletTexts.map(scoreBullet);
  const averageScore = clampScore(
    scored.reduce((sum, b) => sum + b.score, 0) / scored.length
  );

  const weakest = scored
    .filter((b) => b.score < 70)
    .sort((a, b) => a.score - b.score || a.text.localeCompare(b.text))
    .slice(0, 3)
    .map((b) => ({ ...b, text: trimBulletText(b.text) }));

  return {
    totalBullets: scored.length,
    averageScore,
    weakest,
    note:
      weakest.length === 0
        ? "Every bullet clears the bar — strong verbs, named tech and quantified results throughout."
        : null,
  };
};
