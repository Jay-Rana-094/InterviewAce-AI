import express from "express";
import {
    listMemories,
    updateMemory,
    deleteMemory,
} from "../controllers/memory.controller.js";
import {
    requireAuth,
    requireOwnUserParam,
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(requireAuth);

/* SaliMory per-user memories, managed from Settings. */
router.get("/:userId", requireOwnUserParam, listMemories);
router.put("/:id", updateMemory);
router.delete("/:id", deleteMemory);

export default router;
