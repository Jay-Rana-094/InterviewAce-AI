import { authFetch } from "../api/http.js";

export const getTopicMastery = async (userId) => {
  const response = await authFetch(
`${import.meta.env.VITE_API_URL}/analytics/topic-mastery/${userId}`  );

  if (!response.ok) {
    throw new Error("Failed to fetch analytics");
  }

  return response.json();
};

export const getDashboardStats = async (userId) => {
  const response = await authFetch(
`${import.meta.env.VITE_API_URL}/analytics/dashboard-stats/${userId}`  );

  if (!response.ok) {
    throw new Error("Failed to fetch dashboard stats");
  }

  return response.json();
};