import express from "express";

import {
  createInterview,
  getActiveInterview,
  getInterview,
  saveAnswer,
  updateInterviewProgress,
  abandonInterview,
  evaluateInterviewController,
} from "../controllers/interview.controller.js";

const router = express.Router();

router.post("/create", createInterview);

// Declared before /:id so "active" is never treated as an id.
router.get("/active/:userId", getActiveInterview);

router.get("/:id", getInterview);

router.patch("/:id/answer", saveAnswer);

router.patch("/:id/progress", updateInterviewProgress);

router.post("/:id/abandon", abandonInterview);

router.post("/:id/evaluate", evaluateInterviewController);

export default router;