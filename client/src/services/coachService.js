import { authFetch } from "../api/http.js";

export const sendCoachMessage = async (userId, message) => {
  const response = await authFetch(
    `${import.meta.env.VITE_API_URL}/coach/chat`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userId, message }),
    }
  );

  if (!response.ok) {
    throw new Error("The coach could not answer right now.");
  }

  return response.json();
};

export const getCoachHistory = async (userId) => {
  const response = await authFetch(
    `${import.meta.env.VITE_API_URL}/coach/history/${userId}`
  );

  if (!response.ok) {
    throw new Error("Could not load the chat history.");
  }

  return response.json();
};

export const clearCoachHistory = async (userId) => {
  const response = await authFetch(
    `${import.meta.env.VITE_API_URL}/coach/history/${userId}`,
    { method: "DELETE" }
  );

  if (!response.ok) {
    throw new Error("Could not clear the chat history.");
  }

  return response.json();
};
