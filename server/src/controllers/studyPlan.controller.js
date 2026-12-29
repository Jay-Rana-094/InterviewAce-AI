import Interview from "../models/Interview.js";
import UserProgress from "../models/userProgress.model.js";
import StudyPlan from "../models/StudyPlan.js";
import { generateStudyPlan as generateStudyPlanAI } from "../services/ai.service.js";

// Difficulty weights for performance scoring: harder problems count more.
const DIFFICULTY_WEIGHT = {
  Easy: 1,
  Medium: 2,
  Hard: 3,
};

const DSA_TOTAL = 168;

// A plan never covers more than 30 days — a longer runway gets a
// fresh plan closer to the interview.
const MAX_PLAN_DAYS = 30;

// Parses a YYYY-MM-DD date as UTC midnight so day counts do not
// depend on the server's timezone.
const parseDay = (iso) => {
  const [year, month, day] = iso.split("-").map(Number);

  return Date.UTC(year, month - 1, day);
};

const formatDay = (utcMs) => {
  const date = new Date(utcMs);

  return date.toISOString().slice(0, 10);
};

// Current level from real prep data, not self-assessment.
const levelFromStats = (dsaSolved, avgScore, interviews) => {
  const dsaPercent = (dsaSolved / DSA_TOTAL) * 100;

  if (dsaPercent >= 40 && interviews > 0 && avgScore >= 60) {
    return "Advanced";
  }

  if (dsaPercent >= 10 || interviews > 0) {
    return "Intermediate";
  }

  return "Beginner";
};

// POST /api/study-plan/generate
// Body: { userId, company, role, interviewDate: "YYYY-MM-DD",
//         focusSkills?: string[] }
// focusSkills is optional and additive: the resume dashboard sends
// its missing-keyword / role-fit gaps here so generation targets
// them alongside the measured weak DSA topics. Existing callers
// that omit it behave exactly as before.
// Loads the user's real weak topics and interview average, then
// starts the AI plan generation IN THE BACKGROUND and returns
// immediately — the AI can take longer than Nginx's 60s proxy
// timeout, so the page polls GET /api/study-plan/:userId until
// the plan's status is "ready" (or "failed").
export const generateStudyPlan = async (req, res) => {
  try {
    const { userId, company, role, interviewDate, focusSkills } =
      req.body;

    if (!userId || !company || !role || !interviewDate) {
      return res.status(400).json({
        success: false,
        message: "Company, role and interview date are required.",
      });
    }

    if (
      typeof company !== "string" ||
      typeof role !== "string" ||
      company.length > 200 ||
      role.length > 200
    ) {
      return res.status(400).json({
        success: false,
        message: "Company and role must be short text values.",
      });
    }

    // "Today" in the user's timezone (Asia/Kolkata), not the
    // server's UTC date — at night IST the UTC date is a day
    // behind, which used to shift the whole plan by one day.
    const todayIso = new Date().toLocaleDateString("en-CA", {
      timeZone: "Asia/Kolkata",
    });
    const todayMs = parseDay(todayIso);
    const interviewMs = parseDay(interviewDate);
    const daysUntil = Math.round(
      (interviewMs - todayMs) / (24 * 60 * 60 * 1000)
    );

    if (daysUntil < 1) {
      return res.status(400).json({
        success: false,
        message: "Pick an interview date in the future.",
      });
    }

    const planDays = Math.min(daysUntil, MAX_PLAN_DAYS);

    // ==========================
    // Real prep data
    // ==========================
    const progress = await UserProgress.findOne({ userId }).lean();
    const solved = progress?.solvedProblems || [];
    const dsaSolved = solved.length;

    const completedInterviews = await Interview.find({
      user: userId,
      status: "completed",
    })
      .select("overallScore")
      .lean();

    const interviews = completedInterviews.length;
    const avgScore =
      interviews === 0
        ? 0
        : Math.round(
            completedInterviews.reduce(
              (sum, i) => sum + (i.overallScore || 0),
              0
            ) / interviews
          );

    // Per-topic performance: difficulty-weighted solves / attempts.
    // Topics with no solves score 0 and rank weakest.
    const topicStats = {};

    for (const item of solved) {
      const topic = item.topic === "Dynamic Programming" ? "DP" : item.topic;
      const entry = topicStats[topic] || { weighted: 0, attempts: 0 };

      entry.weighted += DIFFICULTY_WEIGHT[item.difficulty] || 1;
      entry.attempts += item.attempts || 1;
      topicStats[topic] = entry;
    }

    const scoredTopics = Object.entries(topicStats).map(([topic, entry]) => ({
      topic,
      score: entry.weighted / entry.attempts,
    }));

    scoredTopics.sort((a, b) => a.score - b.score);

    const weakTopics = scoredTopics.slice(0, 3).map((t) => t.topic);
    const strongTopics = scoredTopics
      .slice(-3)
      .reverse()
      .map((t) => t.topic);

    const level = levelFromStats(dsaSolved, avgScore, interviews);

    /*
     * Sanitize resume gap skills: strings only, trimmed, deduped
     * case-insensitively, capped so a malformed client payload
     * cannot bloat the prompt or the stored plan.
     */
    const cleanFocusSkills = Array.isArray(focusSkills)
      ? [
          ...new Map(
            focusSkills
              .filter((skill) => typeof skill === "string")
              .map((skill) => skill.trim().slice(0, 80))
              .filter(Boolean)
              .map((skill) => [skill.toLowerCase(), skill])
          ).values(),
        ].slice(0, 12)
      : [];

    // Each generation gets a unique id. The background job below
    // only writes if this id is still the latest — if another
    // generation started meanwhile, the stale job's update
    // matches nothing and is ignored.
    const generationId =
      Date.now().toString(36) + Math.random().toString(36).slice(2, 10);

    // Mark the plan as generating and return at once. The old
    // days stay in the document until the new plan replaces them.
    await StudyPlan.findOneAndUpdate(
      { user: userId },
      {
        user: userId,
        company: company.trim(),
        role: role.trim(),
        interviewDate,
        level,
        focusSkills: cleanFocusSkills,
        status: "generating",
        error: "",
        generationId,
      },
      { upsert: true, new: true }
    );

    res.json({ success: true, status: "generating" });

    // Background generation — runs after the response is sent.
    generateStudyPlanAI({
      company: company.trim(),
      role: role.trim(),
      level,
      dsaSolved,
      dsaTotal: DSA_TOTAL,
      avgScore,
      interviews,
      weakTopics,
      strongTopics,
      focusSkills: cleanFocusSkills,
      days: planDays,
      interviewDate,
    })
      .then(async (aiPlan) => {
        // Dates are filled in here, one day at a time from tomorrow.
        const days = (aiPlan.days || [])
          .slice(0, planDays)
          .map((item, index) => ({
            day: index + 1,
            date: formatDay(todayMs + (index + 1) * 24 * 60 * 60 * 1000),
            topic: item.topic || "Practice",
            tasks: Array.isArray(item.tasks) ? item.tasks : [],
            hours: Number(item.hours) || 2,
            completed: false,
          }));

        // Only the latest generation may write. If another
        // generation started meanwhile, this filter matches
        // nothing and the stale result is dropped.
        await StudyPlan.findOneAndUpdate(
          { user: userId, generationId },
          {
            summary: aiPlan.summary || "",
            days,
            status: "ready",
            error: "",
          },
          { new: true }
        );
      })
      .catch(async (err) => {
        console.error("Study plan generation failed:", err);

        await StudyPlan.findOneAndUpdate(
          { user: userId, generationId },
          {
            status: "failed",
            error:
              err.message || "The plan could not be generated. Try again.",
          },
          { new: true }
        );
      });
  } catch (err) {
    console.error(err);

    // If headers are already sent (response went out), there is
    // nothing left to answer — the background job reports its
    // own failure to the document instead.
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: err.message || "Could not generate the study plan.",
      });
    }
  }
};

// GET /api/study-plan/:userId
export const getStudyPlan = async (req, res) => {
  try {
    const plan = await StudyPlan.findOne({ user: req.params.userId });

    // A generation stuck for over 5 minutes (e.g. the server
    // restarted mid-generation) is treated as failed, so the
    // page stops polling and offers a retry instead of waiting
    // forever.
    if (
      plan &&
      plan.status === "generating" &&
      Date.now() - new Date(plan.updatedAt).getTime() > 5 * 60 * 1000
    ) {
      plan.status = "failed";
      plan.error = "Generation took too long — please try again.";
      await plan.save();
    }

    res.json({ success: true, plan: plan || null });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      success: false,
      message: "Could not load the study plan.",
    });
  }
};

// PATCH /api/study-plan/:planId/day/:dayIndex
// Body: { completed: true/false }
export const toggleDay = async (req, res) => {
  try {
    const { planId, dayIndex } = req.params;
    const { completed } = req.body;

    const plan = await StudyPlan.findById(planId);

    if (!plan || String(plan.user) !== req.userId) {
      return res.status(404).json({
        success: false,
        message: "Study plan not found.",
      });
    }

    const index = Number(dayIndex);

    if (!plan.days[index]) {
      return res.status(404).json({
        success: false,
        message: "Day not found.",
      });
    }

    plan.days[index].completed = Boolean(completed);
    await plan.save();

    res.json({ success: true, plan });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      success: false,
      message: "Could not update the day.",
    });
  }
};
