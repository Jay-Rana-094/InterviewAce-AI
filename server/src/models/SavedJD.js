import mongoose from "mongoose";

/*
 * A job description the user chose to keep for repeated matching
 * against future resume versions. The latest match result is cached
 * on the document so the library can show a score badge without
 * re-running the analyzer for every saved JD on page load.
 */
const savedJDSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },

        title: {
            type: String,
            default: "Untitled role",
            trim: true,
            maxlength: 200,
        },

        company: {
            type: String,
            default: "",
            trim: true,
            maxlength: 200,
        },

        text: {
            type: String,
            required: true,
            trim: true,
        },

        lastMatchScore: {
            type: Number,
            default: null,
        },

        /* Phase E3 LSA semantic score from the latest match. */
        lastSemanticScore: {
            type: Number,
            default: null,
        },

        lastMatchedAt: {
            type: Date,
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

        /*
         * Phase E2 cover letter for this saved JD, generated on
         * demand by POST /api/resume/cover-letter (AI, or a
         * template skeleton when the AI is unavailable). Each
         * generation overwrites the previous letter.
         */
        coverLetter: {
            type: String,
            default: "",
        },

        coverLetterAt: {
            type: Date,
            default: null,
        },

        /* "professional" | "friendly" | "confident" | "" */
        coverLetterTone: {
            type: String,
            default: "",
        },
    },
    {
        timestamps: true,
    }
);

savedJDSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model("SavedJD", savedJDSchema);
