import mongoose from "mongoose";

/*
 * Archived analysis snapshot from a replaced resume version.
 *
 * The current resume stays on the Resume document; when a user
 * uploads a replacement, the previous analyzed version is copied
 * here before its file/document are deleted. Only score metadata is
 * retained — never the old resume file or extracted text.
 */
const resumeHistorySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
    },

    /* Stored upload filename, plus the user-facing original name. */
    filename: {
        type: String,
        default: "",
    },

    originalName: {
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

    projectsScore: {
        type: Number,
        default: null,
    },

    jdMatchScore: {
        type: Number,
        default: null,
    },

    bestFitRole: {
        type: String,
        default: null,
    },

    engine: {
        type: String,
        default: "",
    },

    /*
     * For a version graph this must be when that version was
     * uploaded, not when it was archived during a later upload.
     * The snapshot builder therefore copies uploadedAt/createdAt
     * from the replaced Resume document.
     */
    createdAt: {
        type: Date,
        default: Date.now,
        index: true,
    },
});

resumeHistorySchema.index({ user: 1, createdAt: 1 });

export default mongoose.model("ResumeHistory", resumeHistorySchema);
