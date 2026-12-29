import express from "express";
import avatarUpload from "../middleware/avatarUpload.middleware.js";
import {
  uploadAvatar,
  deleteAvatar,
} from "../controllers/upload.controller.js";
import {
  requireAuth,
  requireOwnUserParam,
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(requireAuth);

router.post(
  "/avatar/:userId",
  requireOwnUserParam,
  avatarUpload.single("avatar"),
  uploadAvatar
);

router.delete(
  "/avatar/:userId",
  requireOwnUserParam,
  deleteAvatar
);

export default router;