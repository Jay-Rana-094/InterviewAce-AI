import express from "express";
import {
    listMemories,
    updateMemory,
    deleteMemory,
} from "../controllers/memory.controller.js";

const router = express.Router();

/* SaliMory per-user memories, managed from Settings. */
router.get("/:userId", listMemories);
router.put("/:id", updateMemory);
router.delete("/:id", deleteMemory);

export default router;
