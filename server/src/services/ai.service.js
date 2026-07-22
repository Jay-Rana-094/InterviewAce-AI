import axios from "axios";

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

const OPENROUTER_URL =
  "https://openrouter.ai/api/v1/chat/completions";

const MODEL =
  process.env.AI_MODEL ||
  "openai/gpt-oss-20b:free";

async function callOpenRouter(prompt) {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is missing.");
  }

  const response = await axios.post(
    OPENROUTER_URL,
    {
      model: MODEL,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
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

  return response.data.choices[0].message.content
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();
}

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