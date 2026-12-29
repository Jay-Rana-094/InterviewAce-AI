import { authFetch } from "../api/http.js";

const API = `${import.meta.env.VITE_API_URL}/reports`;
export const getReport = async (userId) => {
  const res = await authFetch(`${API}/${userId}`);

  if (!res.ok) {
    throw new Error("Failed to fetch report");
  }

  return res.json();
};