import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },

        originalName: {
            type: String,
            required: true,
        },

        filename: {
            type: String,
            required: true,
            unique: true,
        },

        filePath: {
            type: String,
            required: true,
        },

        mimeType: {
            type: String,
            required: true,
        },

        size: {
            type: Number,
            required: true,
        },

        uploadedAt: {
            type: Date,
            default: Date.now,
        },

        extractedText: {
            type: String,
            default: "",
        },

        atsScore: {
            type: Number,
            default: null,
        },

        skillsScore: {
            type: Number,
            default: null,
        },

        keywordScore: {
            type: Number,
            default: null,
        },

        formatScore: {
            type: Number,
            default: null,
        },

        experienceScore: {
            type: Number,
            default: null,
        },

        /* Own-NLP analyzer additions (null/empty on old AI analyses) */

        projectsScore: {
            type: Number,
            default: null,
        },

        jdMatchScore: {
            type: Number,
            default: null,
        },

        /*
         * Phase E3 LSA semantic match score (0-100, additive beside
         * jdMatchScore, never blended). Null when no JD matched, on
         * AI fallback, or when the LSA model had no vocabulary
         * overlap to score.
         */
        jdSemanticScore: {
            type: Number,
            default: null,
        },

        jdMatchedKeywords: [
            {
                type: String,
            },
        ],

        jdMissingKeywords: [
            {
                type: String,
            },
        ],

        /* "interviewace-nlp" | "ai-fallback" | "" (pre-NLP analyses) */
        engine: {
            type: String,
            default: "",
        },

        /*
         * Phase B explainability + Phase A/C additive fields, stored
         * as-is (Mixed) so the Dashboard can render them from the
         * stored document, not only from the upload response. Null /
         * empty on AI-fallback and pre-Phase-B analyses; the UI hides
         * each section when its field is absent.
         */
        scoreBreakdown: {
            type: [mongoose.Schema.Types.Mixed],
            default: null,
        },

        bulletAnalysis: {
            type: mongoose.Schema.Types.Mixed,
            default: null,
        },

        predictedCategory: {
            type: mongoose.Schema.Types.Mixed,
            default: null,
        },

        topSkills: {
            type: [mongoose.Schema.Types.Mixed],
            default: [],
        },

        topKeywords: {
            type: [mongoose.Schema.Types.Mixed],
            default: [],
        },

        timeline: {
            type: mongoose.Schema.Types.Mixed,
            default: null,
        },

        spellingIssues: {
            type: [mongoose.Schema.Types.Mixed],
            default: [],
        },

        /*
         * Phase C multi-role fit: ranked role scores with matched /
         * missing profile skills, plus the top role denormalized for
         * quick display. Null on AI-fallback and older analyses.
         */
        roleFit: {
            type: [mongoose.Schema.Types.Mixed],
            default: null,
        },

        bestFitRole: {
            type: String,
            default: null,
        },

        /*
         * Phase D peer percentile, computed by the controller
         * (live InterviewAce aggregate when sample is large enough,
         * otherwise the labelled public benchmark). Null on AI
         * fallback and older analyses.
         */
        percentile: {
            type: mongoose.Schema.Types.Mixed,
            default: null,
        },

        /*
         * Phase E1 bullet rewrites: [{ original, rewrites: [a, b],
         * why }] for bulletAnalysis.weakest, generated on demand by
         * POST /api/resume/bullet-rewrites (AI, or template
         * scaffolds when the AI is unavailable — see source).
         * Upload creates a fresh Resume document, so these default
         * null and never leak from a previous resume; JD-match
         * re-analysis keeps them, and the endpoint only serves the
         * cache when the originals still match the current weakest
         * bullets exactly.
         */
        bulletRewrites: {
            type: [mongoose.Schema.Types.Mixed],
            default: null,
        },

        bulletRewritesAt: {
            type: Date,
            default: null,
        },

        /* "ai" | "template" | "" (never generated) */
        bulletRewritesSource: {
            type: String,
            default: "",
        },

        matchedKeywords: [
            {
                type: String,
            },
        ],

        missingKeywords: [
            {
                type: String,
            },
        ],

        strengths: [
            {
                type: String,
            },
        ],

        improvements: [
            {
                type: String,
            },
        ],

        summary: {
            type: String,
            default: "",
        },

        analyzed: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

export default mongoose.model("Resume", resumeSchema);