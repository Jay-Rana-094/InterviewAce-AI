import express from "express";
import { getTopicMastery, getDashboardStats } from "../controllers/analytics.controller.js";
import {
  requireAuth,
  requireOwnUserParam,
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(requireAuth);

router.get(
  "/topic-mastery/:userId",
  requireOwnUserParam,
  getTopicMastery
);

router.get(
  "/dashboard-stats/:userId",
  requireOwnUserParam,
  getDashboardStats
);

export default router;