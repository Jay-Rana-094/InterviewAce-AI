import UserProgress from "../models/userProgress.model.js";
import User from "../models/User.js";

export const getRecentActivity = async (req, res) => {
  try {
    const { userId } = req.params;

    const progress = await UserProgress.findOne({ userId });

    if (!progress) {
      return res.json([]);
    }

    const recent = [...progress.solvedProblems]
      .sort(
        (a, b) =>
          new Date(b.solvedAt) - new Date(a.solvedAt)
      )
      .slice(0, 8);

    res.json(recent);

  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: err.message,
    });
  }
};

export const getProfile = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId).select(
      "name email targetCompany preferredLanguage weeklyGoal createdAt"
    );

    res.json(user);

  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { userId } = req.params;

    const {
      name,
      targetCompany,
      preferredLanguage,
      weeklyGoal,
    } = req.body;

    const user = await User.findByIdAndUpdate(
      userId,
      {
        name,
        targetCompany,
        preferredLanguage,
        weeklyGoal,
      },
      {
        new: true,
      }
    ).select(
      "name email targetCompany preferredLanguage weeklyGoal createdAt"
    );

    res.json(user);

  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};