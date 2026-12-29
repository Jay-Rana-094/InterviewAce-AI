import express from "express";
import {
  registerUser,
  loginUser,
} from "../controllers/auth.controller.js";

import { googleLogin } from "../controllers/googleAuth.controller.js";
import { authRateLimiter } from "../middleware/rateLimit.middleware.js";

const router = express.Router();

router.post("/register", authRateLimiter, registerUser);

router.post("/login", authRateLimiter, loginUser);

// Google OAuth
router.post("/google", authRateLimiter, googleLogin);

export default router;