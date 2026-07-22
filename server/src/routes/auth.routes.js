import express from "express";
import {
  registerUser,
  loginUser,
} from "../controllers/auth.controller.js";

import { googleLogin } from "../controllers/googleAuth.controller.js";

const router = express.Router();

router.post("/register", registerUser);

router.post("/login", loginUser);

// Google OAuth
router.post("/google", googleLogin);

export default router;