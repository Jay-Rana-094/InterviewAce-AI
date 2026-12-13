// Shared user-stat computations, extracted from the analytics
// controller so the dashboard, public profile, and reminders all
// use identical formulas. Pure functions only — no DB access here,
// callers pass in the records they already fetched.

const IST_TIMEZONE = "Asia/Kolkata";

// "YYYY-MM-DD" in IST, so a day means the user's day, not UTC's.
export const dayKey = (date) =>
  date.toLocaleDateString("en-CA", { timeZone: IST_TIMEZONE });

export const todayKey = (now = new Date()) => dayKey(now);

// Level from real activity only: Easy solve 1 pt, Medium 2,
// Hard 3, completed interview 10. Bands are cumulative point
// thresholds for Levels 1-10; progress is toward the next level.
const DIFFICULTY_POINTS = { Easy: 1, Medium: 2, Hard: 3 };
const LEVEL_THRESHOLDS = [0, 10, 30, 60, 100, 150, 220, 300, 400, 500];

export const computeLevel = (solvedProblems, completedInterviews) => {
  const points =
    solvedProblems.reduce(
      (sum, problem) => sum + (DIFFICULTY_POINTS[problem.difficulty] || 0),
      0
    ) +
    completedInterviews * 10;

  let levelIndex = 0;
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (points >= LEVEL_THRESHOLDS[i]) levelIndex = i;
  }

  const levelFloor = LEVEL_THRESHOLDS[levelIndex];
  const nextLevelFloor = LEVEL_THRESHOLDS[levelIndex + 1];

  return {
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
};

// Set of IST day keys with any activity: a completed interview or
// a solved problem. Interviews carry completedAt (falling back to
// createdAt); solved problems carry solvedAt.
export const activeDayKeys = (completedInterviews, solvedProblems) => {
  const days = new Set();

  completedInterviews.forEach((interview) => {
    days.add(dayKey(new Date(interview.completedAt || interview.createdAt)));
  });

  solvedProblems.forEach((problem) => {
    days.add(dayKey(new Date(problem.solvedAt)));
  });

  return days;
};

// Streak: count back from today (or yesterday if nothing done today,
// so an unfinished today doesn't break the streak yet).
export const computeStreak = (activeDays, now = new Date()) => {
  let streak = 0;
  const cursor = new Date(now);

  if (!activeDays.has(dayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (activeDays.has(dayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
};
