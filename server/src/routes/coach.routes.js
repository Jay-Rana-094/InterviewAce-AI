import express from "express";
import {
  coachChat,
  getHistory,
  clearHistory,
} from "../controllers/coach.controller.js";
import {
  requireAuth,
  requireOwnUserParam,
} from "../middleware/auth.middleware.js";
import { aiRateLimiter } from "../middleware/rateLimit.middleware.js";

const router = express.Router();

router.use(requireAuth);

router.post("/chat", aiRateLimiter, coachChat);

router.get(
  "/history/:userId",
  requireOwnUserParam,
  getHistory
);

router.delete(
  "/history/:userId",
  requireOwnUserParam,
  clearHistory
);

export default router;
