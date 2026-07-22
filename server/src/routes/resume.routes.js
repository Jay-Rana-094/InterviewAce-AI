import express from "express";

import upload from "../middleware/upload.middleware.js";

import {
  uploadResume,
  deleteResume,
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

export default router;