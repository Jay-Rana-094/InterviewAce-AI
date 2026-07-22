import mongoose from "mongoose";

const solvedProblemSchema = new mongoose.Schema(
  {
    problemId: {
      type: String,
      required: true,
    },

    title: {
      type: String,
      required: true,
    },

    topic: {
      type: String,
      required: true,
    },

    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      required: true,
    },

    company: {
      type: String,
      default: "",
    },

    language: {
      type: String,
      default: "cpp",
    },

    attempts: {
      type: Number,
      default: 1,
    },

    solvedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const userProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    solvedProblems: [solvedProblemSchema],
  },
  {
    timestamps: true,
  }
);

export default mongoose.model(
  "UserProgress",
  userProgressSchema
);