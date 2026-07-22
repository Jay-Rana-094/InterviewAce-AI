import express from "express";
import avatarUpload from "../middleware/avatarUpload.middleware.js";
import {
  uploadAvatar,
  deleteAvatar,
} from "../controllers/upload.controller.js";

const router = express.Router();

router.post(
  "/avatar/:userId",
  avatarUpload.single("avatar"),
  uploadAvatar
);

router.delete(
  "/avatar/:userId",
  deleteAvatar
);

export default router;