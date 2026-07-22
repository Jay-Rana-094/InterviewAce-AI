export const getTopicMastery = async (userId) => {
  const response = await fetch(
    `http://localhost:5001/api/analytics/topic-mastery/${userId}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch analytics");
  }

  return response.json();
};