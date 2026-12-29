import express from "express";
import {
  generateStudyPlan,
  getStudyPlan,
  toggleDay,
} from "../controllers/studyPlan.controller.js";
import {
  requireAuth,
  requireOwnUserParam,
} from "../middleware/auth.middleware.js";
import { aiRateLimiter } from "../middleware/rateLimit.middleware.js";

const router = express.Router();

router.use(requireAuth);

router.post("/generate", aiRateLimiter, generateStudyPlan);

router.get(
  "/:userId",
  requireOwnUserParam,
  getStudyPlan
);

router.patch("/:planId/day/:dayIndex", toggleDay);

export default router;
