import express from "express";

import upload from "../middleware/upload.middleware.js";

import {
  uploadResume,
  deleteResume,
  generateResumePrep,
  matchJobDescription,
} from "../controllers/resume.controller.js";

const router = express.Router();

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

export default router;