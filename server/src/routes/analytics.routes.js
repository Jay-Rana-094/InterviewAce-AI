import express from "express";
import { getTopicMastery, getDashboardStats } from "../controllers/analytics.controller.js";

const router = express.Router();

router.get(
  "/topic-mastery/:userId",
  getTopicMastery
);

router.get(
  "/dashboard-stats/:userId",
  getDashboardStats
);

export default router;