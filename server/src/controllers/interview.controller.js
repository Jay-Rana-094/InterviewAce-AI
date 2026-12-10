import Interview from "../models/Interview.js";

import {
  generateInterviewQuestions,
  evaluateInterview,
} from "../services/ai.service.js";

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
      questionCount,
      questions: providedQuestions,
    } = req.body;

    let questions;

    // Resume-based interviews pass their own questions (built from
    // the resume). Use them as-is and skip AI generation.
    if (Array.isArray(providedQuestions) && providedQuestions.length > 0) {
      questions = providedQuestions.map((item) => ({
        question: typeof item === "string" ? item : item.question,
        answer: "",
        feedback: "",
        score: 0,
      }));
    } else {
      const aiQuestions = await generateInterviewQuestions({
        company,
        role,
        experience,
        difficulty,
        type,
        questionCount,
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

      questions = parsedQuestions.map((item) => ({
        question: item.question,
        answer: "",
        feedback: "",
        score: 0,
      }));
    }

    const interview = await Interview.create({
      user: userId,
      company,
      role,
      experience,
      difficulty,
      type,
      questions,
      totalQuestions: questions.length,
    });

    res.status(201).json({
      success: true,
      interviewId: interview._id,
      interview,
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
    const interview = await Interview.findById(req.params.id);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found.",
      });
    }

    res.json({
      success: true,
      interview,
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
    const { questionIndex, answer } = req.body;

    const interview = await Interview.findById(id);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found.",
      });
    }

    if (!interview.questions[questionIndex]) {
      return res.status(400).json({
        success: false,
        message: "Invalid question index.",
      });
    }

    interview.questions[questionIndex].answer = answer;

    await interview.save();

    res.json({
      success: true,
      message: "Answer saved successfully.",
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
    const interview = await Interview.findById(req.params.id);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found.",
      });
    }

    const evaluation = await evaluateInterview(interview);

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

    interview.status = "completed";

    interview.completedAt = new Date();

    await interview.save();

    res.json({
      success: true,
      evaluation,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};