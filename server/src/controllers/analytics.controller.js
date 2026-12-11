import Interview from "../models/Interview.js";
import UserProgress from "../models/userProgress.model.js";

const IST_TIMEZONE = "Asia/Kolkata";

// "YYYY-MM-DD" in IST, so a day means Jay's day, not UTC's.
const dayKey = (date) =>
  date.toLocaleDateString("en-CA", { timeZone: IST_TIMEZONE });

// Canonical DSA curriculum totals (same source as topic mastery).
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

const DSA_TOTAL = Object.values(TOPIC_TOTALS).reduce(
  (sum, total) => sum + total,
  0
);

export const getDashboardStats = async (req, res) => {
  try {
    const { userId } = req.params;

    const completed = await Interview.find({
      user: userId,
      status: "completed",
    })
      .select(
        "overallScore completedAt createdAt company role communication problemSolving"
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

    const progress = await UserProgress.findOne({ userId })
      .select("solvedProblems")
      .lean();

    const solved = progress?.solvedProblems || [];
    const dsaSolved = solved.length;

    // Level from real activity only: Easy solve 1 pt, Medium 2,
    // Hard 3, completed interview 10. Bands are cumulative point
    // thresholds for Levels 1-10; the bar is progress to the
    // next level. Nothing here is hardcoded per user.
    const DIFFICULTY_POINTS = { Easy: 1, Medium: 2, Hard: 3 };
    const LEVEL_THRESHOLDS = [0, 10, 30, 60, 100, 150, 220, 300, 400, 500];

    const points =
      solved.reduce(
        (sum, problem) =>
          sum + (DIFFICULTY_POINTS[problem.difficulty] || 0),
        0
      ) +
      interviews * 10;

    let levelIndex = 0;
    for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
      if (points >= LEVEL_THRESHOLDS[i]) levelIndex = i;
    }

    const levelFloor = LEVEL_THRESHOLDS[levelIndex];
    const nextLevelFloor = LEVEL_THRESHOLDS[levelIndex + 1];
    const level = {
      level: levelIndex + 1,
      points,
      pointsToNextLevel:
        nextLevelFloor === undefined ? 0 : nextLevelFloor - points,
      progress:
        nextLevelFloor === undefined
          ? 100
          : Math.round(
              ((points - levelFloor) / (nextLevelFloor - levelFloor)) * 100
            ),
    };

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

    // ==========================
    // Weekly interview scores
    // ==========================
    // Average overallScore per IST day for the last 7 days (oldest first).
    // Days with no interview are null, not 0 — there is no score to show.
    const scoresByDay = new Map();

    completed.forEach((interview) => {
      const key = dayKey(
        new Date(interview.completedAt || interview.createdAt)
      );
      const entry = scoresByDay.get(key) || { total: 0, count: 0 };
      entry.total += interview.overallScore || 0;
      entry.count += 1;
      scoresByDay.set(key, entry);
    });

    const weeklyScores = [];

    for (let offset = 6; offset >= 0; offset--) {
      const day = new Date(istToday);
      day.setUTCDate(day.getUTCDate() - offset);

      const key = dayKey(day);
      const entry = scoresByDay.get(key);

      weeklyScores.push({
        day: day.toLocaleDateString("en-US", {
          weekday: "short",
          timeZone: IST_TIMEZONE,
        }),
        score: entry ? Math.round(entry.total / entry.count) : null,
      });
    }

    // ==========================
    // Skill progress (real data only)
    // ==========================
    // DSA = solved problems against the curriculum total. Communication
    // and Problem Solving = average interview skill scores (0-100), or
    // null when no interview has measured them yet. System Design has
    // no data source anywhere in the app, so it is not reported at all.
    const avgSkill = (field) =>
      interviews === 0
        ? null
        : Math.round(
            completed.reduce(
              (sum, interview) => sum + (interview[field] || 0),
              0
            ) / interviews
          );

    const skillProgress = {
      dsa: Math.round((dsaSolved / DSA_TOTAL) * 100),
      communication: avgSkill("communication"),
      problemSolving: avgSkill("problemSolving"),
    };

    // ==========================
    // Recent activity (merged, newest first)
    // ==========================
    const recentActivity = [
      ...completed.map((interview) => ({
        type: "interview",
        title: `Completed ${interview.company} interview`,
        subtitle: interview.role,
        date: new Date(
          interview.completedAt || interview.createdAt
        ).toISOString(),
        score: interview.overallScore || 0,
      })),
      ...solved.map((problem) => ({
        type: "problem",
        title: `Solved ${problem.title}`,
        subtitle: `${problem.topic} • ${problem.difficulty}`,
        date: new Date(problem.solvedAt).toISOString(),
        score: null,
      })),
    ]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);

    // ==========================
    // Recent interviews (newest first)
    // ==========================
    const recentInterviews = [...completed]
      .sort(
        (a, b) =>
          new Date(b.completedAt || b.createdAt) -
          new Date(a.completedAt || a.createdAt)
      )
      .slice(0, 3)
      .map((interview) => ({
        company: interview.company,
        role: interview.role,
        overallScore: interview.overallScore || 0,
        completedAt: new Date(
          interview.completedAt || interview.createdAt
        ).toISOString(),
      }));

    // ==========================
    // Last solved problem + its topic progress
    // ==========================
    const lastSolvedProblem = [...solved].sort(
      (a, b) => new Date(b.solvedAt) - new Date(a.solvedAt)
    )[0];

    const lastSolved = lastSolvedProblem
      ? {
          title: lastSolvedProblem.title,
          topic: lastSolvedProblem.topic,
          solvedAt: new Date(lastSolvedProblem.solvedAt).toISOString(),
          topicSolved: solved.filter(
            (problem) => problem.topic === lastSolvedProblem.topic
          ).length,
          topicTotal:
            TOPIC_TOTALS[lastSolvedProblem.topic] ||
            solved.filter(
              (problem) => problem.topic === lastSolvedProblem.topic
            ).length,
        }
      : null;

    // Problem ids the user has solved (workspace stores them as strings),
    // so the DSA problem lists can show real solved ticks.
    const solvedProblemIds = solved.map((problem) =>
      String(problem.problemId)
    );

    res.json({
      interviews,
      dsaSolved,
      averageScore,
      streak,
      level,
      todayInterviews,
      dailyGoal: 2,
      weeklyActivity,
      weeklyScores,
      skillProgress,
      recentActivity,
      recentInterviews,
      lastSolved,
      solvedProblemIds,
      dsaTotal: DSA_TOTAL,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: err.message,
    });
  }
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
      // Older records may store "Dynamic Programming"; the curriculum
      // name is "DP", so normalize to keep counts in one bucket.
      const topic =
        problem.topic === "Dynamic Programming" ? "DP" : problem.topic;
      topicSolved[topic] = (topicSolved[topic] || 0) + 1;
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
