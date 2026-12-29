import { authFetch } from "../api/http.js";

const BASE = `${import.meta.env.VITE_API_URL}/reminders`;

// In-app reminders computed from real activity. Supporting data:
// callers treat failure as "no reminders", never a broken page.
export const getReminders = async (userId) => {
  const res = await authFetch(`${BASE}/${userId}`);

  if (!res.ok) {
    throw new Error("Could not load reminders.");
  }

  const data = await res.json();
  return Array.isArray(data.reminders) ? data.reminders : [];
};
