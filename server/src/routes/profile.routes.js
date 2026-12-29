import express from "express";

import {
  getRecentActivity,
  getProfile,
  updateProfile,
  claimUsername,
  setProfileVisibility,
  getPublicProfile,
} from "../controllers/profile.controller.js";
import {
  requireAuth,
  requireOwnUserParam,
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.get(
  "/activity/:userId",
  requireAuth,
  requireOwnUserParam,
  getRecentActivity
);

// Shareable public profile. Declared before "/:userId" so
// "public" is never mistaken for a user id.
router.get("/public/:username", getPublicProfile);
router.post("/claim", requireAuth, claimUsername);
router.post(
  "/visibility",
  requireAuth,
  setProfileVisibility
);

router.get(
  "/:userId",
  requireAuth,
  requireOwnUserParam,
  getProfile
);

router.put(
  "/:userId",
  requireAuth,
  requireOwnUserParam,
  updateProfile
);

export default router;
