import axios from "axios";

import { parseBulletRewrites } from "../utils/bulletRewrites.js";
import {
  validateAtsAnalysis,
  validateEvaluation,
  validateQuestions,
  validateResumePrep,
  validateStudyPlan,
} from "../utils/aiValidation.js";
import { validateCoverLetter } from "../utils/coverLetter.js";

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

const OPENROUTER_URL =
  "https://openrouter.ai/api/v1/chat/completions";

// Models to try, in order. Free models on OpenRouter disappear
// without warning (gpt-oss-20b:free and gpt-oss-120b:free were
// both pulled by Dec 2026), so a single dead model must never
// take the whole app down again: if one fails, the next is tried.
// The env value leads (so the model can still be changed without
// a deploy), then Gemma 4 31B, then OpenRouter's own free router.
const MODELS = [
  process.env.AI_MODEL,
  "google/gemma-4-31b-it:free",
  "openrouter/free",
].filter((model, index, list) => model && list.indexOf(model) === index);

/*
 * Hard time bounds on every OpenRouter call (Ponytail audit #4).
 * One attempt gets at most 40s; the whole fallback chain gets at
 * most 90s total, so a hung free model can never pin a request
 * (and the single server process) for minutes. Callers that used
 * to pass 60s are clamped to the same bounds — bullet rewrites
 * and cover letters already fall back to templates on failure.
 */
const AI_ATTEMPT_TIMEOUT_MS = 40000;
const AI_TOTAL_BUDGET_MS = 90000;

// One chat-completions call against a single model. Returns the
// reply text, or throws (empty replies count as a failure, so a
// reasoning model that returns no text falls through to the next).
async function postChat(model, messages, timeoutMs) {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is missing.");
  }

  const response = await axios.post(
    OPENROUTER_URL,
    {
      model,
      messages,
      temperature: 0.4,
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:5001",
        "X-Title": "InterviewAce AI",
      },
      timeout: Math.min(
        timeoutMs || AI_ATTEMPT_TIMEOUT_MS,
        AI_ATTEMPT_TIMEOUT_MS
      ),
    }
  );

  const content = response.data.choices?.[0]?.message?.content;

  if (!content || !content.trim()) {
    throw new Error(`Empty response from model ${model}.`);
  }

  return content;
}

// Tries each model in MODELS until one answers. A failure worth
// retrying is a missing/overloaded model (404), a rate limit
// (429), a provider error (5xx), or a network error (no status).
// Auth (401) and bad-request (400) errors are not retried —
// another model would fail the same way.
async function chatWithFallback(messages, timeoutMs) {
  let lastError = null;
  const deadline = Date.now() + AI_TOTAL_BUDGET_MS;

  for (const model of MODELS) {
    const remainingMs = deadline - Date.now();
    if (remainingMs < 5000) {
      break;
    }

    try {
      return await postChat(
        model,
        messages,
        Math.min(
          timeoutMs || AI_ATTEMPT_TIMEOUT_MS,
          remainingMs
        )
      );
    } catch (err) {
      lastError = err;

      const status = err.response?.status;
      const retryable =
        !status || [404, 429, 500, 502, 503].includes(status);

      if (!retryable) {
        throw err;
      }

      console.warn(
        `OpenRouter model ${model} failed (${status || "no response"}), trying next model.`
      );
    }
  }

  throw lastError;
}

async function callOpenRouter(prompt, timeoutMs) {
  const content = await chatWithFallback(
    [{ role: "user", content: prompt }],
    timeoutMs
  );

  return content.replace(/```json/g, "").replace(/```/g, "").trim();
}

// Multi-message chat (system prompt + conversation history), used by
// the AI Coach. Same models and key as the single-prompt calls above.
async function chatWithOpenRouter(messages) {
  const content = await chatWithFallback(messages);

  return content.trim();
}

/* -------------------------------------------------------------------------- */
/*                              AI COACH CHAT                                 */
/* -------------------------------------------------------------------------- */

// Answers a prep question as the user's AI Coach, grounded in their
// real stats (interviews, scores, DSA progress, streak). `context` is
// a plain-text summary built by the coach controller from the database;
// `history` is the recent conversation [{ role, content }].
export const chatWithCoach = async ({ context, history, question }) => {
  const messages = [
    {
      role: "system",
      content: `You are the AI Coach inside InterviewAce AI, a friendly and direct interview-prep coach. You help one user prepare for software engineering placements.

Your rules:
- Answer from the user's real data below. Quote their actual numbers when they are relevant. Never invent scores, streaks, solved counts or interview results.
- When the user asks what to focus on, pick the weakest areas in their data and name them with a concrete next step (a topic, a difficulty, or taking a mock interview).
- Keep answers short and practical: a few sentences or a short list, not an essay. Use simple words.
- Reply in plain text only. Do not use markdown, bold, italics, asterisks, or headings — the chat shows raw text, so any formatting characters would be visible.
- If the user asks about something outside interview prep, answer briefly and steer back to prep.
- If the user's data is empty (no interviews, no problems solved), say so honestly and suggest the smallest first step.

The user's real data right now:
${context}`,
    },
    ...(history || []).map((item) => ({
      role: item.role === "assistant" ? "assistant" : "user",
      content: item.content,
    })),
    {
      role: "user",
      content: question,
    },
  ];

  const reply = await chatWithOpenRouter(messages);

  // Safety net: the chat renders raw text, so strip any bold
  // markers the model still emits despite the plain-text rule.
  return reply.replace(/\*\*/g, "");
};

export const generateInterviewQuestions = async ({
  company,
  role,
  experience,
  difficulty,
  type,
  questionCount,
  memoryContext = "",
}) => {
  const prompt = `
You are an expert technical interviewer.

Generate exactly ${questionCount} interview questions.
${memoryContext ? `
What we remember about this candidate from previous sessions
(SaliMory memory). Personalize: revisit weak areas with fresh
questions, build on strengths, and do not repeat the exact
questions they have already answered. Never mention this memory
or that you were given it.

${memoryContext}
` : ""}
Company:
${company}

Role:
${role}

Experience:
${experience}

Difficulty:
${difficulty}

Interview Type:
${type}

Return ONLY valid JSON.

Example:

[
 {
   "id":1,
   "question":"Tell me about yourself."
 }
]

No markdown.
No explanation.
Only JSON.
`;

  const response = await callOpenRouter(prompt);

  /* Validated/coerced (audit #7): plain question strings,
     deduped and capped — never raw model JSON. */
  const questions = validateQuestions(response, questionCount);
  if (questions.length === 0) {
    throw new Error("AI returned no usable questions.");
  }
  return questions;
};

export const evaluateInterview = async (interview, memoryContext = "") => {
  const formattedQuestions = interview.questions
    .map(
      (item, index) => `
Question ${index + 1}

Question:
${String(item.question || "").slice(0, 1000)}

Candidate Answer:
${String(item.answer || "No answer provided.").slice(0, 5000)}
`
    )
    .join("\n\n");

  const prompt = `
You are a Senior Technical Interviewer at ${interview.company}.

Evaluate this interview professionally.

Role:
${interview.role}

Experience:
${interview.experience}

Difficulty:
${interview.difficulty}

Interview Questions & Answers:

${formattedQuestions}
${memoryContext ? `
What we remembered about this candidate before this interview
(SaliMory memory). In your feedback, note progress or repeated
weaknesses against it where relevant. Never mention this memory
or that you were given it.

${memoryContext}
` : ""}
Evaluate the candidate.

Return ONLY valid JSON.

{
  "overallScore":90,
  "communication":88,
  "technicalKnowledge":92,
  "problemSolving":91,
  "confidence":87,

  "strengths":[
    "Strength 1",
    "Strength 2",
    "Strength 3"
  ],

  "weaknesses":[
    "Weakness 1",
    "Weakness 2",
    "Weakness 3"
  ],

  "feedback":"Overall detailed feedback in around 150 words."
}

Rules:

Overall score must be between 0 and 100.

Each category score must be between 0 and 100.

Exactly 3 strengths.

Exactly 3 weaknesses.

Only JSON.

No markdown.

No explanation.
`;

  const response = await callOpenRouter(prompt);

  const evaluation = validateEvaluation(response);
  if (!evaluation) {
    throw new Error("AI returned an invalid evaluation.");
  }
  return evaluation;
};

/* -------------------------------------------------------------------------- */
/*                     RESUME-BASED INTERVIEW PREP                            */
/* -------------------------------------------------------------------------- */

// Reads a resume and produces interview prep grounded in it:
// the technical skills, the projects, the weak areas, and 12
// interview questions (4 project-based, 4 technical, 4 HR),
// each with what it is based on and a short tip for answering.
export const generateResumeInterviewPrep = async (resumeText) => {
  // Cap prompt size: a real resume is a few thousand chars.
  resumeText = String(resumeText || "").slice(0, 15000);
  const prompt = `
You are an expert technical interviewer preparing a fresher for placements.

Read the resume below carefully. Base everything on what is actually in it — do not invent skills, projects, or experience the resume does not mention.

Resume:

${resumeText}

Return ONLY valid JSON.

{
  "skills": ["React", "Node.js"],
  "projects": [
    {
      "name": "Project name from the resume",
      "description": "One line on what it does.",
      "technologies": ["React", "MongoDB"]
    }
  ],
  "weakAreas": [
    "One honest gap visible in the resume, e.g. no cloud or testing experience",
    "Another gap, e.g. only one project uses a database"
  ],
  "questions": [
    {
      "question": "You built X with Y — how did you handle Z?",
      "category": "Project",
      "basedOn": "Project name",
      "tip": "One short tip for answering this well."
    },
    {
      "question": "Explain how skill X works and where you used it.",
      "category": "Technical",
      "basedOn": "Skill name",
      "tip": "One short tip for answering this well."
    },
    {
      "question": "Tell me about yourself.",
      "category": "HR",
      "basedOn": "Overall experience",
      "tip": "One short tip for answering this well."
    }
  ]
}

Rules:

- skills: the technical skills actually listed in the resume (max 15).
- projects: every project in the resume (max 6), with its real name and technologies.
- weakAreas: 2-4 honest gaps a fresher interviewer would notice. Be specific, not generic.
- questions: exactly 12 — 4 with category "Project" (each about a different project, digging into decisions and trade-offs), 4 with category "Technical" (about the listed skills), 4 with category "HR" (based on the experience and background in the resume).
- Every question must name something from the resume in "basedOn".
- Only JSON. No markdown. No explanation.
`;

  const response = await callOpenRouter(prompt);

  const prep = validateResumePrep(response);
  if (!prep) {
    throw new Error("AI returned invalid interview prep.");
  }
  return prep;
};

/* -------------------------------------------------------------------------- */
/*                     PERSONALIZED STUDY PLAN                                */
/* -------------------------------------------------------------------------- */

// Builds a day-by-day interview preparation roadmap from the
// user's real prep data: weakest DSA topics first, core CS
// subjects (OOP, DBMS, OS, Computer Networks) mixed in, and a
// mock interview on the last day before the interview.
export const generateStudyPlan = async ({
  company,
  role,
  level,
  dsaSolved,
  dsaTotal,
  avgScore,
  interviews,
  weakTopics,
  strongTopics,
  focusSkills = [],
  days,
  interviewDate,
}) => {
  const prompt = `
You are an expert placement mentor building a day-by-day interview preparation plan for a fresher.

Target company: ${company}
Target role: ${role}
Interview date: ${interviewDate}
Current level: ${level}
DSA solved: ${dsaSolved} of ${dsaTotal}
Average interview score: ${avgScore} / 100 (${interviews} interviews taken)
Weakest DSA topics (prioritise these): ${weakTopics.join(", ") || "none measured yet"}
Strongest DSA topics: ${strongTopics.join(", ") || "none measured yet"}
Resume skill gaps to close (from NLP resume analysis): ${focusSkills.join(", ") || "none provided"}

Build a plan of exactly ${days} days, one entry per day, from tomorrow up to the day before the interview. The last day must be a mock interview day.

Return ONLY valid JSON.

{
  "summary": "Two sentences on the plan's focus and how it is sequenced.",
  "days": [
    {
      "day": 1,
      "topic": "Arrays and Strings",
      "tasks": ["Solve 3 Medium array problems", "Revise two-pointer and sliding window patterns"],
      "hours": 3
    }
  ]
}

Rules:

- Exactly ${days} days, numbered 1 to ${days} in order. Do not include dates — they are filled in separately.
- Weak topics get the earliest days and repeat later if the plan is long enough.
- If resume skill gaps are listed, allocate concrete study/practice tasks to the most role-relevant gaps across the plan (learn the concept, build or configure something small with it, and prepare to explain it). Do not force every gap into a short plan; prioritise depth on the first few.
- Mix DSA topics with core CS subjects the role needs: OOP, DBMS, Operating Systems, Computer Networks.
- The last day's topic must be "Mock Interview" with tasks like taking a full mock interview and reviewing weak answers.
- 2-3 concrete tasks per day, each naming something specific to do, not vague advice.
- hours: realistic daily study hours, 2-4.
- Only JSON. No markdown. No explanation.
`;

  const response = await callOpenRouter(prompt);

  const plan = validateStudyPlan(response, days);
  if (!plan) {
    throw new Error("AI returned an invalid study plan.");
  }
  return plan;
};

/* -------------------------------------------------------------------------- */
/*                          ATS RESUME ANALYZER                               */
/* -------------------------------------------------------------------------- */

export const analyzeResume = async (resumeText, memoryContext = "") => {
  resumeText = String(resumeText || "").slice(0, 15000);
  const prompt = `
You are an expert ATS (Applicant Tracking System) Resume Analyzer.

Analyze the following resume professionally.
${memoryContext ? `
What we remember about this candidate from previous sessions
(SaliMory memory). In strengths/improvements, note gaps that
are now fixed and gaps that keep recurring. Never mention this
memory or that you were given it.

${memoryContext}
` : ""}
Resume:

${resumeText}

Return ONLY valid JSON.

{
  "atsScore":92,
  "skillsScore":90,
  "keywordScore":87,
  "formatScore":95,
  "experienceScore":88,

  "matchedKeywords":[
    "React",
    "Node.js",
    "Express",
    "MongoDB",
    "JavaScript"
  ],

  "missingKeywords":[
    "Docker",
    "AWS",
    "Redis",
    "CI/CD",
    "Kubernetes"
  ],

  "strengths":[
    "Strong MERN stack knowledge",
    "Good project portfolio",
    "Clear technical skills section"
  ],

  "improvements":[
    "Add quantified achievements",
    "Include cloud technologies",
    "Improve ATS keyword density"
  ],

  "summary":"Provide a professional ATS evaluation in approximately 120 words."
}

Rules:

Return ONLY JSON.

Do NOT use markdown.

Do NOT explain anything.

Scores must be between 0 and 100.

Exactly 5 matchedKeywords.

Exactly 5 missingKeywords.

Exactly 3 strengths.

Exactly 3 improvements.
`;

  const response = await callOpenRouter(prompt);

  const analysis = validateAtsAnalysis(response);
  if (!analysis) {
    throw new Error("AI returned an invalid ATS analysis.");
  }
  return analysis;
};

/* -------------------------------------------------------------------------- */
/*                     RESUME BULLET REWRITES (Phase E1)                      */
/* -------------------------------------------------------------------------- */

/*
 * Rewrite the weakest resume bullets the own-NLP engine flagged.
 * ONE batched call for all bullets (max 5, enforced by the
 * controller). `bullets` is [{ text, issues, fix }] from
 * bulletAnalysis.weakest.
 *
 * The honesty rules are the whole point: a rewrite that invents a
 * metric or a tool puts a lie on the user's resume, so the prompt
 * forbids it and asks for [bracketed placeholders] instead — the
 * UI highlights those so the user fills in their real numbers.
 *
 * Returns validated [{ original, rewrites: [option1, option2], why }]
 * or throws (AI down, timeout, unparseable/invalid JSON) — the
 * controller catches and serves template scaffolds instead.
 */
export const generateBulletRewrites = async (bullets) => {
  const formattedBullets = bullets
    .map(
      (bullet, index) => `
Bullet ${index + 1}: "${bullet.text}"
Problems found: ${(bullet.issues || []).join("; ") || "none listed"}
Suggested fix: ${bullet.fix || "tighten the wording"}`
    )
    .join("\n");

  const prompt = `
You are an expert resume writer helping a fresher strengthen weak resume bullets.

Rewrite each bullet below. There are exactly ${bullets.length} bullets.

${formattedBullets}

Return ONLY valid JSON: an array with exactly ${bullets.length} objects, in the same order as the bullets.

[
  {
    "original": "the bullet exactly as given",
    "rewrites": [
      "Impact-first option: lead with the result or outcome",
      "Tech-first option: lead with the technology or method used"
    ],
    "why": "One short sentence on what improved."
  }
]

Rules — these are strict:

- Preserve every fact from the original bullet. NEVER invent metrics, numbers, percentages, user counts, tools, technologies, companies, or outcomes that are not in the original.
- Where a metric would strengthen the bullet but the original has none, insert a bracketed placeholder the user must fill in, like [X%], [N users], or [measurable result]. Do the same for a missing technology: [key technology]. Never fill a placeholder with a made-up value.
- Start every rewrite with a strong action verb (built, shipped, led, automated, designed, delivered).
- Keep any technology already mentioned in the original.
- No first-person pronouns (I, my, we). No weak phrases like "responsible for" or "worked on".
- Each rewrite is one line, under 30 words.
- The two options must take different angles: option 1 impact-first, option 2 tech-first. Do not return near-duplicates.
- "why" is one short sentence naming what improved (verb, structure, placeholder for a number, etc.).
- Only JSON. No markdown. No explanation.
`;

  /* Batched rewrite can be slow on free models; the service
     caps every attempt at 40s / 90s total so the endpoint falls
     back to templates instead of hanging. */
  const response = await callOpenRouter(prompt);

  const entries = parseBulletRewrites(response, bullets);

  if (!entries) {
    throw new Error("AI returned invalid bullet rewrites.");
  }

  return entries;
};

/* -------------------------------------------------------------------------- */
/*                     COVER LETTER GENERATOR (Phase E2)                      */
/* -------------------------------------------------------------------------- */

/*
 * Write a cover letter for one job from the user's stored resume.
 * `highlights` carries the own-NLP analysis summary ({ topSkills,
 * bestFitRole, strengths }) so the letter can lead with what the
 * engine already measured; the full (capped) resume text grounds
 * every claim.
 *
 * The honesty rules mirror the bullet rewrites: a letter that
 * invents an employer, a metric, or a skill puts a lie in front
 * of a recruiter, so the prompt forbids it and the reply is
 * validated (plain text, 100-600 words, no markdown) before it
 * reaches the user. Throws on AI failure or invalid output —
 * the controller catches and serves a template skeleton instead.
 */
export const generateCoverLetter = async ({
  resumeText,
  highlights = {},
  jdText,
  title = "",
  company = "",
  tone = "professional",
  candidateName = "",
}) => {
  const topSkills = Array.isArray(highlights.topSkills)
    ? highlights.topSkills.filter(Boolean)
    : [];
  const strengths = Array.isArray(highlights.strengths)
    ? highlights.strengths.filter(Boolean)
    : [];

  const prompt = `
You are an expert career writer drafting a cover letter for a fresher applying to a software role.

Write the letter in the first person, as the candidate. Tone: ${tone}.

Job title: ${title || "not specified"}
Company: ${company || "not specified"}
Candidate name for the sign-off: ${candidateName || "[Your Name]"}
Best-fit role from resume analysis: ${highlights.bestFitRole || "not measured"}
Top skills from resume analysis: ${topSkills.join(", ") || "see resume"}
Strengths from resume analysis: ${strengths.join("; ") || "see resume"}

Job description:

${jdText}

Candidate resume:

${resumeText}

Structure:
- Greeting addressed to the hiring team (name the company if known, otherwise a neutral "Dear Hiring Team,").
- Opening paragraph: the role being applied for and a one-line hook grounded in the resume.
- Evidence paragraph(s): 2-3 concrete achievements or projects from the resume that are most relevant to this job description, naming the technologies actually used.
- Why-this-company paragraph: grounded only in what the job description itself says about the role, team, or product.
- Closing paragraph with a polite call to action (an interview or a conversation).
- Sign-off ("Sincerely," or similar) followed by the candidate name given above.

Rules — these are strict:

- Use ONLY facts present in the resume. NEVER invent employers, job titles, metrics, numbers, percentages, skills, technologies, certifications, or years of experience.
- Mirror keywords from the job description only where the resume genuinely supports them. If the job asks for something the resume does not show, do not claim it.
- Do not invent facts about the company beyond what the job description states.
- 250-350 words total.
- Plain text only. No markdown, no bold, no headings, no bullet points, no subject line.
- Separate paragraphs with a blank line.
- Return ONLY the letter text. No explanation before or after it.
`;

  /* Raw chat (not callOpenRouter) so markdown fences survive to
     the validator and reject the reply instead of being silently
     stripped. Same 40s/90s time bounds as every AI call. */
  const response = await chatWithFallback([
    { role: "user", content: prompt },
  ]);

  const letter = validateCoverLetter(response);

  if (!letter) {
    throw new Error("AI returned an invalid cover letter.");
  }

  return letter;
};
