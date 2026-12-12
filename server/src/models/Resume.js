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