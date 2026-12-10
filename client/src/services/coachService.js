export const sendCoachMessage = async (userId, message, history) => {
  const response = await fetch(
    `${import.meta.env.VITE_API_URL}/coach/chat`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userId, message, history }),
    }
  );

  if (!response.ok) {
    throw new Error("The coach could not answer right now.");
  }

  return response.json();
};
