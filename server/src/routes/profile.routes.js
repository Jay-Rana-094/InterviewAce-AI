import express from "express";

import {
  getRecentActivity,
  getProfile,
  updateProfile,
  claimUsername,
  setProfileVisibility,
  getPublicProfile,
} from "../controllers/profile.controller.js";

const router = express.Router();

router.get("/activity/:userId", getRecentActivity);

// Shareable public profile. Declared before "/:userId" so
// "public" is never mistaken for a user id.
router.get("/public/:username", getPublicProfile);
router.post("/claim", claimUsername);
router.post("/visibility", setProfileVisibility);

router.get("/:userId", getProfile);

router.put("/:userId", updateProfile);

export default router;
