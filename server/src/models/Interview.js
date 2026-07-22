import mongoose from "mongoose";

const answerSchema = new mongoose.Schema({
  question: String,

  answer: {
    type: String,
    default: "",
  },

  feedback: {
    type: String,
    default: "",
  },

  score: {
    type: Number,
    default: 0,
  },
});

const interviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    company: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      required: true,
    },

    experience: {
      type: String,
      required: true,
    },

    difficulty: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      required: true,
    },

    questions: [answerSchema],

    totalQuestions: Number,

    status: {
      type: String,
      enum: ["pending", "completed"],
      default: "pending",
    },

    totalScore: {
      type: Number,
      default: 0,
    },

    overallScore: {
      type: Number,
      default: 0,
    },

    communication: {
      type: Number,
      default: 0,
    },

    technicalKnowledge: {
      type: Number,
      default: 0,
    },

    problemSolving: {
      type: Number,
      default: 0,
    },

    confidence: {
      type: Number,
      default: 0,
    },

    strengths: {
      type: [String],
      default: [],
    },

    weaknesses: {
      type: [String],
      default: [],
    },

    aiFeedback: {
      type: String,
      default: "",
    },

    completedAt: Date,
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Interview", interviewSchema);