/*
 * spellcheck.js
 * -------------
 * Conservative, tech-aware spell-checking for the InterviewAce own-NLP
 * analyzer. Typos genuinely hurt real ATS scores and recruiter trust,
 * but a spell-checker that flags "MongoDB", "Vadodara" or a candidate's
 * own name is worse than none — so this module is built around one
 * principle: FALSE POSITIVES ARE WORSE THAN MISSES. A token is flagged
 * only when every one of these holds:
 *
 *   1. It is all-lowercase (length >= 3), or Capitalized at a sentence
 *      start (length >= 5, lowercase form unknown). MixedCase tokens
 *      (MongoDB, JavaScript, TypeScript), ALL-CAPS tokens (AWS, CGPA,
 *      headings) and mid-sentence Capitalized tokens (names, places,
 *      companies) are never flagged.
 *   2. It contains no digits and is not part of an email or URL
 *      (emails/URLs are stripped before tokenizing).
 *   3. It is not a known form in the bundled wordlist (wordlist.js,
 *      expanded with regular morphological variants) or the whitelist
 *      (dictionary skill names/aliases + tech terms + Indian
 *      names/places).
 *   4. A plausible correction exists within Damerau-Levenshtein
 *      distance 2. No near neighbour = probably a name or jargon we
 *      simply don't know, so we stay silent.
 *
 * Damerau-Levenshtein is Levenshtein edit distance (insert / delete /
 * substitute, each cost 1) plus adjacent transposition at cost 1,
 * because transposition is the most common human typo: "teh" -> "the"
 * and "recieve" -> "receive" are distance 1 here, distance 2 under
 * plain Levenshtein, and would otherwise suggest "relieve" for
 * "recieve". Implemented from scratch below (optimal string alignment
 * variant, O(|a| x |b|) dynamic programming).
 *
 * Morphological acceptance: the wordlist holds base forms, so at load
 * we expand each entry with regular variants (+s/+es, +ed, +ing, +ly,
 * +er/+est, +ness, +ment, +ity, e-dropping and consonant-doubling
 * approximations). A token is accepted if it is a known form, which is
 * why "developments", "quickly" and "stronger" pass from the base
 * entries "develop", "quick" and "strong". Over-accepting is safe: it
 * can only miss a typo, never invent one.
 *
 * Two deliberate exceptions to pure acceptance:
 *   - Stem-based acceptance was tried and rejected: Porter stemming
 *     conflates misspellings with correct forms ("experiance" and
 *     "experience" share the stem "experi"), so it silently passes
 *     exactly the typos we most want to catch.
 *   - Variant generation accidentally produces a few famous typos
 *     ("occured" from occur+ed, "managment" from manage-ment). An
 *     explicit common-misspellings map below flags those directly,
 *     the same way production spell-checkers carry an error dictionary.
 */

import { COMMON_WORDS, EXTRA_WHITELIST } from "./wordlist.js";

/*
 * Explicit common misspellings -> correction. Checked before
 * acceptance, because variant generation accidentally accepts a few
 * of these ("occured", "managment") and because they are the typos
 * most likely to appear on real resumes.
 */
const COMMON_MISSPELLINGS = {
  teh: "the", recieve: "receive", experiance: "experience",
  seperate: "separate", occured: "occurred", occuring: "occurring",
  managment: "management", enviroment: "environment",
  goverment: "government", acheive: "achieve", adress: "address",
  alot: "a lot", basicly: "basically", begining: "beginning",
  beleive: "believe", comming: "coming", definately: "definitely",
  existance: "existence", finaly: "finally", freind: "friend",
  grammer: "grammar", happend: "happened", independant: "independent",
  knowlege: "knowledge", langage: "language", libary: "library",
  maintanance: "maintenance", neccessary: "necessary",
  noticable: "noticeable", posession: "possession",
  preferance: "preference", publically: "publicly", realy: "really",
  refering: "referring", rember: "remember", requirment: "requirement",
  rythm: "rhythm", succesful: "successful", tendancy: "tendency",
  tommorow: "tomorrow", tommorrow: "tomorrow", truely: "truly",
  untill: "until", usefull: "useful", wierd: "weird",
  writen: "written", writting: "writing", accomodate: "accommodate",
  apparantly: "apparently", arguement: "argument",
  collegue: "colleague", commited: "committed", embarass: "embarrass",
  equiptment: "equipment", excellant: "excellent", guage: "gauge",
  harrass: "harass", immediatly: "immediately", occassion: "occasion",
  prefered: "preferred", pronounciation: "pronunciation",
  reccomend: "recommend", refered: "referred", relevent: "relevant",
  repitition: "repetition", resistence: "resistance", sieze: "seize",
  similiar: "similar", speach: "speech", sucess: "success",
  suprise: "surprise", threshhold: "threshold", vehical: "vehicle",
  calender: "calendar", databse: "database", aplication: "application",
  technlogy: "technology", devlopment: "development",
  acheived: "achieved", agian: "again", becasue: "because",
  becuase: "because", begginer: "beginner", benifit: "benefit",
  benifits: "benefits", buisness: "business", bussiness: "business",
  carreer: "career", catagory: "category", certficate: "certificate",
  challange: "challenge", cheif: "chief", comapny: "company",
  comunication: "communication", comunications: "communications",
  consistant: "consistent", contibute: "contribute",
  contibuted: "contributed", contibution: "contribution",
  curiculum: "curriculum", custmer: "customer", custmers: "customers",
  decison: "decision", decisons: "decisions", definetly: "definitely",
};

/* ------------------------------------------------------------------ */
/* Edit distance                                                       */
/* ------------------------------------------------------------------ */

/**
 * Damerau-Levenshtein distance (optimal string alignment): minimum
 * insertions, deletions, substitutions and adjacent transpositions
 * turning a into b. Classic DP over a (|a|+1) x (|b|+1) grid.
 */
export const damerauLevenshtein = (a, b) => {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const d = Array.from({ length: rows }, () => new Array(cols).fill(0));

  for (let i = 0; i < rows; i += 1) d[i][0] = i;
  for (let j = 0; j < cols; j += 1) d[0][j] = j;

  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(
        d[i - 1][j] + 1, // deletion
        d[i][j - 1] + 1, // insertion
        d[i - 1][j - 1] + cost // substitution / match
      );
      /* Adjacent transposition: "teh" -> "the" in one edit. */
      if (
        i > 1 && j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }

  return d[a.length][b.length];
};

/* ------------------------------------------------------------------ */
/* Vocabulary index                                                    */
/* ------------------------------------------------------------------ */

/*
 * Regular morphological variants of a base word. Approximations are
 * fine — this only widens acceptance. Covers the productive English
 * suffixes so the base-form wordlist recognises inflected text.
 */
const variantsOf = (word) => {
  const variants = new Set([word]);
  const endsE = word.endsWith("e");
  const endsY = /[^aeiou]y$/.test(word);
  const stemY = endsY ? word.slice(0, -1) + "i" : word;
  const noE = endsE ? word.slice(0, -1) : word;
  /* Consonant doubling: stop -> stopped/stopping, run -> running. */
  const doubled = /[^aeiou][aeiou][^aeiouwxy]$/.test(word)
    ? word + word[word.length - 1]
    : word;

  for (const suffix of ["s", "es", "d", "ed", "ing", "ly", "er", "est",
                        "ers", "ors", "ness", "ment", "ments", "ity",
                        "ities", "ation", "ations", "tion", "tions",
                        "sion", "sions", "able", "ible", "ability",
                        "abilities", "ibility", "ibilities", "ful",
                        "less", "ous", "ive", "al", "ally", "ist",
                        "ists", "ism", "ize", "ise", "ized", "ised",
                        "izing", "ising", "ance", "ances", "ence",
                        "ences", "ancy", "ency", "dom", "hood",
                        "ship", "ships",
                        /* Calibration audit (2026-12-12): productive
                         * suffixes the first list missed —
                         * master->mastery (y), generate->generator
                         * (or, via e-dropping), import->important
                         * (ant), concur->concurrent (ent, via
                         * consonant doubling), employ->employee
                         * (ee), algorithm->algorithmic (ic/ical),
                         * mess->message (age), organ->organization
                         * (ization). Over-accepting is safe: it can
                         * only miss a typo, never invent one, and
                         * the misspellings map still flags the
                         * famous ones directly. */
                        "y", "or", "ant", "ants", "ent", "ents",
                        "ee", "ees", "ic", "ical", "ically", "age",
                        "ages", "ization", "isation", "ification"]) {
    variants.add(word + suffix);
    variants.add(noE + suffix);
    variants.add(stemY + suffix);
    variants.add(doubled + suffix);
  }
  if (endsY) variants.add(word.slice(0, -1) + "ies");

  /*
   * Derivational families suffix rules alone miss:
   *   -ate verbs -> -ation nouns (automate -> automation)
   *   -ify verbs -> -ification nouns (verify -> verification)
   *   -ize verbs -> -ization nouns (organize -> organization)
   */
  if (word.endsWith("ate")) variants.add(word.slice(0, -3) + "ation");
  if (word.endsWith("ify")) variants.add(word.slice(0, -3) + "ification");
  if (word.endsWith("ize")) variants.add(word.slice(0, -3) + "ization");
  if (word.endsWith("ise")) variants.add(word.slice(0, -3) + "isation");

  return variants;
};

/*
 * Build the acceptance index once at module load:
 *   acceptedForms — every known surface form (base + variants)
 * plus length buckets of base words for suggestion search (a
 * correction within distance 2 differs in length by at most 2, so we
 * only ever compare against three buckets).
 */
const buildIndex = (extraWhitelist) => {
  const acceptedForms = new Set();
  const byLength = new Map();

  const addWord = (word, suggestible) => {
    for (const variant of variantsOf(word)) {
      acceptedForms.add(variant);
    }
    if (suggestible) {
      if (!byLength.has(word.length)) byLength.set(word.length, []);
      /*
       * Rank = position in the wordlist. The list is ordered roughly
       * most-common-first (function words lead), so rank breaks
       * suggestion ties toward the word a human most likely meant:
       * "teh" -> "the" (rank 0), not "tea".
       */
      byLength.get(word.length).push({ word, rank: rankCounter });
      rankCounter += 1;
    }
  };

  let rankCounter = 0;
  for (const word of COMMON_WORDS) addWord(word, true);
  for (const word of EXTRA_WHITELIST.trim().split(/\s+/)) {
    addWord(word, false);
  }
  for (const word of extraWhitelist) addWord(word, false);

  return { acceptedForms, byLength };
};

let cachedIndex = null;
let cachedWhitelistKey = null;

/*
 * The whitelist (skill names/aliases) is supplied by the caller so this
 * module stays decoupled from the skills dictionary. It is identical on
 * every call in practice, so the index is built once and cached keyed
 * by the whitelist contents.
 */
const getIndex = (extraWhitelist) => {
  const key = extraWhitelist.join("|");
  if (!cachedIndex || key !== cachedWhitelistKey) {
    cachedIndex = buildIndex(extraWhitelist);
    cachedWhitelistKey = key;
  }
  return cachedIndex;
};

const isAccepted = (lowerToken, index) =>
  index.acceptedForms.has(lowerToken);

/*
 * Best correction for an unknown token: smallest Damerau-Levenshtein
 * distance among base words of similar length. Ties prefer a shared
 * first letter (typos rarely change it), then the most common word
 * (wordlist rank). Returns { word, distance, rank } or null when
 * nothing is close — the token is probably a name or jargon, and
 * silence is the conservative choice.
 *
 * maxDistance is 2 for all-lowercase tokens but only 1 for Capitalized
 * sentence-start tokens: a capitalized unknown is more likely a name
 * ("Nexture", "Mysphere") than a typo, while real sentence-start
 * typos ("Experiance") are almost always one edit from the truth.
 */
const suggestCorrection = (lowerToken, index, maxDistance = 2) => {
  let best = null;
  let bestScore = null;

  for (
    let len = Math.max(2, lowerToken.length - maxDistance);
    len <= lowerToken.length + maxDistance;
    len += 1
  ) {
    for (const { word: candidate, rank } of index.byLength.get(len) || []) {
      const distance = damerauLevenshtein(lowerToken, candidate);
      if (distance > maxDistance) continue;

      const score = [
        distance,
        candidate[0] === lowerToken[0] ? 0 : 1,
        rank,
      ];
      if (
        !bestScore ||
        score[0] < bestScore[0] ||
        (score[0] === bestScore[0] &&
          (score[1] < bestScore[1] ||
            (score[1] === bestScore[1] && score[2] < bestScore[2])))
      ) {
        best = { word: candidate, distance, rank };
        bestScore = score;
      }
    }
  }

  return best;
};

/*
 * Confidence gating (calibration fix, 2026-12-12). A flagged token is
 * only HIGH confidence when it is a known misspelling, or one edit
 * from a very common word (wordlist rank < 1000: function words and
 * core verbs/nouns lead the list). Everything else — distance 2, or
 * a rare suggestion like sigma->figma — is LOW confidence: it may be
 * a name, a place or jargon the wordlist simply lacks. Low-confidence
 * flags still appear in spellingIssues for transparency, but they
 * must never cost formatScore points or generate a "fix your
 * spelling" improvement; only high-confidence issues do that.
 */
const VERY_COMMON_RANK = 1000;

const confidenceOf = (suggestion) =>
  suggestion.distance === 1 && suggestion.rank < VERY_COMMON_RANK
    ? "high"
    : "low";

/* ------------------------------------------------------------------ */
/* Token scanning                                                      */
/* ------------------------------------------------------------------ */

/*
 * Strip emails and URLs so their fragments ("jayrana", "github",
 * "linkedin") are never spell-checked. Domain-like strings with a
 * known TLD go too; "node.js" survives because .js is not a TLD here,
 * and its parts are whitelisted skills anyway.
 */
const stripContactArtifacts = (text) =>
  text
    .replace(/\S+@\S+/g, " ")
    .replace(/https?:\/\/\S+/gi, " ")
    .replace(/www\.\S+/gi, " ")
    .replace(/\b[\w-]+\.(?:com|in|io|dev|org|net|co|me|ai|app)\b\S*/gi, " ");

/**
 * Spell-check resume text conservatively.
 *
 * @param {string} text - original resume text (case preserved; case is
 *                        the signal that separates names from typos)
 * @param {string[]} extraWhitelist - lowercase tokens to always accept
 *                        (skill names/aliases tokenized by the caller)
 * @returns {[{word, suggestion, count, confidence}]} up to 10 distinct
 *          flagged words, most frequent first. `word` is the lowercase
 *          form. confidence is "high" for known misspellings and
 *          one-edit-from-very-common typos, "low" otherwise (see
 *          confidenceOf) — callers must only penalise high.
 */
export const checkSpelling = (text, extraWhitelist = []) => {
  const index = getIndex(extraWhitelist);
  const cleaned = stripContactArtifacts(String(text ?? ""));

  const flagged = new Map(); // lowercase word -> {suggestion, count}
  const tokenRegex = /[A-Za-z][A-Za-z'-]*/g;
  let match;

  while ((match = tokenRegex.exec(cleaned)) !== null) {
    const raw = match[0].replace(/['-]+$/, "");
    if (raw.length < 3) continue;

    const isAllLower = raw === raw.toLowerCase();
    const isAllUpper = raw === raw.toUpperCase();
    const isCapitalized =
      /^[A-Z][a-z'-]*$/.test(raw) && !isAllUpper;

    /*
     * Case gate (rule 1): only all-lowercase tokens, and Capitalized
     * tokens at a sentence start, are candidates. Everything else —
     * MixedCase tech names, ALL-CAPS acronyms/headings, mid-sentence
     * Capitalized names and places — is trusted.
     */
    let candidate = null;
    let maxDistance = 2;
    if (isAllLower) {
      candidate = raw;
    } else if (isCapitalized && raw.length >= 5) {
      /*
       * Sentence start = start of text/line, or after . ! ? or a
       * bullet glyph. Hyphen is deliberately excluded: "Intern -
       * Mysphere Infotech" uses it as a separator, and treating the
       * company name as a sentence start flags it.
       */
      const before = cleaned.slice(0, match.index).replace(/[ \t]+$/, "");
      const prevChar = before[before.length - 1];
      if (
        before.length === 0 ||
        ".!?\n•|:".includes(prevChar)
      ) {
        candidate = raw.toLowerCase();
        maxDistance = 1; // capitalized unknown = probably a name
      }
    }
    if (!candidate) continue;

    /* Possessives/contractions: check the stem part only. */
    candidate = candidate.replace(/'(?:s|t|re|ve|ll|d|m)$/, "");
    if (candidate.length < 3) continue;

    /*
     * Hyphenated compounds ("full-stack", "well-known") pass if every
     * part passes; a failing part is checked on its own. Parts under
     * 4 letters are skipped ("sub-second", "pre-built" — prefixes,
     * not typos).
     */
    const parts = candidate.split("-").filter((p) => p.length >= 4);
    const toCheck =
      parts.length > 0
        ? parts
        : candidate.includes("-")
          ? [] // all parts short ("x-ray", "e-mail"): trust it
          : [candidate];
    for (const part of toCheck) {
      /*
       * Known misspellings flag immediately — variant generation
       * accidentally accepts a few of them ("occured", "managment").
       */
      const knownTypo = COMMON_MISSPELLINGS[part];
      if (knownTypo) {
        const existing = flagged.get(part);
        if (existing) existing.count += 1;
        else {
          flagged.set(part, {
            word: part,
            suggestion: knownTypo,
            count: 1,
            confidence: "high",
          });
        }
        continue;
      }

      if (isAccepted(part, index)) continue;

      const existing = flagged.get(part);
      if (existing) {
        existing.count += 1;
        continue;
      }
      const suggestion = suggestCorrection(
        part,
        index,
        /*
         * Distance-2 gating (2026-12-29): two edits from a known
         * word is weak evidence for a SHORT token — valid words
         * the wordlist lacks sit there constantly ("micro" ->
         * "minor", "scroll" -> "scold" flagged live). Short
         * tokens need a one-edit neighbour to flag; distance 2
         * is only trusted on long words (>= 9), where two edits
         * is a small fraction of the word and jargon rarely
         * lands that close to common vocabulary. Known
         * misspellings above flag regardless of distance.
         */
        part.length >= 9 ? maxDistance : 1
      );
      if (suggestion) {
        flagged.set(part, {
          word: part,
          suggestion: suggestion.word,
          count: 1,
          confidence: confidenceOf(suggestion),
        });
      }
      /* No close correction -> unknown name/jargon -> stay silent. */
    }
  }

  return [...flagged.values()]
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word))
    .slice(0, 10);
};
