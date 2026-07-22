import express from "express";
import { saveSolvedProblem } from "../controllers/progress.controller.js";

const router = express.Router();

router.post("/save", saveSolvedProblem);

export default router;