import Interview from "../models/Interview.js";
import UserProgress from "../models/userProgress.model.js";
import User from "../models/User.js";
import { chatWithCoach } from "../services/ai.service.js";

const IST_TIMEZONE = "Asia/Kolkata";

const dayKey = (date) =>
  date.toLocaleDateString("en-CA", { timeZone: IST_TIMEZONE });

const DIFFICULTY_WEIGHT = {
  Easy: 1,
  Medium: 2,
  Hard: 3,
};

const DAILY_GOAL = 2;

// POST /api/coach/chat
// Body: { userId, message, history: [{ role, content }] }
// Loads the user's real prep data, gives it to the AI Coach as
// context, and returns the coach's reply.
export const coachChat = async (req, res) => {
  try {
    const { userId, message, history } = req.body;

    if (!userId || !message || !message.trim()) {
      return res.status(400).json({
        message: "userId and a non-empty message are required.",
      });
    }

    const user = await User.findById(userId).select("name").lean();

    const completed = await Interview.find({
      user: userId,
      status: "completed",
    })
      .select(
        "overallScore completedAt createdAt company role communication technicalKnowledge problemSolving confidence"
      )
      .lean();

    const interviews = completed.length;

    const averageScore =
      interviews === 0
        ? 0
        : Math.round(
            completed.reduce(
              (sum, interview) => sum + (interview.overallScore || 0),
              0
            ) / interviews
          );

    const avgSkill = (field) =>
      interviews === 0
        ? null
        : Math.round(
            completed.reduce(
              (sum, interview) => sum + (interview[field] || 0),
              0
            ) / interviews
          );

    const progress = await UserProgress.findOne({ userId })
      .select("solvedProblems")
      .lean();

    const solved = progress?.solvedProblems || [];
    const dsaSolved = solved.length;

    // Streak (same definition as the dashboard: consecutive IST days
    // with a completed interview or a solved problem).
    const activeDays = new Set();

    completed.forEach((interview) => {
      activeDays.add(
        dayKey(new Date(interview.completedAt || interview.createdAt))
      );
    });

    solved.forEach((problem) => {
      activeDays.add(dayKey(new Date(problem.solvedAt)));
    });

    let streak = 0;
    const cursor = new Date();

    if (!activeDays.has(dayKey(cursor))) {
      cursor.setDate(cursor.getDate() - 1);
    }

    while (activeDays.has(dayKey(cursor))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    const todayKey = dayKey(new Date());

    const todayInterviews = completed.filter(
      (interview) =>
        dayKey(new Date(interview.completedAt || interview.createdAt)) ===
        todayKey
    ).length;

    // Per-topic DSA performance: difficulty-weighted solves / attempts.
    const topicStatsMap = {};
    const difficulty = { Easy: 0, Medium: 0, Hard: 0 };

    solved.forEach((problem) => {
      const weight = DIFFICULTY_WEIGHT[problem.difficulty] || 1;
      const attempts = Math.max(1, problem.attempts || 1);
      const topic =
        problem.topic === "Dynamic Programming" ? "DP" : problem.topic;

      if (!topicStatsMap[topic]) {
        topicStatsMap[topic] = {
          topic,
          solves: 0,
          totalWeight: 0,
          totalAttempts: 0,
        };
      }

      const stat = topicStatsMap[topic];
      stat.solves += 1;
      stat.totalWeight += weight;
      stat.totalAttempts += attempts;

      if (difficulty.hasOwnProperty(problem.difficulty)) {
        difficulty[problem.difficulty]++;
      }
    });

    const topicStats = Object.values(topicStatsMap)
      .map((stat) => ({
        ...stat,
        score: stat.totalWeight / stat.totalAttempts,
        avgAttempts: stat.totalAttempts / stat.solves,
      }))
      .sort((a, b) => b.score - a.score);

    const strongestTopic = topicStats[0] || null;
    const weakestTopic =
      topicStats.length > 1
        ? topicStats[topicStats.length - 1]
        : null;

    const topicLines = topicStats.map(
      (stat) =>
        `- ${stat.topic}: ${stat.solves} solved, ` +
        `avg ${stat.avgAttempts.toFixed(1)} attempts per problem`
    );

    const recentInterviews = [...completed]
      .sort(
        (a, b) =>
          new Date(b.completedAt || b.createdAt) -
          new Date(a.completedAt || a.createdAt)
      )
      .slice(0, 3)
      .map(
        (interview) =>
          `- ${interview.company} (${interview.role}): ` +
          `${interview.overallScore || 0}%`
      );

    const context = [
      `Name: ${user?.name || "the user"}.`,
      `Mock interviews completed: ${interviews}.`,
      `Average interview score: ${averageScore}%${
        interviews === 0 ? " (no interviews yet)" : ""
      }.`,
      `Interview skill averages (0-100): communication ${
        avgSkill("communication") ?? "not measured yet"
      }, technical knowledge ${
        avgSkill("technicalKnowledge") ?? "not measured yet"
      }, problem solving ${
        avgSkill("problemSolving") ?? "not measured yet"
      }, confidence ${avgSkill("confidence") ?? "not measured yet"}.`,
      `DSA problems solved: ${dsaSolved} (Easy ${difficulty.Easy}, Medium ${difficulty.Medium}, Hard ${difficulty.Hard}).`,
      `Current streak: ${streak} day${streak === 1 ? "" : "s"}.`,
      `Interviews done today: ${todayInterviews} of the daily goal of ${DAILY_GOAL}.`,
      topicLines.length > 0
        ? `DSA topics by performance (strongest first):\n${topicLines.join(
            "\n"
          )}`
        : "No DSA topics solved yet.",
      strongestTopic
        ? `Strongest topic: ${strongestTopic.topic}.`
        : "",
      weakestTopic
        ? `Weakest topic: ${weakestTopic.topic} (avg ${weakestTopic.avgAttempts.toFixed(
            1
          )} attempts per problem).`
        : "",
      recentInterviews.length > 0
        ? `Recent interviews:\n${recentInterviews.join("\n")}`
        : "No interviews taken yet.",
    ]
      .filter(Boolean)
      .join("\n");

    // Keep only the recent conversation so the prompt stays small.
    const safeHistory = Array.isArray(history)
      ? history.slice(-10)
      : [];

    const reply = await chatWithCoach({
      context,
      history: safeHistory,
      question: message.trim(),
    });

    res.json({ reply });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: err.message || "The coach could not answer right now.",
    });
  }
};
