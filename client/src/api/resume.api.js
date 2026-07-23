import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

/* ---------------- Upload Resume ---------------- */

export const uploadResume = async (file, userId) => {
  const formData = new FormData();

  formData.append("resume", file);
  formData.append("userId", userId);

  const response = await API.post(
    "/resume/upload",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};

/* ---------------- Delete Resume ---------------- */

export const deleteResume = async (filename) => {
  const response = await API.delete(
    `/resume/${filename}`
  );

  return response.data;
};