/*
 * InterviewAce own-NLP module.
 *
 *   import { analyzeResumeLocal } from "../nlp/index.js";
 *
 * analyzeResumeLocal(resumeText, jobDescription?) runs the full local
 * pipeline (see analyzer.js) and returns the Dashboard analysis shape.
 * The dictionary and tokenizer are exported too, so future features
 * (resume-vs-JD tools, skill-gap reports) can reuse the same vocabulary
 * instead of growing a second one.
 */
export { analyzeResumeLocal } from "./analyzer.js";
export {
  SKILL_CATEGORIES,
  CORE_EXPECTED_KEYWORDS,
} from "./skillsDictionary.js";
export {
  normalizeText,
  tokenize,
  splitSentences,
  fleschReadingEase,
} from "./tokenizer.js";
export { stem, stemTokens } from "./stemmer.js";
export { parseTimeline } from "./timeline.js";
export { classifyResume } from "./classifier.js";
export { analyzeBullets } from "./bullets.js";
export { ROLE_PROFILES, scoreRoleFit } from "./roles.js";
export {
  embedText,
  semanticSimilarity,
  calibrateSemanticScore,
} from "./semantic.js";
