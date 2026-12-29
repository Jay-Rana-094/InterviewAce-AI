import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import { PDFParse } from "pdf-parse"; import mammoth from "mammoth";

import Resume from "../models/Resume.js";
import ResumeHistory from "../models/ResumeHistory.js";
import { buildResumeHistorySnapshot } from "../utils/resumeHistorySnapshot.js";
import SavedJD from "../models/SavedJD.js";
import {
  analyzeResume,
  generateResumeInterviewPrep,
  generateBulletRewrites,
  generateCoverLetter,
} from "../services/ai.service.js";
import {
  buildTemplateRewrites,
  rewritesMatchBullets,
} from "../utils/bulletRewrites.js";
import {
  COVER_LETTER_TONES,
  buildTemplateCoverLetter,
  extractCandidateName,
} from "../utils/coverLetter.js";
import { analyzeResumeLocal } from "../nlp/index.js";
import {
  getProfileSummary,
  rememberResumeAnalysis,
} from "../services/memory.service.js";
import {
  ATS_BENCHMARK,
  benchmarkPercentile,
  livePercentile,
} from "../nlp/data/benchmark.js";

/*
 * Magic-byte check (Ponytail audit #3): the upload filter trusts
 * the client-declared extension/mimetype, so verify the actual
 * file signature before the file is parsed or kept. PDF starts
 * with "%PDF-"; DOCX is a zip and starts with "PK\x03\x04".
 */
const hasValidResumeSignature = (file) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const fd = fs.openSync(file.path, "r");
  try {
    const header = Buffer.alloc(5);
    const bytesRead = fs.readSync(fd, header, 0, 5, 0);
    if (ext === ".pdf") {
      return (
        bytesRead >= 5 &&
        header.toString("latin1") === "%PDF-"
      );
    }
    if (ext === ".docx") {
      return (
        bytesRead >= 4 &&
        header[0] === 0x50 && // P
        header[1] === 0x4b && // K
        header[2] === 0x03 &&
        header[3] === 0x04
      );
    }
    return false;
  } finally {
    fs.closeSync(fd);
  }
};

/*
 * Cap extracted text before it reaches the synchronous NLP engine
 * (Ponytail audit #6): a real resume is a few thousand chars; a
 * pathological PDF/DOCX can extract megabytes and pin the single
 * server process. 60k chars is ~10 dense pages — honest resumes
 * never reach it.
 */
const MAX_EXTRACTED_TEXT_LENGTH = 60000;

const extractResumeText = async (file) => {
  const ext = path.extname(file.originalname).toLowerCase();

  // PDF
  if (ext === ".pdf") {
    const dataBuffer = fs.readFileSync(file.path);

    const parser = new PDFParse({
      data: dataBuffer,
    });

    const pdf = await parser.getText();

    return String(pdf.text || "").slice(0, MAX_EXTRACTED_TEXT_LENGTH);
  }

  // DOCX
  if (ext === ".docx") {
    const result = await mammoth.extractRawText({
      path: file.path,
    });

    return String(result.value || "").slice(0, MAX_EXTRACTED_TEXT_LENGTH);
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
const runAnalysis = async (
  resumeText,
  jobDescription = "",
  userId = ""
) => {
  try {
    return analyzeResumeLocal(resumeText, jobDescription);
  } catch (localError) {
    console.error(
      "Local NLP analysis failed, falling back to AI:",
      localError.message
    );

    /* SaliMory utilizer on the AI-fallback path only; the
       own-NLP engine stays memory-free and deterministic. */
    const memoryContext = await getProfileSummary(userId);
    const aiAnalysis = await analyzeResume(
      resumeText,
      memoryContext
    );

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
      /* Percentile is calibrated to local-engine scores only. */
      percentile: null,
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

  jdSemanticScore: analysis.jdMatch
    ? analysis.jdMatch.semanticScore ?? null
    : null,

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

  percentile: analysis.percentile ?? null,

  analyzed: true,
});

/* ------------------------------------------------------------------ */
/* Phase D persistence helpers                                         */
/* ------------------------------------------------------------------ */

const isValidObjectId = (value) =>
  typeof value === "string" && mongoose.Types.ObjectId.isValid(value);

/*
 * Archive the replaced resume's analysis before upload deletes it.
 * History is valuable, but it must never block a successful upload:
 * a failed archive is logged and the upload continues.
 */
const archiveResumeHistory = async (existingResume) => {
  const snapshot = buildResumeHistorySnapshot(existingResume);
  if (!snapshot) return false;

  try {
    await ResumeHistory.create(snapshot);
    return true;
  } catch (error) {
    console.error("Could not archive resume history:", error.message);
    return false;
  }
};

/* Shape one version point for the history endpoint / chart. */
const shapeVersionPoint = (doc) => {
  if (!doc) return null;

  const plain =
    typeof doc.toObject === "function" ? doc.toObject() : doc;

  return {
    id: plain._id?.toString?.() || plain.id || null,
    filename: plain.filename || "",
    originalName: plain.originalName || plain.filename || "",
    atsScore: plain.atsScore ?? null,
    skillsScore: plain.skillsScore ?? null,
    keywordScore: plain.keywordScore ?? null,
    formatScore: plain.formatScore ?? null,
    experienceScore: plain.experienceScore ?? null,
    projectsScore: plain.projectsScore ?? null,
    jdMatchScore: plain.jdMatchScore ?? null,
    bestFitRole: plain.bestFitRole ?? null,
    engine: plain.engine || "",
    createdAt: plain.uploadedAt || plain.createdAt || null,
  };
};

/*
 * Peer percentile for a local-engine ATS score.
 *
 * Live basis wins once InterviewAce has at least 20 analyzed
 * local-engine resumes: count(atsScore <= current) / total across
 * all users' current Resume documents. Below that, use the bundled
 * public benchmark bands and label the basis honestly. The current
 * resume is saved before this runs, so it is included in the live
 * sample. Percentile failure must never break upload/JD matching,
 * so database errors fall back to the benchmark.
 */
const computePercentile = async (analysis) => {
  if (
    !analysis ||
    analysis.engine !== "interviewace-nlp" ||
    !Number.isFinite(analysis.atsScore)
  ) {
    return null;
  }

  try {
    const liveFilter = {
      analyzed: true,
      engine: "interviewace-nlp",
      atsScore: { $ne: null },
    };

    const total = await Resume.countDocuments(liveFilter);

    if (total >= 20) {
      const countAtOrBelow = await Resume.countDocuments({
        ...liveFilter,
        atsScore: { $lte: analysis.atsScore },
      });

      return {
        value: livePercentile(
          analysis.atsScore,
          total,
          countAtOrBelow
        ),
        basis: "live",
        sampleSize: total,
      };
    }
  } catch (error) {
    console.error(
      "Live percentile lookup failed, using benchmark:",
      error.message
    );
  }

  return {
    value: benchmarkPercentile(analysis.atsScore),
    basis: "benchmark",
    sampleSize: ATS_BENCHMARK.sampleSize,
  };
};

/*
 * Attach percentile to both the response analysis and the stored
 * Resume document. Persistence is best-effort: the computed value
 * still returns to the client if the extra save fails.
 */
const attachPercentile = async (resume, analysis) => {
  const percentile = await computePercentile(analysis);
  analysis.percentile = percentile;

  if (resume) {
    resume.percentile = percentile;
    resume.markModified?.("percentile");

    try {
      await resume.save();
    } catch (error) {
      console.error(
        "Could not persist resume percentile:",
        error.message
      );
    }
  }

  return percentile;
};

const MAX_SAVED_JDS_PER_USER = 50;
const MAX_SAVED_JD_TEXT_LENGTH = 100000;

const cleanShortText = (value, maxLength = 200) =>
  typeof value === "string"
    ? value.trim().slice(0, maxLength)
    : "";

export const uploadResume = async (req, res) => {
  /*
   * Create-then-delete (Ponytail audit #6): the new resume is
   * extracted, analysed and SAVED before the old one is touched,
   * so a failure anywhere leaves the previous resume intact.
   * `savedResume` tracks whether the new document exists yet —
   * the catch block only unlinks the uploaded file while it does
   * not, so a late failure can never delete the live resume file
   * or leak an orphan.
   */
  let savedResume = null;
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No resume uploaded.",
      });
    }

    // Reject spoofed uploads (renamed non-PDF/DOCX) before the
    // file is parsed or kept on disk.
    if (!hasValidResumeSignature(req.file)) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({
        success: false,
        message:
          "That file is not a valid PDF or DOCX resume.",
      });
    }

    // Extract text (capped in extractResumeText)
    const resumeText = await extractResumeText(req.file);

    // Own-NLP analysis (AI only as fallback). An optional
    // jobDescription in the form data adds a JD match score;
    // cap it like saved JDs so NLP input stays bounded.
    const jobDescription =
      typeof req.body.jobDescription === "string"
        ? req.body.jobDescription.slice(
            0,
            MAX_SAVED_JD_TEXT_LENGTH
          )
        : "";
    const analysis = await runAnalysis(
      resumeText,
      jobDescription,
      req.userId
    );

    // Save the new resume FIRST. If this throws, the old resume
    // is still the live one and the catch unlinks the new file.
    const resume = await Resume.create({
      user: req.userId,

      originalName: req.file.originalname,

      filename: req.file.filename,

      filePath: req.file.path,

      mimeType: req.file.mimetype,

      size: req.file.size,

      ...analysisFields(analysis),
    });
    savedResume = resume;

    /*
     * Now retire every older resume for this user (normally one;
     * deleting all also heals any duplicates concurrent uploads
     * created before this ordering existed). Best-effort: the new
     * resume is already live, so a cleanup failure must not fail
     * the upload — worst case a stale doc/file lingers.
     */
    try {
      const oldResumes = await Resume.find({
        user: req.userId,
        _id: { $ne: resume._id },
      });
      for (const oldResume of oldResumes) {
        // Phase D version tracking: preserve the previous
        // version's scores before replacing it.
        await archiveResumeHistory(oldResume);
        if (fs.existsSync(oldResume.filePath)) {
          fs.unlinkSync(oldResume.filePath);
        }
        await Resume.findByIdAndDelete(oldResume._id);
      }
    } catch (cleanupError) {
      console.error(
        "Old resume cleanup failed:",
        cleanupError.message
      );
    }

    await attachPercentile(resume, analysis);

    /* SaliMory critic + booster: remember recurring gaps.
       Best-effort — never blocks the upload response. */
    await rememberResumeAnalysis(req.userId, analysis);

    res.json({
      success: true,

      resume,

      analysis,
    });
  } catch (error) {
    console.error(error);

    // Orphan cleanup: extraction/analysis/DB failed before the
    // new resume was saved — remove the uploaded file so failed
    // uploads never fill the disk. Once savedResume exists the
    // file IS the live resume and must stay.
    if (!savedResume && req.file?.path) {
      try {
        if (fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }
      } catch {
        /* already gone — nothing to clean */
      }
    }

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
      user: req.userId,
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
GET /api/resume/file/:filename

Stream the stored resume file to its owner only (Ponytail audit
#3 — uploads/ is no longer served statically). Ownership is part
of the lookup, so another user's filename is a plain 404, same
as a file that does not exist. The disk path comes from the
database document, never from the URL, so path traversal via
:filename is impossible.
*/
export const downloadResumeFile = async (req, res) => {
  try {
    const resume = await Resume.findOne({
      filename: req.params.filename,
      user: req.userId,
    });

    if (!resume || !fs.existsSync(resume.filePath)) {
      return res.status(404).json({
        success: false,
        message: "Resume file not found.",
      });
    }

    const ext = path
      .extname(resume.filename)
      .toLowerCase();
    const contentType =
      ext === ".pdf"
        ? "application/pdf"
        : "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

    // Header-safe download name: strip quotes/control chars and
    // any path separators from the original filename.
    const downloadName = (
      resume.originalName || resume.filename
    ).replace(/["\r\n/\\]/g, "_");

    res.set({
      "Content-Type": contentType,
      "Content-Disposition": `attachment; filename="${downloadName}"`,
      "X-Content-Type-Options": "nosniff",
    });

    return fs
      .createReadStream(path.resolve(resume.filePath))
      .pipe(res);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Unable to download resume.",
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

    if (jobDescription.length > MAX_SAVED_JD_TEXT_LENGTH) {
      return res.status(400).json({
        success: false,
        message: "Job description text is too long.",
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

    const analysis = await runAnalysis(
      resumeText,
      jobDescription,
      userId
    );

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
      "percentile",
    ]) {
      resume.markModified(path);
    }
    await resume.save();
    await attachPercentile(resume, analysis);

    /* SaliMory critic + booster (best-effort). */
    await rememberResumeAnalysis(userId, analysis);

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
/*
GET /api/resume/history/:userId

Previous analyzed versions (oldest to newest) plus the current
Resume as a final point, so the client can draw one continuous
ATS-over-versions graph. History contains score snapshots only.
*/
export const getResumeHistory = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: "A valid userId is required.",
      });
    }

    const [historyDocs, currentResume] = await Promise.all([
      ResumeHistory.find({ user: userId })
        .sort({ createdAt: 1 })
        .lean(),
      Resume.findOne({ user: userId }).lean(),
    ]);

    const current =
      currentResume?.analyzed &&
      Number.isFinite(currentResume.atsScore)
        ? shapeVersionPoint(currentResume)
        : null;

    res.json({
      success: true,
      history: historyDocs.map(shapeVersionPoint),
      current,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Could not load resume history.",
    });
  }
};

/*
 * Reassemble the upload-response analysis shape from a stored Resume
 * document, so a revisited dashboard renders exactly as it did right
 * after upload. toneScore/readabilityScore are not persisted (they
 * are null on the AI-fallback path too, and the dashboard guards
 * them); the JD match is stored split (jdMatchScore/...) and is
 * returned both split and as the jdMatch object the upload response
 * carries. Returns null for a stored-but-unanalyzed resume.
 */
const analysisFromResume = (resume) => {
  if (!resume?.analyzed || !Number.isFinite(resume.atsScore)) {
    return null;
  }

  return {
    atsScore: resume.atsScore,
    skillsScore: resume.skillsScore ?? null,
    keywordScore: resume.keywordScore ?? null,
    formatScore: resume.formatScore ?? null,
    experienceScore: resume.experienceScore ?? null,
    projectsScore: resume.projectsScore ?? null,
    matchedKeywords: resume.matchedKeywords ?? [],
    missingKeywords: resume.missingKeywords ?? [],
    strengths: resume.strengths ?? [],
    improvements: resume.improvements ?? [],
    summary: resume.summary ?? "",
    toneScore: null,
    readabilityScore: null,
    topSkills: resume.topSkills ?? [],
    topKeywords: resume.topKeywords ?? [],
    timeline: resume.timeline ?? null,
    spellingIssues: resume.spellingIssues ?? [],
    predictedCategory: resume.predictedCategory ?? null,
    scoreBreakdown: resume.scoreBreakdown ?? null,
    bulletAnalysis: resume.bulletAnalysis ?? null,
    roleFit: resume.roleFit ?? null,
    bestFitRole: resume.bestFitRole ?? null,
    percentile: resume.percentile ?? null,
    jdMatch:
      resume.jdMatchScore != null
        ? {
            score: resume.jdMatchScore,
            semanticScore: resume.jdSemanticScore ?? null,
            matchedKeywords: resume.jdMatchedKeywords ?? [],
            missingKeywords: resume.jdMissingKeywords ?? [],
          }
        : null,
    jdMatchScore: resume.jdMatchScore ?? null,
    jdSemanticScore: resume.jdSemanticScore ?? null,
    jdMatchedKeywords: resume.jdMatchedKeywords ?? [],
    jdMissingKeywords: resume.jdMissingKeywords ?? [],
    engine: resume.engine || "",
  };
};

/*
GET /api/resume/current/:userId
The user's stored resume + its analysis, for dashboard mount: the
analysis used to live only in upload-session state, so navigating
away and back showed an empty page despite the Resume doc existing.
404 when the user has no stored resume yet.
*/
export const getCurrentResume = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: "A valid userId is required.",
      });
    }

    const resume = await Resume.findOne({ user: userId }).lean();

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "No resume uploaded yet.",
      });
    }

    res.json({
      success: true,
      resume,
      analysis: analysisFromResume(resume),
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Could not load the current resume.",
    });
  }
};

/*
POST /api/resume/jds
Body: { userId, title, company, text }

Save a job description to the user's library for repeated
matching. Title/company are display metadata; text is required.
*/
export const createSavedJD = async (req, res) => {
  try {
    const { userId, title, company, text } = req.body;

    if (!isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: "A valid userId is required.",
      });
    }

    if (typeof text !== "string" || text.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Job description text is required.",
      });
    }

    if (text.length > MAX_SAVED_JD_TEXT_LENGTH) {
      return res.status(400).json({
        success: false,
        message: "Job description text is too long.",
      });
    }

    const existingCount = await SavedJD.countDocuments({
      user: userId,
    });

    if (existingCount >= MAX_SAVED_JDS_PER_USER) {
      return res.status(400).json({
        success: false,
        message: `Saved JD limit reached (${MAX_SAVED_JDS_PER_USER}). Delete one before saving another.`,
      });
    }

    const trimmedText = text.trim();
    const fallbackTitle =
      trimmedText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .find(Boolean)
        ?.slice(0, 120) || "Untitled role";

    const jd = await SavedJD.create({
      user: userId,
      title: cleanShortText(title) || fallbackTitle,
      company: cleanShortText(company),
      text: trimmedText,
    });

    res.status(201).json({
      success: true,
      jd,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Could not save the job description.",
    });
  }
};

/* GET /api/resume/jds/:userId — newest saved JDs first. */
export const listSavedJDs = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: "A valid userId is required.",
      });
    }

    const jds = await SavedJD.find({ user: userId })
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      jds,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Could not load saved job descriptions.",
    });
  }
};

/*
DELETE /api/resume/jds/:id
Body or query: { userId }

Ownership is part of the delete filter, so one user cannot delete
another user's saved JD by guessing its id.
*/
export const deleteSavedJD = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.body?.userId || req.query?.userId;

    if (!isValidObjectId(id) || !isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: "A valid JD id and userId are required.",
      });
    }

    const deleted = await SavedJD.findOneAndDelete({
      _id: id,
      user: userId,
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Saved job description not found.",
      });
    }

    res.json({
      success: true,
      message: "Saved job description deleted.",
      jd: deleted,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Could not delete the saved job description.",
    });
  }
};

/*
POST /api/resume/jds/:id/match
Body: { userId }

Match the user's current stored resume against one saved JD with
the local NLP engine. Updates the saved JD's cached match result
and, like POST /jd-match, refreshes the stored Resume analysis so
the dashboard result survives reloads. Returns the updated JD and
jdMatch, plus resume/analysis for immediate dashboard rendering.
*/
export const matchSavedJD = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;

    if (!isValidObjectId(id) || !isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: "A valid JD id and userId are required.",
      });
    }

    const jd = await SavedJD.findOne({
      _id: id,
      user: userId,
    });

    if (!jd) {
      return res.status(404).json({
        success: false,
        message: "Saved job description not found.",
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

    const analysis = analyzeResumeLocal(resumeText, jd.text);

    if (!analysis.jdMatch) {
      return res.status(500).json({
        success: false,
        message: "Could not match this job description.",
      });
    }

    Object.assign(resume, analysisFields(analysis));
    for (const path of [
      "scoreBreakdown",
      "bulletAnalysis",
      "predictedCategory",
      "topSkills",
      "topKeywords",
      "timeline",
      "spellingIssues",
      "roleFit",
      "percentile",
    ]) {
      resume.markModified(path);
    }
    await resume.save();
    await attachPercentile(resume, analysis);

    jd.lastMatchScore = analysis.jdMatch.score;
    jd.lastSemanticScore = analysis.jdMatch.semanticScore ?? null;
    jd.lastMatchedAt = new Date();
    jd.jdMatchedKeywords = analysis.jdMatch.matchedKeywords || [];
    jd.jdMissingKeywords = analysis.jdMatch.missingKeywords || [];
    await jd.save();

    res.json({
      success: true,
      jd,
      jdMatch: analysis.jdMatch,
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

/*
POST /api/resume/bullet-rewrites
Body: { userId, force? }

Phase E1: stronger versions of the weakest bullets the own-NLP
engine flagged (bulletAnalysis.weakest, max 5). One batched AI
call returns two options per bullet (impact-first / tech-first)
with [bracketed placeholders] wherever a metric or tool would
help but the original does not provide one — never invented
facts. If the AI fails or returns invalid output, template
scaffolds derived from each bullet's issues are served instead
and labelled source: "template".

Caching: rewrites persist on the Resume document and are served
from cache while they still match the current weakest bullets
exactly (same texts, same order — rewritesMatchBullets). That
fingerprint is the sound invalidation rule: a new upload creates
a fresh document (bulletRewrites defaults null, nothing leaks),
JD-match re-analysis of the same resume keeps the same weakest
bullets so the cache stays valid, and any change to the weakest
set forces regeneration. Dates alone cannot decide this —
saving the rewrites itself bumps updatedAt. { force: true }
always regenerates.
*/
const MAX_REWRITE_BULLETS = 5;

export const createBulletRewrites = async (req, res) => {
  try {
    const { userId, force } = req.body;

    if (!isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: "A valid userId is required.",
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

    const weakest = (
      Array.isArray(resume.bulletAnalysis?.weakest)
        ? resume.bulletAnalysis.weakest
        : []
    )
      .filter(
        (bullet) =>
          bullet &&
          typeof bullet.text === "string" &&
          bullet.text.trim()
      )
      .slice(0, MAX_REWRITE_BULLETS);

    if (weakest.length === 0) {
      return res.status(400).json({
        success: false,
        message:
          "No weak bullets to rewrite. Upload and analyze a resume first — rewrites are generated for the weakest bullets the analysis flags.",
      });
    }

    if (
      !force &&
      rewritesMatchBullets(resume.bulletRewrites, weakest)
    ) {
      return res.json({
        success: true,
        bulletRewrites: resume.bulletRewrites,
        source: resume.bulletRewritesSource || "ai",
        cached: true,
      });
    }

    let bulletRewrites;
    let source;

    try {
      bulletRewrites = await generateBulletRewrites(weakest);
      source = "ai";
    } catch (aiError) {
      console.error(
        "AI bullet rewrites failed, serving templates:",
        aiError.message
      );
      bulletRewrites = buildTemplateRewrites(weakest);
      source = "template";
    }

    resume.bulletRewrites = bulletRewrites;
    resume.bulletRewritesAt = new Date();
    resume.bulletRewritesSource = source;
    resume.markModified("bulletRewrites");

    try {
      await resume.save();
    } catch (error) {
      /* Rewrites still return; only the cache is lost. */
      console.error(
        "Could not persist bullet rewrites:",
        error.message
      );
    }

    res.json({
      success: true,
      bulletRewrites,
      source,
      cached: false,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Could not generate bullet rewrites.",
    });
  }
};

/*
POST /api/resume/cover-letter
Body: { userId, jdId?, jobDescription?, title?, company?, tone? }

Phase E2: a cover letter for one job, written from the user's
stored resume. Exactly one job source: a saved JD (jdId, with
ownership check — title/company/text come from the library entry
and the generated letter is saved back onto it) or a pasted
jobDescription (title/company from the body, nothing persisted).
Tone is professional (default), friendly, or confident.

The AI writes from the extracted resume text (capped for the
prompt) plus the own-NLP highlights already stored on the Resume
(topSkills, bestFitRole, strengths), under strict no-invention
rules. If the AI fails or returns invalid output, a template
skeleton with [bracketed placeholders] is served instead and
labelled source: "template" — same honesty pattern as the
bullet rewrites. Every call regenerates and overwrites any
letter stored on the saved JD; the client labels the button
"Regenerate" when one already exists.
*/
const MAX_COVER_LETTER_RESUME_CHARS = 6000;
const MAX_COVER_LETTER_JD_CHARS = 20000;

export const createCoverLetter = async (req, res) => {
  try {
    const { userId, jdId, jobDescription, title, company, tone } =
      req.body;

    if (!isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: "A valid userId is required.",
      });
    }

    const selectedTone = tone || "professional";

    if (!COVER_LETTER_TONES.includes(selectedTone)) {
      return res.status(400).json({
        success: false,
        message: `Tone must be one of: ${COVER_LETTER_TONES.join(", ")}.`,
      });
    }

    const hasJdId =
      typeof jdId === "string" && jdId.trim().length > 0;
    const hasJobDescription =
      typeof jobDescription === "string" &&
      jobDescription.trim().length > 0;

    if (hasJdId === hasJobDescription) {
      return res.status(400).json({
        success: false,
        message:
          "Provide exactly one of jdId (a saved job) or jobDescription (pasted text).",
      });
    }

    if (hasJdId && !isValidObjectId(jdId)) {
      return res.status(400).json({
        success: false,
        message: "A valid jdId is required.",
      });
    }

    if (
      hasJobDescription &&
      jobDescription.length > MAX_SAVED_JD_TEXT_LENGTH
    ) {
      return res.status(400).json({
        success: false,
        message: "Job description text is too long.",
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

    /* Resolve the job: saved library entry or pasted text. */
    let savedJD = null;
    let jdText;
    let jdTitle;
    let jdCompany;

    if (hasJdId) {
      savedJD = await SavedJD.findOne({
        _id: jdId,
        user: userId,
      });

      if (!savedJD) {
        return res.status(404).json({
          success: false,
          message: "Saved job description not found.",
        });
      }

      jdText = savedJD.text;
      jdTitle = savedJD.title || "";
      jdCompany = savedJD.company || "";
    } else {
      jdText = jobDescription.trim();
      jdTitle = cleanShortText(title);
      jdCompany = cleanShortText(company);
    }

    const resumeText = (
      await extractResumeText({
        originalname: resume.originalName,
        path: resume.filePath,
      })
    ).slice(0, MAX_COVER_LETTER_RESUME_CHARS);

    /*
     * Own-NLP highlights already measured on the stored analysis.
     * topSkills entries are { skill, depth, mentions }; tolerate
     * plain strings from older analyses.
     */
    const topSkills = (Array.isArray(resume.topSkills)
      ? resume.topSkills
      : []
    )
      .map((entry) =>
        typeof entry === "string" ? entry : entry?.skill
      )
      .filter(
        (skill) => typeof skill === "string" && skill.trim()
      )
      .slice(0, 8);

    const highlights = {
      topSkills,
      bestFitRole: resume.bestFitRole || "",
      strengths: (Array.isArray(resume.strengths)
        ? resume.strengths
        : []
      ).slice(0, 3),
    };

    const candidateName = extractCandidateName(resumeText);

    let coverLetter;
    let source;

    try {
      coverLetter = await generateCoverLetter({
        resumeText,
        highlights,
        jdText: jdText.slice(0, MAX_COVER_LETTER_JD_CHARS),
        title: jdTitle,
        company: jdCompany,
        tone: selectedTone,
        candidateName,
      });
      source = "ai";
    } catch (aiError) {
      console.error(
        "AI cover letter failed, serving template:",
        aiError.message
      );
      coverLetter = buildTemplateCoverLetter({
        title: jdTitle,
        company: jdCompany,
        tone: selectedTone,
        topSkills,
        bestFitRole: highlights.bestFitRole,
        candidateName,
      });
      source = "template";
    }

    /*
     * Persist on the saved JD so the library can show and reload
     * the letter. Best-effort: the letter still returns if the
     * save fails.
     */
    if (savedJD) {
      savedJD.coverLetter = coverLetter;
      savedJD.coverLetterAt = new Date();
      savedJD.coverLetterTone = selectedTone;

      try {
        await savedJD.save();
      } catch (error) {
        console.error(
          "Could not persist cover letter:",
          error.message
        );
      }
    }

    res.json({
      success: true,
      coverLetter,
      source,
      tone: selectedTone,
      ...(savedJD ? { jd: savedJD } : {}),
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Could not generate the cover letter.",
    });
  }
};
