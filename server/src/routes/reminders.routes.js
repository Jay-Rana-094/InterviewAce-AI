import express from "express";
import { getReminders } from "../controllers/reminders.controller.js";

const router = express.Router();

router.get("/:userId", getReminders);

export default router;
