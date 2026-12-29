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

  // Accumulated time spent on this question. Time spent on
  // other app pages counts toward the total interview clock,
  // but not toward the individual question.
  elapsedSeconds: {
    type: Number,
    default: 0,
    min: 0,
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
      // "pending" is the legacy in-progress value; new sessions
      // use "in-progress". Both are treated as resumable.
      enum: ["pending", "in-progress", "completed", "abandoned"],
      default: "in-progress",
    },

    currentQuestionIndex: {
      type: Number,
      default: 0,
      min: 0,
    },

    startedAt: {
      type: Date,
      default: Date.now,
    },

    lastActivityAt: {
      type: Date,
      default: Date.now,
    },

    // Total interview clock, checkpointed by progress saves.
    // elapsedSeconds is accumulated up to timerAnchorAt; while
    // active, clients add (now - timerAnchorAt), so navigating
    // to another page does not pause the interview.
    elapsedSeconds: {
      type: Number,
      default: 0,
      min: 0,
    },

    timerAnchorAt: {
      type: Date,
      default: Date.now,
    },

    abandonedAt: Date,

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

/*
 * Every analytics/report/coach/reminders query filters
 * { user, status: "completed" } (Ponytail audit #8) — index
 * that pair so dashboard mounts stop collection-scanning as
 * interview history grows.
 */
interviewSchema.index({ user: 1, status: 1 });

export default mongoose.model("Interview", interviewSchema);