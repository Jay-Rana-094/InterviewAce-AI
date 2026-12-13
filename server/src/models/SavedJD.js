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
    },
    {
        timestamps: true,
    }
);

savedJDSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model("SavedJD", savedJDSchema);
