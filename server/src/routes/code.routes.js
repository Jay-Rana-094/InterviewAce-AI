import express from "express";
// Code runner disabled 2026-12-28 (Ponytail audit): it executed arbitrary
// submitted code unsandboxed as the server user — unauthenticated RCE.
// Re-enable only behind a real sandbox/judge. See code.controller.js.
// import { runCode } from "../controllers/code.controller.js";

const router = express.Router();

router.post("/run", (req, res) => {
  res.status(503).json({
    success: false,
    message: "Code runner is temporarily disabled while we move it to a sandboxed judge.",
  });
});

export default router;