import mongoose from "mongoose";
import Interview from "../models/Interview.js";
import UserProgress from "../models/userProgress.model.js";
import StudyPlan from "../models/StudyPlan.js";
import Resume from "../models/Resume.js";
import { computeReminders } from "../utils/reminders.js";
import {
  todayKey,
  activeDayKeys,
  computeStreak,
} from "../utils/userStats.js";

// GET /api/reminders/:userId
// In-app reminders computed from real records only (see
// utils/reminders.js for the rules). Empty list when nothing
// applies — never fake nudges.
export const getReminders = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid userId." });
    }

    const [completed, progress, studyPlan, resume] = await Promise.all([
      Interview.find({ user: userId, status: "completed" })
        .select("completedAt createdAt")
        .lean(),
      UserProgress.findOne({ userId }).select("solvedProblems").lean(),
      StudyPlan.findOne({ user: userId })
        .select("status days")
        .lean(),
      Resume.findOne({ user: userId })
        .sort({ uploadedAt: -1 })
        .select("missingKeywords")
        .lean(),
    ]);

    const solved = progress?.solvedProblems || [];
    const activeDays = activeDayKeys(completed, solved);
    const today = todayKey();

    const reminders = computeReminders({
      today,
      activeToday: activeDays.has(today),
      streak: computeStreak(activeDays),
      studyPlan,
      hasResume: Boolean(resume),
      missingKeywords: resume?.missingKeywords || [],
    });

    res.json({ success: true, reminders });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};
