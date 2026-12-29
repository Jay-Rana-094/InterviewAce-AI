import { authFetch } from "../api/http.js";

const BASE = import.meta.env.VITE_API_URL;

// Reads a response as JSON, but never throws the raw parser
// error (e.g. "Unexpected token '<'") when the server answers
// with an HTML error page instead of JSON.
const readJson = async (response) => {
  const text = await response.text();

  try {
    return JSON.parse(text);
  } catch {
    throw new Error(
      response.status === 504
        ? "The server took too long to answer. Please try again."
        : "The server returned an unexpected response. Please try again."
    );
  }
};

export const generateStudyPlan = async (
  userId,
  company,
  role,
  interviewDate,
  focusSkills = []
) => {
  const response = await authFetch(`${BASE}/study-plan/generate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      userId,
      company,
      role,
      interviewDate,
      focusSkills,
    }),
  });

  const data = await readJson(response);

  if (!response.ok) {
    throw new Error(data.message || "Could not generate the study plan.");
  }

  return data;
};

export const getStudyPlan = async (userId) => {
  const response = await authFetch(`${BASE}/study-plan/${userId}`);

  const data = await readJson(response);

  if (!response.ok) {
    throw new Error(data.message || "Could not load the study plan.");
  }

  return data;
};

export const togglePlanDay = async (planId, dayIndex, completed) => {
  const response = await authFetch(
    `${BASE}/study-plan/${planId}/day/${dayIndex}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ completed }),
    }
  );

  const data = await readJson(response);

  if (!response.ok) {
    throw new Error(data.message || "Could not update the day.");
  }

  return data;
};
