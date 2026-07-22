import UserProgress from "../models/userProgress.model.js";

const COMPANY_TOTALS = {
  Amazon: 120,
  Google: 95,
  Microsoft: 80,
  Adobe: 60,
  Uber: 55,
  Walmart: 45,
  Goldman: 40,
  Atlassian: 35,
  Netflix: 50,
  Meta: 100,
};

export const getCompanyProgress = async (req, res) => {
  try {
    const { userId } = req.params;

    const progress = await UserProgress.findOne({ userId });

    if (!progress) {
      return res.json([]);
    }

    const map = {};

    progress.solvedProblems.forEach((problem) => {
      const company = problem.company || "General";

      if (!map[company]) map[company] = 0;

      map[company]++;
    });

    const analytics = Object.entries(COMPANY_TOTALS).map(
      ([company, total]) => {
        const solved = map[company] || 0;

        return {
          company,
          solved,
          total,
          percentage: Math.round((solved / total) * 100),
        };
      }
    );

    analytics.sort((a, b) => b.solved - a.solved);

    res.json(analytics);

  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};