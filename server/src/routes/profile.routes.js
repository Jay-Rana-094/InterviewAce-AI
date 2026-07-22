import express from "express";

import {
  getRecentActivity,
  getProfile,
  updateProfile,
} from "../controllers/profile.controller.js";

const router = express.Router();

router.get("/activity/:userId", getRecentActivity);

router.get("/:userId", getProfile);

router.put("/:userId", updateProfile);

export default router;