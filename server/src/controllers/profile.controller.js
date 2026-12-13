import mongoose from "mongoose";
import UserProgress from "../models/userProgress.model.js";
import User from "../models/User.js";
import Interview from "../models/Interview.js";
import Resume from "../models/Resume.js";
import { validateUsername } from "../utils/username.js";
import {
  computeLevel,
  activeDayKeys,
  computeStreak,
} from "../utils/userStats.js";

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
      "name email avatar targetCompany preferredLanguage weeklyGoal createdAt username profilePublic"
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
      "name email avatar targetCompany preferredLanguage weeklyGoal createdAt username profilePublic"
    );

    res.json(user);

  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};
// ==========================
// Shareable public profile
// ==========================

// POST /api/profile/claim { userId, username }
// Claims (or changes) the user's public username. 409 when
// another user already holds it.
export const claimUsername = async (req, res) => {
  try {
    const { userId, username: rawUsername } = req.body;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid userId." });
    }

    const validation = validateUsername(rawUsername);
    if (!validation.ok) {
      return res.status(400).json({ message: validation.message });
    }
    const { username } = validation;

    const holder = await User.findOne({ username }).select("_id").lean();
    if (holder && String(holder._id) !== String(userId)) {
      return res
        .status(409)
        .json({ message: "That username is already taken." });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { username },
      { new: true, runValidators: true }
    ).select("username profilePublic");

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    res.json({
      success: true,
      username: user.username,
      profilePublic: user.profilePublic,
    });
  } catch (err) {
    // Unique-index race: two claims for the same name at once.
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ message: "That username is already taken." });
    }
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// POST /api/profile/visibility { userId, profilePublic }
// Opt-in toggle for the public page. Turning it on requires a
// claimed username first.
export const setProfileVisibility = async (req, res) => {
  try {
    const { userId, profilePublic } = req.body;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid userId." });
    }

    if (typeof profilePublic !== "boolean") {
      return res
        .status(400)
        .json({ message: "profilePublic must be true or false." });
    }

    const user = await User.findById(userId).select(
      "username profilePublic"
    );

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    if (profilePublic && !user.username) {
      return res.status(400).json({
        message: "Claim a username before making your profile public.",
      });
    }

    user.profilePublic = profilePublic;
    await user.save();

    res.json({
      success: true,
      username: user.username || null,
      profilePublic: user.profilePublic,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// GET /api/profile/public/:username
// Public-safe profile only: display name, username, avatar,
// level/points,
// resume headline stats, and practice summary. Never email,
// phone, resume file, or JD data. Not-found and not-public return
// the identical 404 so private usernames can't be probed.
export const getPublicProfile = async (req, res) => {
  try {
    const username = String(req.params.username || "").toLowerCase();

    const user = await User.findOne({ username, profilePublic: true })
      .select("name username avatar")
      .lean();

    if (!user) {
      return res.status(404).json({ message: "Profile not found." });
    }

    const [completed, progress, resume] = await Promise.all([
      Interview.find({ user: user._id, status: "completed" })
        .select("completedAt createdAt")
        .lean(),
      UserProgress.findOne({ userId: user._id })
        .select("solvedProblems")
        .lean(),
      Resume.findOne({ user: user._id })
        .sort({ uploadedAt: -1 })
        .select("atsScore bestFitRole topSkills analyzed")
        .lean(),
    ]);

    const solved = progress?.solvedProblems || [];
    const level = computeLevel(solved, completed.length);
    const streak = computeStreak(activeDayKeys(completed, solved));

    // topSkills entries are { skill, depth, mentions } on NLP
    // analyses; publish names only.
    const topSkills = (resume?.topSkills || [])
      .map((entry) =>
        typeof entry === "string" ? entry : entry?.skill
      )
      .filter(Boolean)
      .slice(0, 8);

    res.json({
      success: true,
      profile: {
        name: user.name,
        username: user.username,
        // Avatar is already a public Cloudinary/Google URL when
        // set (upload + Google auth store it that way). Only
        // expose http(s) values; anything else becomes null and
        // the client renders initials instead.
        avatar:
          typeof user.avatar === "string" &&
          /^https?:\/\//i.test(user.avatar.trim())
            ? user.avatar.trim()
            : null,
        level: level.level,
        points: level.points,
        atsScore:
          resume?.analyzed && typeof resume.atsScore === "number"
            ? resume.atsScore
            : null,
        bestFitRole: resume?.bestFitRole || null,
        topSkills,
        problemsSolved: solved.length,
        interviewsCompleted: completed.length,
        streak,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};
