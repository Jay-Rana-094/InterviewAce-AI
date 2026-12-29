import Interview from "../models/Interview.js";
import UserProgress from "../models/userProgress.model.js";
import User from "../models/User.js";
import CoachChat from "../models/CoachChat.js";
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
// Body: { userId, message }
// Loads the user's real prep data and their saved conversation,
// answers as the AI Coach, and saves both messages so the chat
// survives refreshes and logins.
export const coachChat = async (req, res) => {
  try {
    const { userId, message } = req.body;

    if (
      !userId ||
      typeof message !== "string" ||
      !message.trim()
    ) {
      return res.status(400).json({
        message: "userId and a non-empty message are required.",
      });
    }

    if (message.length > 2000) {
      return res.status(400).json({
        message: "Message is too long (2000 characters max).",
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

    // Saved conversation, so the coach remembers earlier messages.
    // Keep only the recent conversation so the prompt stays small.
    const chatDoc = await CoachChat.findOne({ user: userId })
      .select("messages")
      .lean();

    const savedHistory = (chatDoc?.messages || []).slice(-10);

    const reply = await chatWithCoach({
      context,
      history: savedHistory,
      question: message.trim(),
    });

    // Save both messages. Keep the last 50 so the document stays small.
    const newMessages = [
      { role: "user", content: message.trim() },
      { role: "assistant", content: reply },
    ];

    const updated = [...(chatDoc?.messages || []), ...newMessages].slice(
      -50
    );

    await CoachChat.findOneAndUpdate(
      { user: userId },
      { user: userId, messages: updated },
      { upsert: true, new: true }
    );

    res.json({ reply });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: err.message || "The coach could not answer right now.",
    });
  }
};

// GET /api/coach/history/:userId
// Returns the user's saved coach conversation (oldest first).
export const getHistory = async (req, res) => {
  try {
    const { userId } = req.params;

    const chatDoc = await CoachChat.findOne({ user: userId })
      .select("messages")
      .lean();

    res.json({ messages: chatDoc?.messages || [] });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Could not load the chat history.",
    });
  }
};

// DELETE /api/coach/history/:userId
// Deletes the user's saved coach conversation.
export const clearHistory = async (req, res) => {
  try {
    const { userId } = req.params;

    await CoachChat.findOneAndDelete({ user: userId });

    res.json({ message: "Chat history cleared." });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Could not clear the chat history.",
    });
  }
};
