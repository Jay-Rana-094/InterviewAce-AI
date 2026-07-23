import { API_BASE } from "@/config/api";


const BASE = `${import.meta.env.VITE_API_URL}/profile`;

export const getRecentActivity = async (userId) => {
  const res = await fetch(`${BASE}/activity/${userId}`);

  return res.json();
};

export const getProfile = async (userId) => {
  const res = await fetch(`${BASE}/${userId}`);

  return res.json();
};

export const updateProfile = async (userId, data) => {
  const res = await fetch(`${BASE}/${userId}`, {
    method: "PUT",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify(data),
  });

  return res.json();
};