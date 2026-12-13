import fs from "fs";
import path from "path";
import { PDFParse } from "pdf-parse"; import mammoth from "mammoth";

import Resume from "../models/Resume.js";
import {
  analyzeResume,
  generateResumeInterviewPrep,
} from "../services/ai.service.js";
import { analyzeResumeLocal } from "../nlp/index.js";

const extractResumeText = async (file) => {
  const ext = path.extname(file.originalname).toLowerCase();

  // PDF
  if (ext === ".pdf") {
    const dataBuffer = fs.readFileSync(file.path);

    const parser = new PDFParse({
      data: dataBuffer,
    });

    const pdf = await parser.getText();

    return pdf.text;
  }

  // DOCX
  if (ext === ".docx") {
    const result = await mammoth.extractRawText({
      path: file.path,
    });

    return result.value;
  }

  throw new Error("Unsupported file.");
};

/*
 * Run the resume analysis.
 *
 * Primary path is our own dependency-free NLP engine
 * (server/src/nlp) — instant, explainable, no external API. The AI
 * analyzer stays only as a fallback if the local engine ever throws
 * (e.g. unparseable text), tagged engine: "ai-fallback" so the UI can
 * label it honestly. Both paths return the same shape; fields only the
 * local engine produces are null on the fallback path.
 */
const runAnalysis = async (resumeText, jobDescription = "") => {
  try {
    return analyzeResumeLocal(resumeText, jobDescription);
  } catch (localError) {
    console.error(
      "Local NLP analysis failed, falling back to AI:",
      localError.message
    );

    const aiAnalysis = await analyzeResume(resumeText);

    return {
      ...aiAnalysis,
      projectsScore: null,
      toneScore: null,
      readabilityScore: null,
      jdMatch: null,
      /* Phase B explainability fields exist only on the local path. */
      scoreBreakdown: null,
      bulletAnalysis: null,
      predictedCategory: null,
      topSkills: [],
      topKeywords: [],
      timeline: null,
      spellingIssues: [],
      /* Phase C role fit exists only on the local path. */
      roleFit: null,
      bestFitRole: null,
      engine: "ai-fallback",
    };
  }
};

/* Map an analysis result onto the Resume document fields. */
const analysisFields = (analysis) => ({
  atsScore: analysis.atsScore,

  skillsScore: analysis.skillsScore,

  keywordScore: analysis.keywordScore,

  formatScore: analysis.formatScore,

  experienceScore: analysis.experienceScore,

  projectsScore: analysis.projectsScore ?? null,

  matchedKeywords: analysis.matchedKeywords,

  missingKeywords: analysis.missingKeywords,

  strengths: analysis.strengths,

  improvements: analysis.improvements,

  summary: analysis.summary,

  jdMatchScore: analysis.jdMatch ? analysis.jdMatch.score : null,

  jdMatchedKeywords: analysis.jdMatch
    ? analysis.jdMatch.matchedKeywords
    : [],

  jdMissingKeywords: analysis.jdMatch
    ? analysis.jdMatch.missingKeywords
    : [],

  engine: analysis.engine || "",

  /*
   * Phase B explainability + Phase A/C additive fields. Null/empty on
   * the AI-fallback path; the Dashboard hides absent sections.
   */
  scoreBreakdown: analysis.scoreBreakdown ?? null,

  bulletAnalysis: analysis.bulletAnalysis ?? null,

  predictedCategory: analysis.predictedCategory ?? null,

  topSkills: analysis.topSkills ?? [],

  topKeywords: analysis.topKeywords ?? [],

  timeline: analysis.timeline ?? null,

  spellingIssues: analysis.spellingIssues ?? [],

  roleFit: analysis.roleFit ?? null,

  bestFitRole: analysis.bestFitRole ?? null,

  analyzed: true,
});

export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No resume uploaded.",
      });
    }

    // Extract text
    const resumeText = await extractResumeText(req.file);

    // Own-NLP analysis (AI only as fallback). An optional
    // jobDescription in the form data adds a JD match score.
    const analysis = await runAnalysis(
      resumeText,
      req.body.jobDescription || ""
    );

    // Remove old resume if exists
    const existingResume = await Resume.findOne({
      user: req.body.userId,
    });

    if (existingResume) {
      if (fs.existsSync(existingResume.filePath)) {
        fs.unlinkSync(existingResume.filePath);
      }

      await Resume.findByIdAndDelete(existingResume._id);
    }

    // Save new resume
    const resume = await Resume.create({
      user: req.body.userId,

      originalName: req.file.originalname,

      filename: req.file.filename,

      filePath: req.file.path,

      mimeType: req.file.mimetype,

      size: req.file.size,

      ...analysisFields(analysis),
    });

    res.json({
      success: true,

      resume,

      analysis,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,

      message: error.message,
    });
  }
};

export const deleteResume = async (req, res) => {
  try {
    const { filename } = req.params;

    const resume = await Resume.findOne({
      filename,
    });

    if (resume) {
      if (fs.existsSync(resume.filePath)) {
        fs.unlinkSync(resume.filePath);
      }

      await Resume.findByIdAndDelete(resume._id);
    }

    res.json({
      success: true,

      message: "Resume deleted successfully.",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,

      message: "Unable to delete resume.",
    });
  }
};

/*
POST /api/resume/interview-prep
Body: { userId }

Builds resume-based interview prep from the user's already
uploaded resume: extracted skills, projects, weak areas, and
12 interview questions (project, technical, HR) grounded in
what the resume actually says.
*/
export const generateResumePrep = async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "userId is required.",
      });
    }

    const resume = await Resume.findOne({ user: userId });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message:
          "No resume found. Upload your resume from the Dashboard first.",
      });
    }

    if (!fs.existsSync(resume.filePath)) {
      return res.status(404).json({
        success: false,
        message:
          "Your saved resume file is missing. Please upload your resume again from the Dashboard.",
      });
    }

    const resumeText = await extractResumeText({
      originalname: resume.originalName,
      path: resume.filePath,
    });

    const prep = await generateResumeInterviewPrep(resumeText);

    res.json({
      success: true,
      resumeName: resume.originalName,
      prep,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/*
POST /api/resume/jd-match
Body: { userId, jobDescription }

Re-runs the own-NLP analysis on the user's already uploaded resume,
this time matched against a specific job description. Updates the
stored analysis (including the JD match fields) and returns the same
{ success, resume, analysis } shape as the upload endpoint.
*/
export const matchJobDescription = async (req, res) => {
  try {
    const { userId, jobDescription } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "userId is required.",
      });
    }

    if (
      typeof jobDescription !== "string" ||
      jobDescription.trim().length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "jobDescription is required.",
      });
    }

    const resume = await Resume.findOne({ user: userId });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message:
          "No resume found. Upload your resume from the Dashboard first.",
      });
    }

    if (!fs.existsSync(resume.filePath)) {
      return res.status(404).json({
        success: false,
        message:
          "Your saved resume file is missing. Please upload your resume again from the Dashboard.",
      });
    }

    const resumeText = await extractResumeText({
      originalname: resume.originalName,
      path: resume.filePath,
    });

    const analysis = await runAnalysis(resumeText, jobDescription);

    Object.assign(resume, analysisFields(analysis));
    /*
     * Mixed-type paths: Mongoose does not deep-watch them, so mark
     * them modified explicitly to guarantee the explainability fields
     * persist on re-analysis of an existing document.
     */
    for (const path of [
      "scoreBreakdown",
      "bulletAnalysis",
      "predictedCategory",
      "topSkills",
      "topKeywords",
      "timeline",
      "spellingIssues",
      "roleFit",
    ]) {
      resume.markModified(path);
    }
    await resume.save();

    res.json({
      success: true,
      resume,
      analysis,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};