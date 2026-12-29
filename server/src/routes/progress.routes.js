import express from "express";
import { saveSolvedProblem } from "../controllers/progress.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(requireAuth);

router.post("/save", saveSolvedProblem);

export default router;