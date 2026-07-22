const API = "http://localhost:5001/api/reports";

export const getReport = async (userId) => {
  const res = await fetch(`${API}/${userId}`);

  if (!res.ok) {
    throw new Error("Failed to fetch report");
  }

  return res.json();
};