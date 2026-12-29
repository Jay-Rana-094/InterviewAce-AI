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

const router = express.Router();

router.use(requireAuth);

router.post("/generate", generateStudyPlan);

router.get(
  "/:userId",
  requireOwnUserParam,
  getStudyPlan
);

router.patch("/:planId/day/:dayIndex", toggleDay);

export default router;
