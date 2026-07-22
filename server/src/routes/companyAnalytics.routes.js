import express from "express";
import { getCompanyProgress } from "../controllers/companyAnalytics.controller.js";

const router = express.Router();

router.get("/:userId", getCompanyProgress);

export default router;