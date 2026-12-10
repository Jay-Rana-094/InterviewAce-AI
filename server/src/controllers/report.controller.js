import Interview from "../models/Interview.js";
import UserProgress from "../models/userProgress.model.js";

export const getReport = async (req, res) => {
  try {
    const { userId } = req.params;

    const interviews = await Interview.countDocuments({
      user: userId,
      status: "completed",
    });

    const progress = await UserProgress.findOne({ userId });

    if (!progress) {
      return res.json({
        readiness: 0,
        interviews,
        successRate: 0,
        strengths: [],
        weaknesses: [],
        difficulty: {
          Easy: 0,
          Medium: 0,
          Hard: 0,
        },
        companies: {},
        recommendations: [],
      });
    }

    const solved = progress.solvedProblems;

    // ==========================
    // Topic Analysis
    // ==========================

    const topicMap = {};

    solved.forEach((problem) => {
      topicMap[problem.topic] =
        (topicMap[problem.topic] || 0) + 1;
    });

    const sortedTopics = Object.entries(topicMap).sort(
      (a, b) => b[1] - a[1]
    );

    const strengths = sortedTopics
      .slice(0, 5)
      .map(([topic]) => topic);

    const weaknesses = sortedTopics
      .slice(-5)
      .map(([topic]) => topic);

    // ==========================
    // Difficulty Analysis
    // ==========================

    const difficulty = {
      Easy: 0,
      Medium: 0,
      Hard: 0,
    };

    solved.forEach((problem) => {
      if (difficulty.hasOwnProperty(problem.difficulty)) {
        difficulty[problem.difficulty]++;
      }
    });

    // ==========================
    // Company Analysis
    // ==========================

    const companies = {};

    solved.forEach((problem) => {
      const company = problem.company || "General";

      companies[company] =
        (companies[company] || 0) + 1;
    });

    // ==========================
    // Readiness
    // ==========================

    const readiness = Math.min(
      100,
      solved.length * 5
    );

    const successRate =
      solved.length === 0
        ? 0
        : Math.round(
            ((difficulty.Medium + difficulty.Hard) /
              solved.length) *
              100
          );

    // ==========================
    // AI Recommendations
    // ==========================

    const recommendations = [];

    // Weak Topics

    weaknesses.forEach((topic) => {
      recommendations.push(
        `Practice more ${topic} problems to strengthen your fundamentals.`
      );
    });

    // Difficulty Suggestions

    if (difficulty.Easy < 10) {
      recommendations.push(
        "Solve more Easy problems to build stronger coding fundamentals."
      );
    }

    if (difficulty.Medium < 10) {
      recommendations.push(
        "Increase Medium difficulty practice to improve coding interview performance."
      );
    }

    if (difficulty.Hard < 5) {
      recommendations.push(
        "Challenge yourself with more Hard problems to improve problem-solving skills."
      );
    }

    // Company Recommendation

    const topCompany = Object.entries(companies).sort(
      (a, b) => b[1] - a[1]
    )[0];

    if (topCompany) {
      recommendations.push(
        `Continue practicing ${topCompany[0]} interview questions to strengthen your preparation.`
      );
    } else {
      recommendations.push(
        "Start solving company-specific interview questions."
      );
    }

    // Readiness Recommendation

    if (readiness < 40) {
      recommendations.push(
        "Focus on completing foundational DSA sheets before attempting mock interviews."
      );

    } else if (readiness < 70) {
      recommendations.push(
        "You're making good progress. Start taking timed mock interviews every week."
      );

    } else {
      recommendations.push(
        "Great job! Focus on revision, mock interviews, and company-specific practice."
      );
    }

    // Success Rate Recommendation

    if (successRate < 50) {
      recommendations.push(
        "Improve your Medium and Hard problem-solving accuracy."
      );
    }

    // ==========================

    res.json({
      readiness,
      interviews,
      successRate,
      strengths,
      weaknesses,
      difficulty,
      companies,
      recommendations,
    });

  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: err.message,
    });
  }
};