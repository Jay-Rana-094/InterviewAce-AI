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
// Body: { userId, company, role, interviewDate: "YYYY-MM-DD" }
// Loads the user's real weak topics and interview average, asks
// the AI for a day-by-day plan, and saves it (one active plan
// per user).
export const generateStudyPlan = async (req, res) => {
  try {
    const { userId, company, role, interviewDate } = req.body;

    if (!userId || !company || !role || !interviewDate) {
      return res.status(400).json({
        success: false,
        message: "Company, role and interview date are required.",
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
    }).lean();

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

    const aiPlan = await generateStudyPlanAI({
      company: company.trim(),
      role: role.trim(),
      level,
      dsaSolved,
      dsaTotal: DSA_TOTAL,
      avgScore,
      interviews,
      weakTopics,
      strongTopics,
      days: planDays,
      interviewDate,
    });

    // Dates are filled in here, one day at a time from tomorrow.
    const days = (aiPlan.days || []).slice(0, planDays).map((item, index) => ({
      day: index + 1,
      date: formatDay(todayMs + (index + 1) * 24 * 60 * 60 * 1000),
      topic: item.topic || "Practice",
      tasks: Array.isArray(item.tasks) ? item.tasks : [],
      hours: Number(item.hours) || 2,
      completed: false,
    }));

    const plan = await StudyPlan.findOneAndUpdate(
      { user: userId },
      {
        user: userId,
        company: company.trim(),
        role: role.trim(),
        interviewDate,
        level,
        summary: aiPlan.summary || "",
        days,
      },
      { upsert: true, new: true }
    );

    res.json({ success: true, plan });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      success: false,
      message: err.message || "Could not generate the study plan.",
    });
  }
};

// GET /api/study-plan/:userId
export const getStudyPlan = async (req, res) => {
  try {
    const plan = await StudyPlan.findOne({ user: req.params.userId }).lean();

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

    if (!plan) {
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
