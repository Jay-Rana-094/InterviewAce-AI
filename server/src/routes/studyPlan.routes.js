import express from "express";
import {
  generateStudyPlan,
  getStudyPlan,
  toggleDay,
} from "../controllers/studyPlan.controller.js";

const router = express.Router();

router.post("/generate", generateStudyPlan);

router.get("/:userId", getStudyPlan);

router.patch("/:planId/day/:dayIndex", toggleDay);

export default router;
