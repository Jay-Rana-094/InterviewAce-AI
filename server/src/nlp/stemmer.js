/*
 * stemmer.js
 * ----------
 * A from-scratch implementation of the Porter stemming algorithm
 * (M. F. Porter, "An algorithm for suffix stripping", Program, 1980) —
 * the classic rule-based stemmer used across information retrieval.
 *
 * Stemming reduces inflected word forms to a common stem so matching
 * works on meaning rather than exact spelling:
 *   developed / developing / developer / development -> develop
 *   APIs / API                                       -> api
 *   databases / database                             -> databas
 *   tested / testing / tests                         -> test
 *   worked / working / works                         -> work
 *
 * The analyzer stems general English (action verbs, sentiment lexicons,
 * weak phrases, term frequencies) but NEVER stems dictionary skill
 * names — "Node.js", "C++" and "C#" are proper nouns matched exactly
 * by the alias matcher in analyzer.js. As a safety net, stem() returns
 * any token containing digits, dots, '+' or '#' unchanged, so even if a
 * tech token slips into a stemmed stream it cannot be mangled.
 *
 * Porter in one paragraph: a word is viewed as [C](VC)^m[V] where C is
 * a consonant sequence, V a vowel sequence, and m (the "measure") counts
 * VC alternations. Suffix rules fire only when the remaining stem has a
 * large enough measure, which stops short words being stripped to
 * nothing ("led" stays "led" — its stem "l" has no vowel). 'y' counts
 * as a consonant at the start of a word or after a vowel, else a vowel.
 */

/* Is letter i of word a consonant? (y depends on its neighbour.) */
const isConsonant = (word, i) => {
  const ch = word[i];
  if ("aeiou".includes(ch)) return false;
  if (ch === "y") return i === 0 || !isConsonant(word, i - 1);
  return true;
};

/* The Porter measure m: number of VC sequences in [C](VC)^m[V]. */
const measure = (word) => {
  let m = 0;
  let i = 0;
  const n = word.length;

  while (i < n && isConsonant(word, i)) i += 1; // skip initial [C]
  while (i < n) {
    while (i < n && !isConsonant(word, i)) i += 1; // skip V
    if (i >= n) break;
    while (i < n && isConsonant(word, i)) i += 1; // skip C
    m += 1;
  }
  return m;
};

/* *v* — the stem contains a vowel. */
const hasVowel = (word) => {
  for (let i = 0; i < word.length; i += 1) {
    if (!isConsonant(word, i)) return true;
  }
  return false;
};

/* *d — the word ends with a double consonant. */
const endsDoubleConsonant = (word) => {
  const n = word.length;
  return (
    n >= 2 && word[n - 1] === word[n - 2] && isConsonant(word, n - 1)
  );
};

/*
 * *o — the word ends consonant-vowel-consonant, where the final
 * consonant is not w, x or y ("hop", "fil" — but not "snow", "box").
 */
const endsCvc = (word) => {
  const n = word.length;
  if (n < 3) return false;
  return (
    isConsonant(word, n - 3) &&
    !isConsonant(word, n - 2) &&
    isConsonant(word, n - 1) &&
    !"wxy".includes(word[n - 1])
  );
};

/*
 * Apply the first matching rule from a step's rule table.
 * Rules are [suffix, replacement] pairs ordered longest-suffix-first;
 * a rule fires only if measure(stem) > minMeasure. Returns the word,
 * rewritten or not. Porter steps apply at most one rule each.
 */
const applyStep = (word, rules, minMeasure) => {
  for (const [suffix, replacement] of rules) {
    if (word.endsWith(suffix)) {
      const stemPart = word.slice(0, word.length - suffix.length);
      if (measure(stemPart) > minMeasure) return stemPart + replacement;
      return word; // longest match found but measure too small: stop
    }
  }
  return word;
};

/* Step 2 rules (m > 0): derivational suffixes -> simpler forms. */
const STEP2_RULES = [
  ["ational", "ate"],
  ["ization", "ize"],
  ["iveness", "ive"],
  ["fulness", "ful"],
  ["ousness", "ous"],
  ["tional", "tion"],
  ["biliti", "ble"],
  ["entli", "ent"],
  ["ousli", "ous"],
  ["alism", "al"],
  ["aliti", "al"],
  ["iviti", "ive"],
  ["ation", "ate"],
  ["enci", "ence"],
  ["anci", "ance"],
  ["izer", "ize"],
  ["abli", "able"],
  ["alli", "al"],
  ["ator", "ate"],
  ["eli", "e"],
  ["logi", "log"],
];

/* Step 3 rules (m > 0): more derivational suffixes. */
const STEP3_RULES = [
  ["icate", "ic"],
  ["ative", ""],
  ["alize", "al"],
  ["iciti", "ic"],
  ["ical", "ic"],
  ["ness", ""],
  ["ful", ""],
];

/* Step 4 rules (m > 1): strip remaining derivational suffixes. */
const STEP4_RULES = [
  ["ement", ""],
  ["ance", ""],
  ["ence", ""],
  ["able", ""],
  ["ible", ""],
  ["ment", ""],
  ["ant", ""],
  ["ent", ""],
  ["ism", ""],
  ["ate", ""],
  ["iti", ""],
  ["ous", ""],
  ["ive", ""],
  ["ize", ""],
  ["ion", ""], // special: only after s or t, handled below
  ["al", ""],
  ["er", ""],
  ["ic", ""],
];

/* Stem one lowercase alphabetic word with the Porter algorithm. */
const porterStem = (word) => {
  if (word.length <= 2) return word;
  let w = word;

  /* ---- Step 1a: plurals ---- */
  if (w.endsWith("sses")) w = w.slice(0, -2); // caresses -> caress
  else if (w.endsWith("ies")) w = w.slice(0, -2); // ponies -> poni
  else if (w.endsWith("ss")) {
    /* caress -> caress */
  } else if (w.endsWith("s")) w = w.slice(0, -1); // cats -> cat, apis -> api

  /* ---- Step 1b: -eed, -ed, -ing ---- */
  if (w.endsWith("eed")) {
    if (measure(w.slice(0, -3)) > 0) w = w.slice(0, -1); // agreed -> agree
  } else {
    let stripped = false;
    if (w.endsWith("ed") && hasVowel(w.slice(0, -2))) {
      w = w.slice(0, -2);
      stripped = true;
    } else if (w.endsWith("ing") && hasVowel(w.slice(0, -3))) {
      w = w.slice(0, -3);
      stripped = true;
    }
    if (stripped) {
      if (/(?:at|bl|iz)$/.test(w)) {
        w += "e"; // conflated -> conflate, sized -> size
      } else if (
        endsDoubleConsonant(w) &&
        !"lsz".includes(w[w.length - 1])
      ) {
        w = w.slice(0, -1); // hopping -> hop, falling -> fall (l kept)
      } else if (measure(w) === 1 && endsCvc(w)) {
        w += "e"; // filing -> file, creating -> create
      }
    }
  }

  /* ---- Step 1c: terminal y -> i when the stem has a vowel ---- */
  if (w.endsWith("y") && hasVowel(w.slice(0, -1))) {
    w = w.slice(0, -1) + "i"; // happy -> happi, sky -> sky (no vowel)
  }

  /* ---- Steps 2-4: derivational suffixes ---- */
  w = applyStep(w, STEP2_RULES, 0);
  w = applyStep(w, STEP3_RULES, 0);

  /*
   * Step 4 needs one special case: -ion is only stripped when the stem
   * ends in s or t ("adoption" -> "adopt", but "opinion" keeps its ion).
   * Handle it before the generic table so the table's ion rule never
   * fires on its own.
   */
  if (w.endsWith("ion")) {
    const stemPart = w.slice(0, -3);
    if (/[st]$/.test(stemPart) && measure(stemPart) > 1) w = stemPart;
  } else {
    w = applyStep(w, STEP4_RULES, 1);
  }

  /* ---- Step 5a: terminal -e ---- */
  if (w.endsWith("e")) {
    const stemPart = w.slice(0, -1);
    const m = measure(stemPart);
    if (m > 1 || (m === 1 && !endsCvc(stemPart))) w = stemPart;
    // probate -> probat, cease -> ceas, rate -> rate (*o protects it)
  }

  /* ---- Step 5b: terminal double -l ---- */
  if (measure(w) > 1 && endsDoubleConsonant(w) && w.endsWith("l")) {
    w = w.slice(0, -1); // controll -> control, roll -> roll
  }

  return w;
};

/**
 * Stem a token. Hyphenated tokens stem part by part
 * ("detail-oriented" -> "detail-orient"). Tokens containing digits,
 * dots, '+' or '#' are returned unchanged — they are tech proper nouns
 * ("node.js", "c++", "c#", "oauth2"), not English morphology.
 */
export const stem = (token) => {
  const t = String(token ?? "").toLowerCase();
  if (!/^[a-z-]+$/.test(t)) return t;
  return t
    .split("-")
    .map((part) => (part.length > 0 ? porterStem(part) : part))
    .join("-");
};

/* Stem every token in a token array. */
export const stemTokens = (tokens) => tokens.map(stem);
