import express from "express";

import upload from "../middleware/upload.middleware.js";
import {
  requireAuth,
  requireOwnUserParam,
} from "../middleware/auth.middleware.js";

import {
  uploadResume,
  deleteResume,
  generateResumePrep,
  matchJobDescription,
  getResumeHistory,
  getCurrentResume,
  createSavedJD,
  listSavedJDs,
  deleteSavedJD,
  matchSavedJD,
  createBulletRewrites,
  createCoverLetter,
} from "../controllers/resume.controller.js";

const router = express.Router();

router.use(requireAuth);

/*
POST
/api/resume/upload
*/
router.post(
  "/upload",
  upload.single("resume"),
  uploadResume
);

/*
GET
/api/resume/history/:userId
Previous analyzed versions + current point for the version graph.
*/
router.get(
  "/history/:userId",
  requireOwnUserParam,
  getResumeHistory
);

/*
GET
/api/resume/current/:userId
Stored resume + analysis for dashboard mount, so revisiting the
page restores the last upload instead of showing an empty state.
Declared with the other specific GET routes, well before the
legacy DELETE /:filename.
*/
router.get(
  "/current/:userId",
  requireOwnUserParam,
  getCurrentResume
);

/*
Saved JD library. These specific routes are declared before the
legacy DELETE /:filename route for readability; ownership is
enforced inside the controllers via userId.
*/
router.post(
  "/jds",
  createSavedJD
);

router.get(
  "/jds/:userId",
  requireOwnUserParam,
  listSavedJDs
);

router.post(
  "/jds/:id/match",
  matchSavedJD
);

router.delete(
  "/jds/:id",
  deleteSavedJD
);

/*
DELETE
/api/resume/:filename
*/
router.delete(
  "/:filename",
  deleteResume
);

/*
POST
/api/resume/interview-prep
Body: { userId }
*/
router.post(
  "/interview-prep",
  generateResumePrep
);

/*
POST
/api/resume/jd-match
Body: { userId, jobDescription }
*/
router.post(
  "/jd-match",
  matchJobDescription
);

/*
POST
/api/resume/bullet-rewrites
Body: { userId, force? }
Stronger versions of the weakest analyzed bullets (Phase E1).
*/
router.post(
  "/bullet-rewrites",
  createBulletRewrites
);

export default router;

/*
POST
/api/resume/cover-letter
Body: { userId, jdId?, jobDescription?, title?, company?, tone? }
Cover letter for one job from the stored resume (Phase E2).
Exactly one of jdId / jobDescription.
*/
router.post(
  "/cover-letter",
  createCoverLetter
);
