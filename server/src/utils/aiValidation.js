/*
 * aiValidation.js
 * ---------------
 * Validation/coercion for AI JSON replies on the interview path
 * (Ponytail audit #7), following the pattern bulletRewrites.js /
 * coverLetter.js already use: the model is asked for strict JSON,
 * but a free model's reply is never trusted as-is. Scores are
 * clamped to 0-100, string arrays are filtered/capped, question
 * lists are coerced to plain strings, and anything unusable
 * returns null so the caller can fail gracefully (retry-able
 * error / template fallback) instead of storing nonsense scores
 * or crashing on .map of a non-array.
 *
 * Pure functions, no I/O — unit-tested in server/test/.
 */

/*
 * Parse a model reply that should be JSON. Tolerates markdown
 * fences and prose around the JSON (first {...} or [...] block),
 * returns null when nothing parseable exists.
 */
export const parseJsonReply = (text) => {
  if (typeof text !== "string") return null;
  const cleaned = text
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    /* fall through to block extraction */
  }
  const start = cleaned.search(/[[{]/);
  if (start === -1) return null;
  const opener = cleaned[start];
  const closer = opener === "{" ? "}" : "]";
  const end = cleaned.lastIndexOf(closer);
  if (end <= start) return null;
  try {
    return JSON.parse(cleaned.slice(start, end + 1));
  } catch {
    return null;
  }
};

/* Clamp a model score to an integer 0-100; null if not numeric. */
export const clampScore = (value) => {
  if (
    value === null ||
    value === undefined ||
    typeof value === "boolean" ||
    (typeof value === "string" && value.trim() === "")
  ) {
    return null;
  }
  const num = Number(value);
  if (!Number.isFinite(num)) return null;
  return Math.min(100, Math.max(0, Math.round(num)));
};

/*
 * Coerce to an array of trimmed non-empty strings, capped in
 * count and per-item length. Non-array input becomes [] — a
 * model returning strengths as one string must not crash or
 * store a string where the schema expects [String].
 */
export const stringArray = (value, maxItems = 10, maxLength = 500) =>
  Array.isArray(value)
    ? value
        .filter((item) => typeof item === "string")
        .map((item) => item.trim().slice(0, maxLength))
        .filter(Boolean)
        .slice(0, maxItems)
    : [];

const cleanText = (value, maxLength) =>
  typeof value === "string"
    ? value.trim().slice(0, maxLength)
    : "";

/*
 * Interview evaluation. Requires at least a numeric overallScore
 * (the one number analytics/reports/memory all consume); category
 * scores fall back to overall when missing/garbage rather than
 * poisoning averages with NaN. Returns null when unusable.
 */
export const validateEvaluation = (raw) => {
  const data = typeof raw === "string" ? parseJsonReply(raw) : raw;
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return null;
  }
  const overallScore = clampScore(data.overallScore);
  if (overallScore === null) return null;
  const category = (value) => clampScore(value) ?? overallScore;
  return {
    overallScore,
    communication: category(data.communication),
    technicalKnowledge: category(data.technicalKnowledge),
    problemSolving: category(data.problemSolving),
    confidence: category(data.confidence),
    strengths: stringArray(data.strengths, 5),
    weaknesses: stringArray(data.weaknesses, 5),
    feedback: cleanText(data.feedback, 5000),
  };
};

/*
 * Generated interview questions: array of {question} objects or
 * plain strings -> plain question strings, deduped, capped.
 * Returns [] when nothing usable (caller decides the fallback).
 */
export const validateQuestions = (raw, maxQuestions = 20) => {
  const data = typeof raw === "string" ? parseJsonReply(raw) : raw;
  const list = Array.isArray(data)
    ? data
    : Array.isArray(data?.questions)
      ? data.questions
      : [];
  const seen = new Set();
  const questions = [];
  for (const item of list) {
    const text = cleanText(
      typeof item === "string" ? item : item?.question,
      1000
    );
    if (!text || seen.has(text.toLowerCase())) continue;
    seen.add(text.toLowerCase());
    questions.push(text);
    if (questions.length >= maxQuestions) break;
  }
  return questions;
};

/*
 * Resume interview prep: skills/projects/weakAreas/questions
 * with every field coerced to the shape the client renders.
 * Returns null only when the reply is not an object at all;
 * partial data is kept (empty sections render as absent).
 */
export const validateResumePrep = (raw) => {
  const data = typeof raw === "string" ? parseJsonReply(raw) : raw;
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return null;
  }
  const projects = Array.isArray(data.projects)
    ? data.projects
        .filter((p) => p && typeof p === "object")
        .map((p) => ({
          name: cleanText(p.name, 200),
          description: cleanText(p.description, 500),
          technologies: stringArray(p.technologies, 15, 80),
        }))
        .filter((p) => p.name)
        .slice(0, 6)
    : [];
  const questions = Array.isArray(data.questions)
    ? data.questions
        .filter((q) => q && typeof q === "object")
        .map((q) => ({
          question: cleanText(q.question, 1000),
          category: ["Project", "Technical", "HR"].includes(
            q.category
          )
            ? q.category
            : "Technical",
          basedOn: cleanText(q.basedOn, 200),
          tip: cleanText(q.tip, 500),
        }))
        .filter((q) => q.question)
        .slice(0, 12)
    : [];
  return {
    skills: stringArray(data.skills, 15, 80),
    projects,
    weakAreas: stringArray(data.weakAreas, 4),
    questions,
  };
};

/*
 * Study plan: summary + days[{topic,tasks,hours}]. Days are
 * renumbered by the controller; here we only guarantee shape —
 * tasks a string array, hours a sane number, topic present.
 * Returns null when there are no usable days.
 */
export const validateStudyPlan = (raw, maxDays = 60) => {
  const data = typeof raw === "string" ? parseJsonReply(raw) : raw;
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return null;
  }
  const days = Array.isArray(data.days)
    ? data.days
        .filter((d) => d && typeof d === "object")
        .map((d) => ({
          topic: cleanText(d.topic, 200) || "Practice",
          tasks: stringArray(d.tasks, 5, 300),
          hours: Math.min(
            8,
            Math.max(1, Number(d.hours) || 2)
          ),
        }))
        .slice(0, maxDays)
    : [];
  if (days.length === 0) return null;
  return { summary: cleanText(data.summary, 1000), days };
};

/*
 * AI-fallback ATS analysis (own-NLP is primary; this only runs
 * when the local engine throws). Same score/array discipline.
 * Returns null when no numeric atsScore exists.
 */
export const validateAtsAnalysis = (raw) => {
  const data = typeof raw === "string" ? parseJsonReply(raw) : raw;
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return null;
  }
  const atsScore = clampScore(data.atsScore);
  if (atsScore === null) return null;
  const component = (value) => clampScore(value) ?? atsScore;
  return {
    atsScore,
    skillsScore: component(data.skillsScore),
    keywordScore: component(data.keywordScore),
    formatScore: component(data.formatScore),
    experienceScore: component(data.experienceScore),
    matchedKeywords: stringArray(data.matchedKeywords, 20, 80),
    missingKeywords: stringArray(data.missingKeywords, 20, 80),
    strengths: stringArray(data.strengths, 5),
    improvements: stringArray(data.improvements, 5),
    summary: cleanText(data.summary, 2000),
  };
};
