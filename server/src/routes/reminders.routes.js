import express from "express";
import { getReminders } from "../controllers/reminders.controller.js";
import {
  requireAuth,
  requireOwnUserParam,
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(requireAuth);

router.get(
  "/:userId",
  requireOwnUserParam,
  getReminders
);

export default router;
