import express from "express";

import upload from "../middleware/upload.middleware.js";
import {
  requireAuth,
  requireOwnUserParam,
} from "../middleware/auth.middleware.js";
import { aiRateLimiter } from "../middleware/rateLimit.middleware.js";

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
  downloadResumeFile,
} from "../controllers/resume.controller.js";

const router = express.Router();

router.use(requireAuth);

/*
 * Multer errors (wrong type, .doc, over 5 MB) as JSON 400s
 * instead of Express's default HTML error page.
 */
const uploadResumeFile = (req, res, next) => {
  upload.single("resume")(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    return next();
  });
};

/*
POST
/api/resume/upload
*/
router.post(
  "/upload",
  uploadResumeFile,
  uploadResume
);

/*
GET
/api/resume/file/:filename
Owner-only resume download (uploads/ is not public anymore).
*/
router.get(
  "/file/:filename",
  downloadResumeFile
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
  aiRateLimiter,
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
  aiRateLimiter,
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
  aiRateLimiter,
  createCoverLetter
);
