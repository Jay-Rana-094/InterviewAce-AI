import mongoose from "mongoose";
import UserProgress from "../models/userProgress.model.js";
import companyCatalog from "../data/companyCatalog.js";

// GET /api/companies/packs/:userId
// Every company pack with its question counts by difficulty and
// the user's real progress in it. Solved/attempted come from
// UserProgress entries tagged with that company (solving from a
// company page attributes the solve to that company; older solves
// recorded as "General" simply don't count toward any pack).
// Sorted by question count, largest pack first.
export const getCompanyPacks = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid userId." });
    }

    const progress = await UserProgress.findOne({ userId })
      .select("solvedProblems")
      .lean();

    const solvedByCompany = new Map();
    (progress?.solvedProblems || []).forEach((problem) => {
      const key = (problem.company || "").trim().toLowerCase();
      if (!key || key === "general") return;

      const entry = solvedByCompany.get(key) || { solved: 0, attempts: 0 };
      entry.solved += 1;
      entry.attempts += problem.attempts || 1;
      solvedByCompany.set(key, entry);
    });

    const packs = companyCatalog
      .map((company) => {
        const user = solvedByCompany.get(company.name.toLowerCase()) || {
          solved: 0,
          attempts: 0,
        };

        return {
          name: company.name,
          slug: company.slug,
          logo: company.logo,
          totalQuestions: company.questions,
          difficulty: {
            easy: company.easy,
            medium: company.medium,
            hard: company.hard,
          },
          solved: user.solved,
          attempts: user.attempts,
          progressPercent:
            company.questions > 0
              ? Math.min(
                  100,
                  Math.round((user.solved / company.questions) * 100)
                )
              : 0,
        };
      })
      .sort((a, b) => b.totalQuestions - a.totalQuestions);

    res.json({
      success: true,
      totalCompanies: packs.length,
      totalQuestions: packs.reduce(
        (sum, pack) => sum + pack.totalQuestions,
        0
      ),
      packs,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};
