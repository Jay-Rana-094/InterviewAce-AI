import express from "express";
import { getCompanyPacks } from "../controllers/companyPacks.controller.js";
import {
  requireAuth,
  requireOwnUserParam,
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(requireAuth);

router.get(
  "/packs/:userId",
  requireOwnUserParam,
  getCompanyPacks
);

export default router;
