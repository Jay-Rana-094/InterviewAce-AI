import mongoose from "mongoose";

/*
 * SaliMory-inspired per-user memory (pattern only, no RL).
 *
 * One document per salient fact about a user: a weak topic from
 * a mock, a recurring resume gap, a target role, a strength.
 * The critic extracts facts after each session, the booster
 * (memory.service.js) upserts them here deduped by `key`, and
 * the utilizer summarizes the freshest facts into the next
 * session's prompt. Facts expire so stale memories fade instead
 * of following the user forever; user-edited memories get a
 * longer life. Users can view/edit/delete these in Settings.
 */
const userMemorySchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },

        /* weak-topic | strength | target-role | resume-gap |
           skill-gap | preference */
        type: {
            type: String,
            required: true,
            trim: true,
            maxlength: 40,
        },

        /*
         * Dedupe key: normalized "type:fact" text. Seeing the
         * same fact again bumps `occurrences` and refreshes
         * expiry instead of storing a duplicate.
         */
        key: {
            type: String,
            required: true,
            trim: true,
            maxlength: 300,
        },

        /* Human-readable fact, shown in Settings and prompts. */
        text: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500,
        },

        /* interview | resume | manual */
        source: {
            type: String,
            default: "manual",
            trim: true,
            maxlength: 40,
        },

        /* 1 (minor) .. 5 (very salient). Drives prompt order. */
        salience: {
            type: Number,
            default: 3,
            min: 1,
            max: 5,
        },

        occurrences: {
            type: Number,
            default: 1,
            min: 1,
        },

        lastSeenAt: {
            type: Date,
            default: Date.now,
        },

        /*
         * TTL expiry: Mongo deletes the document once this
         * passes. Null = never expires (not used by default;
         * every write sets a date).
         */
        expiresAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

userMemorySchema.index({ user: 1, key: 1 }, { unique: true });
userMemorySchema.index({ user: 1, salience: -1, lastSeenAt: -1 });
userMemorySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model("UserMemory", userMemorySchema);
