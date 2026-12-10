import express from "express";
import {
  coachChat,
  getHistory,
  clearHistory,
} from "../controllers/coach.controller.js";

const router = express.Router();

router.post("/chat", coachChat);

router.get("/history/:userId", getHistory);

router.delete("/history/:userId", clearHistory);

export default router;
