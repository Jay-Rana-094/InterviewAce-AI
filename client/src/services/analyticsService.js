export const getTopicMastery = async (userId) => {
  const response = await fetch(
`${import.meta.env.VITE_API_URL}/analytics/topic-mastery/${userId}`  );

  if (!response.ok) {
    throw new Error("Failed to fetch analytics");
  }

  return response.json();
};