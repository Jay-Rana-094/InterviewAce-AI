import { authFetch } from "../api/http.js";

const BASE = `${import.meta.env.VITE_API_URL}/memory`;

/* SaliMory per-user memories, managed from Settings. */

const request = async (path, options = {}) => {
  const res = await authFetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || "Request failed.");
  }

  return data;
};

export const getMemories = async (userId) => {
  const data = await request(`/${userId}`);
  return {
    summary: data.summary || "",
    memories: data.memories || [],
  };
};

export const updateMemory = async (memoryId, userId, text) => {
  const data = await request(`/${memoryId}`, {
    method: "PUT",
    body: JSON.stringify({ userId, text }),
  });
  return data.memory;
};

export const deleteMemory = (memoryId, userId) =>
  request(`/${memoryId}`, {
    method: "DELETE",
    body: JSON.stringify({ userId }),
  });
