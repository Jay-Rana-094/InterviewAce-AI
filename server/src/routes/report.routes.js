import express from "express";
import { getReport } from "../controllers/report.controller.js";
import {
  requireAuth,
  requireOwnUserParam,
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(requireAuth);

router.get(
  "/:userId",
  requireOwnUserParam,
  getReport
);

export default router;