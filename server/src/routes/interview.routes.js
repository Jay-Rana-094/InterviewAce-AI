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
import {
  requireAuth,
  requireOwnUserParam,
} from "../middleware/auth.middleware.js";
import { aiRateLimiter } from "../middleware/rateLimit.middleware.js";

const router = express.Router();

router.use(requireAuth);

router.post("/create", aiRateLimiter, createInterview);

// Declared before /:id so "active" is never treated as an id.
router.get(
  "/active/:userId",
  requireOwnUserParam,
  getActiveInterview
);

router.get("/:id", getInterview);

router.patch("/:id/answer", saveAnswer);

router.patch("/:id/progress", updateInterviewProgress);

router.post("/:id/abandon", abandonInterview);

router.post("/:id/evaluate", aiRateLimiter, evaluateInterviewController);

export default router;