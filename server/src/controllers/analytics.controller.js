import Interview from "../models/Interview.js";
import UserProgress from "../models/userProgress.model.js";

const IST_TIMEZONE = "Asia/Kolkata";

// "YYYY-MM-DD" in IST, so a day means Jay's day, not UTC's.
const dayKey = (date) =>
  date.toLocaleDateString("en-CA", { timeZone: IST_TIMEZONE });

export const getDashboardStats = async (req, res) => {
  try {
    const { userId } = req.params;

    const completed = await Interview.find({
      user: userId,
      status: "completed",
    })
      .select("overallScore completedAt createdAt")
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

    const progress = await UserProgress.findOne({ userId })
      .select("solvedProblems")
      .lean();

    const solved = progress?.solvedProblems || [];
    const dsaSolved = solved.length;

    // Days with any activity: a completed interview or a solved problem.
    const activeDays = new Set();

    completed.forEach((interview) => {
      activeDays.add(
        dayKey(new Date(interview.completedAt || interview.createdAt))
      );
    });

    solved.forEach((problem) => {
      activeDays.add(dayKey(new Date(problem.solvedAt)));
    });

    // Streak: count back from today (or yesterday if nothing done today).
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

    // Weekly activity heatmap: 5 rows (Mon–Fri) x 7 columns (last 7 weeks),
    // each cell counts solved problems + completed interviews that day (max 4).
    const dayCounts = new Map();

    const addActivity = (date) => {
      const key = dayKey(new Date(date));
      dayCounts.set(key, (dayCounts.get(key) || 0) + 1);
    };

    completed.forEach((interview) =>
      addActivity(interview.completedAt || interview.createdAt)
    );
    solved.forEach((problem) => addActivity(problem.solvedAt));

    const istParts = new Date()
      .toLocaleDateString("en-CA", { timeZone: IST_TIMEZONE })
      .split("-")
      .map(Number);
    const istToday = new Date(
      Date.UTC(istParts[0], istParts[1] - 1, istParts[2])
    );
    const monday = new Date(istToday);
    monday.setUTCDate(
      monday.getUTCDate() - ((istToday.getUTCDay() + 6) % 7)
    );

    const weeklyActivity = [];

    for (let row = 0; row < 5; row++) {
      const week = [];

      for (let col = 0; col < 7; col++) {
        const cell = new Date(monday);
        cell.setUTCDate(cell.getUTCDate() + (col - 6) * 7 + row);

        week.push(Math.min(4, dayCounts.get(dayKey(cell)) || 0));
      }

      weeklyActivity.push(week);
    }

    res.json({
      interviews,
      dsaSolved,
      averageScore,
      streak,
      todayInterviews,
      dailyGoal: 2,
      weeklyActivity,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: err.message,
    });
  }
};

const TOPIC_TOTALS = {
  Arrays: 20,
  Strings: 18,
  "Linked List": 15,
  Trees: 22,
  Graphs: 18,
  DP: 25,
  Heap: 10,
  Stack: 10,
  Queue: 8,
  Greedy: 12,
  BinarySearch: 10,
};

export const getTopicMastery = async (req, res) => {
  try {
    const { userId } = req.params;

    const progress = await UserProgress.findOne({ userId });

    if (!progress) {
      return res.json([]);
    }

    const topicSolved = {};

    progress.solvedProblems.forEach((problem) => {
      topicSolved[problem.topic] =
        (topicSolved[problem.topic] || 0) + 1;
    });

    const mastery = Object.keys(TOPIC_TOTALS).map((topic) => {
      const solved = topicSolved[topic] || 0;

      const total = TOPIC_TOTALS[topic];

      return {
        topic,
        solved,
        total,
        percentage: Math.round((solved / total) * 100),
      };
    });

    res.json(mastery);

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: err.message,
    });

  }
};