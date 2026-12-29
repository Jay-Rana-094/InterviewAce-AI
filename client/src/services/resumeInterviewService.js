import { authFetch } from "../api/http.js";

export const generateResumePrep = async (userId) => {
  const response = await authFetch(
    `${import.meta.env.VITE_API_URL}/resume/interview-prep`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userId }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Could not generate resume interview prep."
    );
  }

  return data;
};
