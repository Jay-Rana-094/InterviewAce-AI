import express from "express";
import { getTopicMastery } from "../controllers/analytics.controller.js";

const router = express.Router();

router.get(
  "/topic-mastery/:userId",
  getTopicMastery
);

export default router;