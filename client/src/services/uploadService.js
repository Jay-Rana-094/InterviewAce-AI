import { authFetch } from "../api/http.js";

const BASE = `${import.meta.env.VITE_API_URL}/upload`;
export const uploadAvatar = async (userId, file) => {
  const formData = new FormData();

  formData.append("avatar", file);

  const res = await authFetch(`${BASE}/avatar/${userId}`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    throw new Error("Upload failed");
  }

  return await res.json();
};

export const deleteAvatar = async (userId) => {
  const res = await authFetch(`${BASE}/avatar/${userId}`, {
    method: "DELETE",
  });

  if (!res.ok) {
    throw new Error("Failed to delete avatar");
  }

  return await res.json();
};