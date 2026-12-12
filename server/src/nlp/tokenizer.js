/*
 * tokenizer.js
 * ------------
 * Low-level text processing for the InterviewAce own-NLP resume analyzer.
 * Pure functions, zero dependencies: normalization, tokenization,
 * sentence/line splitting, syllable counting and Flesch readability.
 *
 * Resume text comes from PDF/DOCX extraction, which is messy: smart quotes,
 * en-dashes, bullet glyphs, broken line wraps. Everything downstream works
 * on the normalized form produced here.
 */

/*
 * Normalize raw extracted text:
 *  - unify smart quotes / dashes / non-breaking spaces to ASCII
 *  - lowercase (matching is case-insensitive; canonical names restore case)
 *  - collapse runs of spaces/tabs but KEEP newlines — line structure is
 *    what section detection and bullet counting rely on.
 */
export const normalizeText = (text) =>
  String(text ?? "")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u00A0/g, " ")
    .replace(/\r\n?/g, "\n")
    .toLowerCase()
    .replace(/[ \t]+/g, " ");

/*
 * Word tokens: sequences starting with a letter/digit that may contain
 * internal dots, plus signs, hashes and hyphens, so "node.js", "c++",
 * "full-stack" survive as single tokens. Trailing punctuation is trimmed.
 */
export const tokenize = (normalizedText) => {
  const matches = normalizedText.match(/[a-z0-9][a-z0-9.+#-]*/g) || [];
  return matches
    .map((token) => token.replace(/[.+-]+$/, ""))
    .filter((token) => token.length > 0);
};

/* Non-empty trimmed lines of the ORIGINAL text (case preserved). */
export const splitLines = (text) =>
  String(text ?? "")
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

/*
 * Sentence splitting for resumes: bullets often have no terminal period,
 * so a newline is also a sentence boundary. Fragments under 3 words
 * (headings, dates, "React | Node") are dropped — they are not sentences
 * and would distort readability.
 */
export const splitSentences = (normalizedText) =>
  normalizedText
    .split(/[.!?\n]+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.split(/\s+/).filter(Boolean).length >= 3);

/*
 * Syllable estimate via vowel groups, with the standard adjustments:
 * silent trailing "e" doesn't add a syllable, "-le" after a consonant does.
 * Good enough for a readability band; nobody needs phonetic perfection here.
 */
export const countSyllables = (word) => {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (w.length <= 3) return 1;

  let count = (w.match(/[aeiouy]+/g) || []).length;

  if (w.endsWith("e") && !w.endsWith("le")) count -= 1;
  if (w.endsWith("ed") && !/[td]ed$/.test(w)) count -= 1;

  return Math.max(1, count);
};

/*
 * Flesch Reading Ease:
 *   206.835 - 1.015 * (words / sentences) - 84.6 * (syllables / words)
 * Higher = easier to read. ~60-70 is plain English; resumes with dense
 * technical vocabulary typically land at 40-65, which is fine — the
 * analyzer only penalizes extremes (wall-of-text or fragment soup).
 * Returns the raw score; callers clamp it into 0-100.
 */
export const fleschReadingEase = (normalizedText) => {
  const words = tokenize(normalizedText).filter((w) => /[a-z]/.test(w));
  const sentences = splitSentences(normalizedText);

  if (words.length === 0 || sentences.length === 0) return 0;

  const syllables = words.reduce((sum, w) => sum + countSyllables(w), 0);

  return (
    206.835 -
    1.015 * (words.length / sentences.length) -
    84.6 * (syllables / words.length)
  );
};
