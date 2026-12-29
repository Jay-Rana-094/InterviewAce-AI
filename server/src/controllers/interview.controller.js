import mongoose from "mongoose";
import Interview from "../models/Interview.js";
import {
  ACTIVE_INTERVIEW_STATUSES,
  checkpointInterviewTimer,
  isActiveInterviewStatus,
  isStaleInterview,
  serializeInterview,
} from "../utils/interviewSession.js";

import {
  generateInterviewQuestions,
  evaluateInterview,
} from "../services/ai.service.js";
import {
  getProfileSummary,
  rememberInterview,
} from "../services/memory.service.js";

/* ---------------- CREATE INTERVIEW ---------------- */

export const createInterview = async (req, res) => {
  try {
    const {
      userId,
      company,
      role,
      experience,
      difficulty,
      type,
      questions: providedQuestions,
    } = req.body;

    // Validate before any AI call (Ponytail audit #4): a bad
    // userId or an unbounded questionCount must never burn
    // free-tier quota. Client offers 5/10/15/20 questions.
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid userId.",
      });
    }

    const questionCount = Math.min(
      20,
      Math.max(1, Math.floor(Number(req.body.questionCount)) || 10)
    );

    const capText = (value) =>
      typeof value === "string" ? value.slice(0, 200) : value;

    let questions;

    // Resume-based interviews pass their own questions (built from
    // the resume). Use them as-is and skip AI generation.
    if (Array.isArray(providedQuestions) && providedQuestions.length > 0) {
      questions = providedQuestions.slice(0, 20).map((item) => ({
        question: String(
          typeof item === "string" ? item : item.question || ""
        ).slice(0, 1000),
        answer: "",
        feedback: "",
        score: 0,
      }));
    } else {
      /* SaliMory utilizer: personalize from past sessions. */
      const memoryContext = await getProfileSummary(userId);

      const aiQuestions = await generateInterviewQuestions({
        company: capText(company),
        role: capText(role),
        experience: capText(experience),
        difficulty: capText(difficulty),
        type: capText(type),
        questionCount,
        memoryContext,
      });

      let parsedQuestions;

      try {
        parsedQuestions = JSON.parse(aiQuestions);
      } catch (error) {
        return res.status(500).json({
          success: false,
          message: "AI returned invalid JSON.",
        });
      }

      questions = (Array.isArray(parsedQuestions)
        ? parsedQuestions
        : []
      )
        .slice(0, questionCount)
        .map((item) => ({
          question: String(item.question || "").slice(0, 1000),
          answer: "",
          feedback: "",
          score: 0,
        }));
    }

    // One resumable interview at a time. Starting a new one is
    // an explicit replacement, so any older unfinished session
    // is abandoned instead of competing for the floating timer.
    const now = new Date();
    await Interview.updateMany(
      {
        user: userId,
        status: { $in: ACTIVE_INTERVIEW_STATUSES },
      },
      {
        $set: {
          status: "abandoned",
          abandonedAt: now,
          lastActivityAt: now,
        },
      }
    );

    const interview = await Interview.create({
      user: userId,
      company,
      role,
      experience,
      difficulty,
      type,
      questions,
      totalQuestions: questions.length,
      status: "in-progress",
      currentQuestionIndex: 0,
      startedAt: now,
      lastActivityAt: now,
      elapsedSeconds: 0,
      timerAnchorAt: now,
    });

    res.status(201).json({
      success: true,
      interviewId: interview._id,
      interview: serializeInterview(interview),
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


/* ---------------- ACTIVE SESSION ---------------- */

// GET /api/interview/active/:userId
// The one resumable session for this user, if any. Legacy
// "pending" interviews count as in-progress.
export const getActiveInterview = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid userId.",
      });
    }

    const interview = await Interview.findOne({
      user: userId,
      status: { $in: ACTIVE_INTERVIEW_STATUSES },
    }).sort({ lastActivityAt: -1, updatedAt: -1, createdAt: -1 });

    res.json({
      success: true,
      interview: interview ? serializeInterview(interview) : null,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const loadOwnedInterview = async (id, userId) => {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;

  const interview = await Interview.findById(id);
  if (!interview) return null;
  if (String(interview.user) !== String(userId)) {
    return null;
  }
  return interview;
};

// PATCH /api/interview/:id/progress
// Persists the exact resume point: current question, optional
// draft answer for a question, and per-question elapsed time.
// Also checkpoints the total interview clock.
export const updateInterviewProgress = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      userId,
      currentQuestionIndex,
      questionIndex,
      answer,
      questionElapsedSeconds,
      resumeStale = false,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid userId.",
      });
    }

    const interview = await loadOwnedInterview(id, userId);
    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found.",
      });
    }

    if (!isActiveInterviewStatus(interview.status)) {
      return res.status(409).json({
        success: false,
        message: "This interview is no longer in progress.",
        interview: serializeInterview(interview),
      });
    }

    const totalQuestions =
      interview.totalQuestions || interview.questions.length;
    const nextIndex = Number(currentQuestionIndex);

    if (
      currentQuestionIndex !== undefined &&
      (!Number.isInteger(nextIndex) ||
        nextIndex < 0 ||
        nextIndex >= totalQuestions)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid current question index.",
      });
    }

    const answerIndex = Number(questionIndex);
    if (
      answer !== undefined &&
      (!Number.isInteger(answerIndex) ||
        !interview.questions[answerIndex])
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid question index.",
      });
    }

    const wasStale = isStaleInterview(interview);
    checkpointInterviewTimer(interview, {
      excludeGap: Boolean(resumeStale && wasStale),
    });

    if (currentQuestionIndex !== undefined) {
      interview.currentQuestionIndex = nextIndex;
    }

    if (answer !== undefined) {
      interview.questions[answerIndex].answer = String(
        answer ?? ""
      ).slice(0, 10000);
    }

    const elapsedIndex =
      questionIndex !== undefined ? answerIndex : nextIndex;
    if (
      questionElapsedSeconds !== undefined &&
      Number.isInteger(elapsedIndex) &&
      interview.questions[elapsedIndex]
    ) {
      const elapsed = Math.max(
        0,
        Math.floor(Number(questionElapsedSeconds) || 0)
      );
      interview.questions[elapsedIndex].elapsedSeconds = Math.max(
        interview.questions[elapsedIndex].elapsedSeconds || 0,
        elapsed
      );
    }

    await interview.save();

    res.json({
      success: true,
      interview: serializeInterview(interview),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// POST /api/interview/:id/abandon { userId }
export const abandonInterview = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.body?.userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid userId.",
      });
    }

    const interview = await loadOwnedInterview(
      req.params.id,
      req.body?.userId
    );

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found.",
      });
    }

    if (interview.status === "completed") {
      return res.status(409).json({
        success: false,
        message: "A completed interview cannot be abandoned.",
        interview: serializeInterview(interview),
      });
    }

    if (isActiveInterviewStatus(interview.status)) {
      checkpointInterviewTimer(interview);
      interview.status = "abandoned";
      interview.abandonedAt = new Date();
      interview.lastActivityAt = interview.abandonedAt;
      await interview.save();
    }

    res.json({
      success: true,
      interview: serializeInterview(interview),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/* ---------------- GET INTERVIEW ---------------- */

export const getInterview = async (req, res) => {
  try {
    const interview = await loadOwnedInterview(
      req.params.id,
      req.userId
    );

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found.",
      });
    }

    res.json({
      success: true,
      interview: serializeInterview(interview),
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/* ---------------- SAVE ANSWER ---------------- */

export const saveAnswer = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      userId,
      questionIndex,
      answer,
      currentQuestionIndex,
      questionElapsedSeconds,
    } = req.body;

    const interview = await loadOwnedInterview(id, userId);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found.",
      });
    }

    if (!isActiveInterviewStatus(interview.status)) {
      return res.status(409).json({
        success: false,
        message: "This interview is no longer in progress.",
        interview: serializeInterview(interview),
      });
    }

    if (!interview.questions[questionIndex]) {
      return res.status(400).json({
        success: false,
        message: "Invalid question index.",
      });
    }

    checkpointInterviewTimer(interview);
    interview.questions[questionIndex].answer = String(answer ?? "");

    if (
      Number.isInteger(currentQuestionIndex) &&
      currentQuestionIndex >= 0 &&
      currentQuestionIndex < interview.questions.length
    ) {
      interview.currentQuestionIndex = currentQuestionIndex;
    }

    if (questionElapsedSeconds !== undefined) {
      interview.questions[questionIndex].elapsedSeconds = Math.max(
        interview.questions[questionIndex].elapsedSeconds || 0,
        Math.max(0, Math.floor(Number(questionElapsedSeconds) || 0))
      );
    }

    await interview.save();

    res.json({
      success: true,
      message: "Answer saved successfully.",
      interview: serializeInterview(interview),
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/* ---------------- AI EVALUATION ---------------- */

export const evaluateInterviewController = async (req, res) => {
  try {
    const interview = await loadOwnedInterview(
      req.params.id,
      req.userId
    );

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found.",
      });
    }

    if (interview.status === "completed") {
      return res.json({
        success: true,
        evaluation: {
          overallScore: interview.overallScore,
          communication: interview.communication,
          technicalKnowledge: interview.technicalKnowledge,
          problemSolving: interview.problemSolving,
          confidence: interview.confidence,
          strengths: interview.strengths,
          weaknesses: interview.weaknesses,
          feedback: interview.aiFeedback,
        },
        interview: serializeInterview(interview),
      });
    }

    if (!isActiveInterviewStatus(interview.status)) {
      return res.status(409).json({
        success: false,
        message: "This interview is no longer in progress.",
        interview: serializeInterview(interview),
      });
    }

    /* SaliMory utilizer: judge progress against past sessions. */
    const memoryContext = await getProfileSummary(
      String(interview.user)
    );
    const evaluation = await evaluateInterview(
      interview,
      memoryContext
    );

    interview.overallScore = evaluation.overallScore;
    interview.communication = evaluation.communication;
    interview.technicalKnowledge =
      evaluation.technicalKnowledge;
    interview.problemSolving =
      evaluation.problemSolving;
    interview.confidence = evaluation.confidence;

    interview.strengths = evaluation.strengths;
    interview.weaknesses = evaluation.weaknesses;
    interview.aiFeedback = evaluation.feedback;

    interview.totalScore = evaluation.overallScore;

    checkpointInterviewTimer(interview);
    interview.status = "completed";
    interview.currentQuestionIndex = Math.max(
      0,
      interview.questions.length - 1
    );
    interview.completedAt = new Date();
    interview.lastActivityAt = interview.completedAt;

    await interview.save();

    /* SaliMory critic + booster: remember salient facts.
       Best-effort — never blocks the evaluation response. */
    await rememberInterview(interview, evaluation);

    res.json({
      success: true,
      evaluation,
      interview: serializeInterview(interview),
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};