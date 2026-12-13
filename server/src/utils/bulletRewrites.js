/*
 * Phase E1 bullet-rewrite helpers (pure, dependency-free).
 *
 * The AI call lives in services/ai.service.js; everything that can
 * be tested without a network or database lives here:
 *
 *   parseBulletRewrites(content, bullets)
 *     Turn a raw model reply into validated rewrite entries, or
 *     return null when the reply is unusable (caller falls back
 *     to templates). The `original` on each entry is always the
 *     bullet text we sent, never the model's echo of it, so the
 *     client can match entries to bullets by exact text.
 *
 *   buildTemplateRewrites(bullets)
 *     Scaffold suggestions derived from each bullet's NLP issues,
 *     used when the AI is unavailable or returns invalid output.
 *     These are fill-in templates, not finished bullets: anything
 *     the user must supply sits in [brackets] (the UI highlights
 *     bracketed placeholders), and no fact is invented.
 *
 *   rewritesMatchBullets(rewrites, bullets)
 *     Cache fingerprint: cached rewrites are only valid for the
 *     exact weakest-bullet texts they were generated from, in the
 *     same order.
 *
 * Entry shape everywhere: { original, rewrites: [option1, option2], why }
 */

const MAX_REWRITE_CHARS = 320;
const MAX_WHY_CHARS = 240;

const cleanString = (value, maxChars) =>
  typeof value === "string"
    ? value.trim().replace(/\s+/g, " ").slice(0, maxChars)
    : "";

/*
 * Extract and validate the model's JSON array.
 *
 * Models wrap JSON in code fences or add a sentence around it
 * despite instructions, so: strip fences, then take the outermost
 * [...] span. Validation is strict on purpose — a half-valid reply
 * (wrong count, missing option, empty text) is worse than the
 * template fallback, so any defect rejects the whole reply.
 */
export const parseBulletRewrites = (content, bullets) => {
  if (typeof content !== "string" || !Array.isArray(bullets)) {
    return null;
  }

  const unfenced = content
    .replace(/```(?:json)?/gi, "")
    .trim();

  const start = unfenced.indexOf("[");
  const end = unfenced.lastIndexOf("]");

  if (start === -1 || end <= start) return null;

  let parsed;
  try {
    parsed = JSON.parse(unfenced.slice(start, end + 1));
  } catch {
    return null;
  }

  if (!Array.isArray(parsed) || parsed.length !== bullets.length) {
    return null;
  }

  const entries = [];

  for (let i = 0; i < bullets.length; i += 1) {
    const item = parsed[i];

    if (!item || typeof item !== "object") return null;

    const options = Array.isArray(item.rewrites)
      ? item.rewrites
          .map((option) => cleanString(option, MAX_REWRITE_CHARS))
          .filter(Boolean)
      : [];

    /* Exactly the two angles we asked for, and not a copy-paste. */
    if (options.length !== 2) return null;
    if (options[0].toLowerCase() === options[1].toLowerCase()) {
      return null;
    }

    entries.push({
      original: bullets[i].text,
      rewrites: options,
      why: cleanString(item.why, MAX_WHY_CHARS),
    });
  }

  return entries;
};

/* Cache fingerprint: same bullets, same order, exact text. */
export const rewritesMatchBullets = (rewrites, bullets) =>
  Array.isArray(rewrites) &&
  Array.isArray(bullets) &&
  rewrites.length > 0 &&
  rewrites.length === bullets.length &&
  rewrites.every(
    (entry, index) =>
      entry &&
      entry.original === bullets[index]?.text &&
      Array.isArray(entry.rewrites) &&
      entry.rewrites.length === 2
  );

/* ------------------------------------------------------------------ */
/* Template fallback                                                   */
/* ------------------------------------------------------------------ */

/*
 * Weak lead-ins that describe a duty instead of an accomplishment.
 * Stripped so the scaffold can lead with a strong verb; the rest of
 * the user's own words are preserved untouched.
 */
const WEAK_LEAD_INS = [
  /^responsible for\s+/i,
  /^worked on\s+/i,
  /^working on\s+/i,
  /^helped (?:with|in|to)\s+/i,
  /^involved in\s+/i,
  /^tasked with\s+/i,
  /^assisted (?:with|in)\s+/i,
  /^participated in\s+/i,
  /^was part of\s+/i,
];

const cleanCore = (text) => {
  let core = String(text || "")
    .trim()
    .replace(/^[-•*]\s*/, "")
    .replace(/\s+/g, " ")
    .replace(/[.\s]+$/, "");

  /* First-person openers read weak on a resume. */
  core = core.replace(/^I\s+/i, "").replace(/^my\s+/i, "");

  for (const pattern of WEAK_LEAD_INS) {
    if (pattern.test(core)) {
      core = core.replace(pattern, "");
      break;
    }
  }

  return core;
};

const lowerFirst = (text) =>
  text ? text.charAt(0).toLowerCase() + text.slice(1) : text;

const upperFirst = (text) =>
  text ? text.charAt(0).toUpperCase() + text.slice(1) : text;

const hasIssue = (bullet, pattern) =>
  Array.isArray(bullet.issues) &&
  bullet.issues.some((issue) => pattern.test(issue));

/*
 * Build two scaffold options per bullet from its issue list:
 * option 1 leads with a strong verb (impact-first), option 2 keeps
 * the user's opening and appends the missing evidence (tech-first /
 * result-first). Placeholders appear only for evidence the NLP
 * engine found missing — a bullet that already names its tech or
 * its number does not get a redundant [bracket] to fill.
 */
export const buildTemplateRewrites = (bullets) =>
  (Array.isArray(bullets) ? bullets : []).map((bullet) => {
    const core = cleanCore(bullet.text);

    const needsVerb =
      hasIssue(bullet, /action verb|neutral verb|weak phrase|passive/i);
    const needsTech = hasIssue(bullet, /named technology/i);
    const needsMetric = hasIssue(bullet, /quantified/i);
    const tooLong = hasIssue(bullet, /long/i);

    const metricTail = needsMetric
      ? ", achieving [measurable result, e.g. X% improvement / N users]"
      : "";
    const techTail = needsTech
      ? " using [key technology/tool]"
      : "";

    const option1 = needsVerb
      ? `Delivered ${lowerFirst(core)}${techTail}${metricTail}.`
      : `${upperFirst(core)}${techTail}${metricTail}.`;

    const option2 = needsMetric
      ? `${upperFirst(core)}${techTail}, improving [outcome] by [X%] for [N users].`
      : needsTech
        ? `${upperFirst(core)} with [key technology/tool], resulting in [outcome].`
        : `${upperFirst(core)}, resulting in [outcome].`;

    const fixes = [];
    if (needsVerb) fixes.push("leads with a strong ownership verb");
    if (needsTech) fixes.push("leaves a slot for the technology");
    if (needsMetric) fixes.push("leaves a slot for a real number");
    if (tooLong) fixes.push("still needs trimming to one line");

    return {
      original: bullet.text,
      rewrites: [option1, option2],
      why:
        `Template scaffold (AI unavailable): ${fixes.join(", ") || "tightens the wording"} — ` +
        "replace every [bracket] with your real detail before using it.",
    };
  });
