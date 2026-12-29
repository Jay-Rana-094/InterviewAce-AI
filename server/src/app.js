import dotenv from "dotenv";

dotenv.config();
import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.routes.js";
import interviewRoutes from "./routes/interview.routes.js";
import resumeRoutes from "./routes/resume.routes.js";
import codeRoutes from "./routes/code.routes.js";
import progressRoutes from "./routes/progress.routes.js";
import analyticsRoutes from "./routes/analytics.routes.js";
import coachRoutes from "./routes/coach.routes.js";
import companyAnalyticsRoutes from "./routes/companyAnalytics.routes.js";
import reportRoutes from "./routes/report.routes.js";
import studyPlanRoutes from "./routes/studyPlan.routes.js";
import profileRoutes from "./routes/profile.routes.js";
import uploadRoutes from "./routes/upload.routes.js";
import companiesRoutes from "./routes/companies.routes.js";
import remindersRoutes from "./routes/reminders.routes.js";
import memoryRoutes from "./routes/memory.routes.js";

const app = express();

// One nginx hop in front on EC2: trust its X-Forwarded-For so
// req.ip is the real client (the auth rate limiter keys on it).
app.set("trust proxy", 1);

app.use(
  cors({
    origin: [
      "http://localhost:4173",
      "http://localhost:5173",
      "http://15.207.111.151",
      "http://15.207.111.151:4173",
      "http://15.207.111.151",
      "https://interviewace-ai.duckdns.org",
    ],
    credentials: true,
  })
);
// Explicit body cap: saved JDs allow 100k chars of text, which
// the 100kb default could reject; 1mb covers honest payloads
// with room to spare and bounds the rest.
app.use(express.json({ limit: "1mb" }));

app.use(express.urlencoded({ extended: true }));

// Uploaded resumes are NOT served statically (Ponytail audit #3):
// they are private files, streamed only through the authenticated,
// ownership-checked GET /api/resume/file/:filename route.

// Routes
app.use("/api/auth", authRoutes);

app.use("/api/interview", interviewRoutes);

app.use("/api/resume", resumeRoutes);

app.use("/api/code", codeRoutes);

app.use("/api/progress", progressRoutes);

app.use("/api/analytics", analyticsRoutes);

app.use("/api/coach", coachRoutes);

app.use("/api/reports", reportRoutes);

app.use("/api/study-plan", studyPlanRoutes);

app.use("/api/profile", profileRoutes);

app.use("/api/upload", uploadRoutes);

app.use("/api/companies", companiesRoutes);

app.use("/api/reminders", remindersRoutes);

app.use("/api/memory", memoryRoutes);

app.use(
  "/api/company-analytics",
  companyAnalyticsRoutes
);
app.get("/", (req, res) => {
  res.send("InterviewAce AI Backend Running 🚀");
});

export default app;