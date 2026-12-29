import express from "express";
import { getCompanyProgress } from "../controllers/companyAnalytics.controller.js";
import {
  requireAuth,
  requireOwnUserParam,
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(requireAuth);

router.get(
  "/:userId",
  requireOwnUserParam,
  getCompanyProgress
);

export default router;