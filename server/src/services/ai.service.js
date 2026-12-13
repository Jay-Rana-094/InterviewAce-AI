import axios from "axios";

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

// One chat-completions call against a single model. Returns the
// reply text, or throws (empty replies count as a failure, so a
// reasoning model that returns no text falls through to the next).
async function postChat(model, messages) {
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
async function chatWithFallback(messages) {
  let lastError = null;

  for (const model of MODELS) {
    try {
      return await postChat(model, messages);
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

async function callOpenRouter(prompt) {
  const content = await chatWithFallback([
    { role: "user", content: prompt },
  ]);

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
}) => {
  const prompt = `
You are an expert technical interviewer.

Generate exactly ${questionCount} interview questions.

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

  return await callOpenRouter(prompt);
};

export const evaluateInterview = async (interview) => {
  const formattedQuestions = interview.questions
    .map(
      (item, index) => `
Question ${index + 1}

Question:
${item.question}

Candidate Answer:
${item.answer || "No answer provided."}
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

  return JSON.parse(response);
};

/* -------------------------------------------------------------------------- */
/*                     RESUME-BASED INTERVIEW PREP                            */
/* -------------------------------------------------------------------------- */

// Reads a resume and produces interview prep grounded in it:
// the technical skills, the projects, the weak areas, and 12
// interview questions (4 project-based, 4 technical, 4 HR),
// each with what it is based on and a short tip for answering.
export const generateResumeInterviewPrep = async (resumeText) => {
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

  return JSON.parse(response);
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

  return JSON.parse(response);
};

/* -------------------------------------------------------------------------- */
/*                          ATS RESUME ANALYZER                               */
/* -------------------------------------------------------------------------- */

export const analyzeResume = async (resumeText) => {
  const prompt = `
You are an expert ATS (Applicant Tracking System) Resume Analyzer.

Analyze the following resume professionally.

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

  return JSON.parse(response);
};