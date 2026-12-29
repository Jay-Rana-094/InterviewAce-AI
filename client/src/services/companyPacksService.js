import { authFetch } from "../api/http.js";

const BASE = `${import.meta.env.VITE_API_URL}/companies`;

// Company packs with the user's per-company progress, largest
// pack first: { success, totalCompanies, totalQuestions, packs }.
export const getCompanyPacks = async (userId) => {
  const res = await authFetch(`${BASE}/packs/${userId}`);

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || "Could not load company packs.");
  }

  return res.json();
};
