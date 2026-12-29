import { authFetch } from "../api/http.js";

import { API_BASE } from "@/config/api";


const BASE = `${import.meta.env.VITE_API_URL}/profile`;

export const getRecentActivity = async (userId) => {
  const res = await authFetch(`${BASE}/activity/${userId}`);

  return res.json();
};

export const getProfile = async (userId) => {
  const res = await authFetch(`${BASE}/${userId}`);

  return res.json();
};

export const updateProfile = async (userId, data) => {
  const res = await authFetch(`${BASE}/${userId}`, {
    method: "PUT",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify(data),
  });

  return res.json();
};
/* ---------------- Shareable public profile ---------------- */

// Errors carry the server's message (400 validation, 409 taken)
// so the UI can toast it verbatim.
const postProfile = async (path, body) => {
  const res = await authFetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || "Request failed.");
  }

  return data;
};

export const claimUsername = (userId, username) =>
  postProfile("/claim", { userId, username });

export const setProfileVisibility = (userId, profilePublic) =>
  postProfile("/visibility", { userId, profilePublic });

// Public page data; resolves null on 404 (not found OR not
// public — the server deliberately answers both the same way).
export const getPublicProfile = async (username) => {
  const res = await fetch(
    `${BASE}/public/${encodeURIComponent(username)}`
  );

  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Could not load profile.");

  const data = await res.json();
  return data.profile;
};
