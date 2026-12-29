import Interview from "../models/Interview.js";
import UserProgress from "../models/userProgress.model.js";

// Difficulty weights for performance scoring: harder problems count more.
const DIFFICULTY_WEIGHT = {
  Easy: 1,
  Medium: 2,
  Hard: 3,
};

// Interview skill scores stored on each completed interview (all 0-100).
const SKILL_LABELS = {
  communication: "communication",
  technicalKnowledge: "technical knowledge",
  problemSolving: "problem solving",
  confidence: "confidence",
};

export const getReport = async (req, res) => {
  try {
    const { userId } = req.params;

    // ==========================
    // Interview performance
    // ==========================
    // Success Rate is now the average overallScore (0-100) across
    // completed interviews — not a difficulty mix. With no interviews
    // it is 0, because there is no interview performance to measure.

    // Only the score fields below are read — never load full
    // question/answer payloads for aggregates (audit #8).
    const completedInterviews = await Interview.find({
      user: userId,
      status: "completed",
    })
      .select(
        "overallScore communication technicalKnowledge problemSolving confidence"
      )
      .lean();

    const interviews = completedInterviews.length;

    const successRate =
      interviews === 0
        ? 0
        : Math.round(
            completedInterviews.reduce(
              (sum, i) => sum + (i.overallScore || 0),
              0
            ) / interviews
          );

    // Average per-skill scores across completed interviews.
    const skillAverages = {};

    if (interviews > 0) {
      for (const skill of Object.keys(SKILL_LABELS)) {
        skillAverages[skill] = Math.round(
          completedInterviews.reduce(
            (sum, i) => sum + (i[skill] || 0),
            0
          ) / interviews
        );
      }
    }

    const skillEntries = Object.entries(skillAverages);

    const weakestSkill =
      skillEntries.sort((a, b) => a[1] - b[1])[0] || null;

    const strongestSkill =
      [...skillEntries].sort((a, b) => b[1] - a[1])[0] || null;

    const progress = await UserProgress.findOne({ userId })
      .select("solvedProblems")
      .lean();

    const noDsaData = !progress || progress.solvedProblems.length === 0;

    if (noDsaData) {
      return res.json({
        readiness: 0,
        interviews,
        successRate,
        strengths: [],
        weaknesses: [],
        difficulty: {
          Easy: 0,
          Medium: 0,
          Hard: 0,
        },
        companies: {},
        recommendations: buildRecommendations({
          topicStats: [],
          weakestTopic: null,
          strongestTopic: null,
          difficulty: { Easy: 0, Medium: 0, Hard: 0 },
          interviews,
          successRate,
          weakestSkill,
          strongestSkill,
          readiness: 0,
          solvedCount: 0,
        }),
      });
    }

    const solved = progress.solvedProblems;

    // ==========================
    // DSA performance per topic
    // ==========================
    // Performance score = difficulty-weighted solves / attempts.
    // Solving harder problems in fewer attempts scores higher.
    // This is a performance measure, not a solve-count ranking.

    const topicStatsMap = {};

    const difficulty = {
      Easy: 0,
      Medium: 0,
      Hard: 0,
    };

    const companies = {};

    solved.forEach((problem) => {
      const weight = DIFFICULTY_WEIGHT[problem.difficulty] || 1;
      const attempts = Math.max(1, problem.attempts || 1);
      // Older records may store "Dynamic Programming"; normalize to "DP".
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

      const company = problem.company || "General";
      companies[company] = (companies[company] || 0) + 1;
    });

    const topicStats = Object.values(topicStatsMap).map((stat) => ({
      ...stat,
      score: stat.totalWeight / stat.totalAttempts,
      avgAttempts: stat.totalAttempts / stat.solves,
    }));

    const meanScore =
      topicStats.reduce((sum, t) => sum + t.score, 0) /
      topicStats.length;

    // A topic is a strength only when it performs above your own
    // average topic score, and a weakness only when below it — so a
    // topic can never appear in both lists. With a single topic, or
    // when every topic performs equally, both lists stay empty and
    // the page says so honestly instead of guessing.
    const strengths = topicStats
      .filter((t) => t.score > meanScore)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map((t) => t.topic);

    const weaknesses = topicStats
      .filter((t) => t.score < meanScore)
      .sort((a, b) => a.score - b.score)
      .slice(0, 5)
      .map((t) => t.topic);

    const weakestTopic =
      [...topicStats].sort((a, b) => a.score - b.score)[0] || null;

    const strongestTopic =
      [...topicStats].sort((a, b) => b.score - a.score)[0] || null;

    // ==========================
    // Readiness
    // ==========================

    const readiness = Math.min(100, solved.length * 5);

    // ==========================
    // Performance-based recommendations
    // ==========================

    const recommendations = buildRecommendations({
      topicStats,
      weakestTopic,
      strongestTopic,
      difficulty,
      interviews,
      successRate,
      weakestSkill,
      strongestSkill,
      readiness,
      solvedCount: solved.length,
    });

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

// Every recommendation is tied to a measured finding — a weak topic,
// a low interview skill, a difficulty gap, or a missing baseline —
// and quotes the number behind it.
function buildRecommendations({
  topicStats,
  weakestTopic,
  strongestTopic,
  difficulty,
  interviews,
  successRate,
  weakestSkill,
  strongestSkill,
  readiness,
  solvedCount,
}) {
  const recommendations = [];

  if (solvedCount === 0) {
    recommendations.push(
      "Solve your first DSA problem to start building your performance profile."
    );
  }

  if (interviews === 0) {
    recommendations.push(
      "Take your first mock interview — your Success Rate and interview skill scores can't be measured until you do."
    );
  }

  if (weakestSkill && weakestSkill[1] < 70) {
    recommendations.push(
      `Your ${SKILL_LABELS[weakestSkill[0]]} averaged ${
        weakestSkill[1]
      }/100 across your ${interviews} mock interview${
        interviews === 1 ? "" : "s"
      } — your lowest interview skill. Focus your next interview prep on it.`
    );
  }

  if (weakestTopic && topicStats.length > 1) {
    recommendations.push(
      `Your ${weakestTopic.topic} solves took ${weakestTopic.avgAttempts.toFixed(
        1
      )} attempts on average — the most of any topic. Revisit ${
        weakestTopic.topic
      } fundamentals before moving to harder problems.`
    );
  }

  if (strongestTopic && topicStats.length > 1) {
    recommendations.push(
      `${strongestTopic.topic} is your strongest topic right now. Use it as a warm-up, then push into harder problems in your weaker topics.`
    );
  }

  if (solvedCount > 0 && difficulty.Hard === 0) {
    recommendations.push(
      `You haven't solved a Hard problem yet. Try one Hard problem in ${
        strongestTopic ? strongestTopic.topic : "your strongest topic"
      } to test your ceiling.`
    );
  }

  if (solvedCount > 0 && difficulty.Medium === 0) {
    recommendations.push(
      "You haven't solved a Medium problem yet — move up from Easy to start building interview-level depth."
    );
  }

  if (interviews > 0 && successRate < 50) {
    recommendations.push(
      `Your mock interview average is ${successRate}%. Review the AI feedback from your last interview before booking the next one.`
    );
  }

  if (readiness < 40 && solvedCount > 0) {
    recommendations.push(
      "Focus on completing foundational DSA sheets before attempting mock interviews."
    );
  }

  return recommendations.slice(0, 6);
}
