import express from "express";

import {
  createInterview,
  getInterview,
  saveAnswer,
  evaluateInterviewController,
} from "../controllers/interview.controller.js";

const router = express.Router();

router.post("/create", createInterview);

router.get("/:id", getInterview);

router.patch("/:id/answer", saveAnswer);

router.post("/:id/evaluate", evaluateInterviewController);

export default router;