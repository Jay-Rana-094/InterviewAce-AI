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

/* ---------------- JD Match ---------------- */

/*
 * Re-run the own-NLP analysis on the stored resume, matched against a
 * specific job description. Returns { success, resume, analysis } —
 * the same shape as uploadResume.
 */
export const matchJobDescription = async (userId, jobDescription) => {
  const response = await API.post("/resume/jd-match", {
    userId,
    jobDescription,
  });

  return response.data;
};
/* ---------------- Phase D: version history ---------------- */

/*
 * Previous analyzed versions (oldest to newest) plus the current
 * resume point: { success, history, current }.
 */
export const getResumeHistory = async (userId) => {
  const response = await API.get(`/resume/history/${userId}`);

  return response.data;
};

/*
 * The user's stored resume + analysis ({ success, resume, analysis }),
 * loaded on dashboard mount so revisiting the page restores the last
 * upload. Rejects with 404 when no resume has been uploaded yet.
 */
export const getCurrentResume = async (userId) => {
  const response = await API.get(`/resume/current/${userId}`);

  return response.data;
};

/* ---------------- Phase D: saved JD library ---------------- */

export const listSavedJDs = async (userId) => {
  const response = await API.get(`/resume/jds/${userId}`);

  return response.data;
};

export const saveJD = async (userId, title, company, text) => {
  const response = await API.post("/resume/jds", {
    userId,
    title,
    company,
    text,
  });

  return response.data;
};

export const deleteSavedJD = async (jdId, userId) => {
  const response = await API.delete(`/resume/jds/${jdId}`, {
    data: { userId },
  });

  return response.data;
};

/*
 * Match the stored resume against one saved JD. Returns
 * { success, jd, jdMatch, resume, analysis }.
 */
export const matchSavedJD = async (jdId, userId) => {
  const response = await API.post(`/resume/jds/${jdId}/match`, {
    userId,
  });

  return response.data;
};

/* ---------------- Phase E1: bullet rewrites ---------------- */

/*
 * Stronger versions of the weakest analyzed bullets. Returns
 * { success, bulletRewrites, source, cached } — source is "ai" or
 * "template" (scaffolds served when the AI is unavailable).
 * Cached rewrites return instantly; force regenerates.
 */
export const generateBulletRewrites = async (userId, force = false) => {
  const response = await API.post("/resume/bullet-rewrites", {
    userId,
    force,
  });

  return response.data;
};

/* ---------------- Phase E2: cover letter ---------------- */

/*
 * Cover letter for one job from the stored resume. Pass exactly
 * one of { jdId } (saved library entry; the letter is saved back
 * onto it and the updated jd returns) or { jobDescription, title,
 * company } (pasted JD, nothing persisted). Tone is
 * "professional" | "friendly" | "confident". Returns
 * { success, coverLetter, source, tone, jd? } — source is "ai"
 * or "template" (skeleton served when the AI is unavailable).
 * Every call regenerates and overwrites any stored letter.
 */
export const generateCoverLetter = async (userId, options = {}) => {
  const response = await API.post("/resume/cover-letter", {
    userId,
    ...options,
  });

  return response.data;
};
