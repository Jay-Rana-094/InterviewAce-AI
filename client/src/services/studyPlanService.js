const BASE = import.meta.env.VITE_API_URL;

export const generateStudyPlan = async (userId, company, role, interviewDate) => {
  const response = await fetch(`${BASE}/study-plan/generate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ userId, company, role, interviewDate }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Could not generate the study plan.");
  }

  return data;
};

export const getStudyPlan = async (userId) => {
  const response = await fetch(`${BASE}/study-plan/${userId}`);

  if (!response.ok) {
    throw new Error("Could not load the study plan.");
  }

  return response.json();
};

export const togglePlanDay = async (planId, dayIndex, completed) => {
  const response = await fetch(
    `${BASE}/study-plan/${planId}/day/${dayIndex}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ completed }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Could not update the day.");
  }

  return data;
};
