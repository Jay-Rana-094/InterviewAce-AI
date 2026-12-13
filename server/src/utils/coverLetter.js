/*
 * Phase E2 cover-letter helpers (pure, dependency-free).
 *
 * The AI call lives in services/ai.service.js; everything that can
 * be tested without a network or database lives here:
 *
 *   validateCoverLetter(content)
 *     Turn a raw model reply into a clean plain-text letter, or
 *     return null when the reply is unusable (caller falls back
 *     to the template skeleton).
 *
 *   buildTemplateCoverLetter({...})
 *     Fill-in skeleton used when the AI is unavailable or returns
 *     invalid output. Anything the user must supply sits in
 *     [brackets]; no fact is invented — the only concrete details
 *     are the title/company/skills passed in from stored data.
 *
 *   extractCandidateName(resumeText)
 *     Best-effort name from the resume's first line, for the
 *     sign-off. Returns "" when unsure; callers then use the
 *     [Your Name] placeholder rather than guessing.
 */

export const COVER_LETTER_TONES = [
  "professional",
  "friendly",
  "confident",
];

export const countWords = (text) =>
  typeof text === "string"
    ? text.trim().split(/\s+/).filter(Boolean).length
    : 0;

/*
 * Validate and clean a model reply. Strict on purpose — a
 * half-valid letter (markdown, JSON, two sentences, an essay) is
 * worse than the template fallback, so any defect rejects the
 * whole reply. A stray leading "Subject:" line is stripped
 * rather than rejected: models add one despite instructions, and
 * the rest of the letter is usually fine.
 */
export const validateCoverLetter = (content) => {
  if (typeof content !== "string") return null;

  /* Markdown fences mean the model ignored the plain-text rule. */
  if (content.includes("```")) return null;

  let letter = content.trim();

  /* JSON / array output is not a letter. */
  if (letter.startsWith("{") || letter.startsWith("[")) {
    return null;
  }

  /* Strip one leading subject line, if present. */
  letter = letter
    .replace(/^subject\s*:.*(?:\r?\n)+/i, "")
    .trim();

  /* Markdown headings / bold markers would show as raw symbols. */
  if (/^#{1,6}\s/m.test(letter) || letter.includes("**")) {
    return null;
  }

  /* Normalise paragraph spacing. */
  letter = letter.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n");

  const words = countWords(letter);
  if (words < 100 || words > 600) return null;

  return letter;
};

/*
 * Words that mean the first line is a heading or contact block,
 * not a person's name.
 */
const NON_NAME_WORDS =
  /\b(resume|curriculum|vitae|cv|profile|summary|objective|contact|email|phone|address|linkedin|github|portfolio)\b/i;

/*
 * Resumes conventionally start with the candidate's name on its
 * own line. Accept only a short line of 2-4 alphabetic words with
 * no digits, @, or separators — anything else is too risky to put
 * in a sign-off, so return "" and let the placeholder stand.
 */
export const extractCandidateName = (resumeText) => {
  if (typeof resumeText !== "string") return "";

  const firstLine = resumeText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find(Boolean);

  if (!firstLine || firstLine.length > 60) return "";
  if (/[@\d|/\\]/.test(firstLine)) return "";
  if (NON_NAME_WORDS.test(firstLine)) return "";

  const words = firstLine.split(/\s+/);
  if (words.length < 2 || words.length > 4) return "";
  if (!words.every((word) => /^[A-Za-z][A-Za-z.'-]*$/.test(word))) {
    return "";
  }

  return words
    .map(
      (word) =>
        word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    )
    .join(" ");
};

/*
 * Template skeleton fallback. Same honesty pattern as the bullet
 * rewrites: concrete details come only from stored data (title,
 * company, top skills, best-fit role); everything else is a
 * [bracketed placeholder] the user fills with their real detail.
 * Tone changes the opening/closing flavour only.
 */
export const buildTemplateCoverLetter = ({
  title = "",
  company = "",
  tone = "professional",
  topSkills = [],
  bestFitRole = "",
  candidateName = "",
} = {}) => {
  const role = title?.trim() || "[job title]";
  const org = company?.trim() || "[company name]";
  const skills = (Array.isArray(topSkills) ? topSkills : [])
    .filter((skill) => typeof skill === "string" && skill.trim())
    .slice(0, 5);
  const skillPhrase = skills.length
    ? skills.join(", ")
    : "[your key skills for this role]";
  const fitPhrase = bestFitRole?.trim()
    ? ` My background is strongest in ${bestFitRole.trim()} work, which maps directly onto what this role asks for.`
    : "";

  const greeting =
    company?.trim()
      ? `Dear ${org} Hiring Team,`
      : "Dear Hiring Team,";

  const opening =
    tone === "friendly"
      ? `I was excited to see the ${role} opening at ${org}, and I would love to be considered for it.`
      : tone === "confident"
        ? `I am applying for the ${role} position at ${org}, and I am confident my background makes me a strong fit for your team.`
        : `I am writing to apply for the ${role} position at ${org}.`;

  const closing =
    tone === "friendly"
      ? "I would love the chance to chat about how I could contribute. Thank you for your time and consideration."
      : tone === "confident"
        ? "I would welcome the opportunity to discuss how I can deliver results for your team. Thank you for your consideration."
        : "I would welcome the opportunity to discuss my application further. Thank you for your time and consideration.";

  return [
    greeting,
    "",
    `${opening} My experience with ${skillPhrase} has prepared me well for the responsibilities described in the job posting.${fitPhrase}`,
    "",
    "In my recent work, I [describe one concrete project or achievement from your resume that is most relevant to this job, including the technologies you used and the result]. I also [describe a second relevant achievement or responsibility, with a real number or outcome if you have one]. These experiences taught me to [name a strength this job asks for, e.g. ship features end to end or work closely with a team].",
    "",
    `What draws me to ${org} is [one specific thing from the job description — the product, the team, or a responsibility — and why it fits where you want to grow]. I am eager to bring my skills to a team where [what you hope to contribute or learn].`,
    "",
    closing,
    "",
    "Sincerely,",
    candidateName?.trim() || "[Your Name]",
  ].join("\n");
};
