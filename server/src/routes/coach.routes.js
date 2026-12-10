import express from "express";
import { coachChat } from "../controllers/coach.controller.js";

const router = express.Router();

router.post("/chat", coachChat);

export default router;
