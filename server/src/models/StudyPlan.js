import mongoose from "mongoose";

// One active preparation roadmap per user. The plan is generated
// from the user's real prep data (weak DSA topics, interview
// average, solved count) and their target company, role and
// interview date. Days can be ticked off as completed, so the
// page doubles as a progress tracker.
const studyPlanDaySchema = new mongoose.Schema(
  {
    day: {
      type: Number,
      required: true,
    },
    date: {
      type: String,
      required: true,
    },
    topic: {
      type: String,
      required: true,
    },
    tasks: {
      type: [String],
      default: [],
    },
    hours: {
      type: Number,
      default: 2,
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false }
);

const studyPlanSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    company: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      required: true,
    },
    interviewDate: {
      type: String,
      required: true,
    },
    level: {
      type: String,
      required: true,
    },
    summary: {
      type: String,
      default: "",
    },
    // Resume skill gaps carried over from the NLP dashboard
    // ("Build study plan for my gaps"). Empty for plans generated
    // directly from this page; when present, generation targets
    // these skills alongside the measured weak DSA topics.
    focusSkills: {
      type: [String],
      default: [],
    },
    // Generation runs in the background (the AI can take longer
    // than Nginx's 60s proxy timeout), so the page polls this
    // status until the plan is ready.
    status: {
      type: String,
      enum: ["generating", "ready", "failed"],
      default: "ready",
    },
    error: {
      type: String,
      default: "",
    },
    // Identifies the latest generation. If two generations run
    // at once, only the newest one's background job may write
    // its days — a slower, stale job's update is ignored, so
    // the plan can never mix one generation's header with
    // another's days.
    generationId: {
      type: String,
      default: "",
    },
    days: {
      type: [studyPlanDaySchema],
      default: [],
    },
  },
  { timestamps: true }
);

const StudyPlan = mongoose.model("StudyPlan", studyPlanSchema);

export default StudyPlan;
