import express from "express";
import { getCompanyPacks } from "../controllers/companyPacks.controller.js";

const router = express.Router();

router.get("/packs/:userId", getCompanyPacks);

export default router;
