import mongoose from "mongoose";
import UserMemory from "../models/UserMemory.js";
import { buildParagraphSummary } from "../services/memory.service.js";

/*
 * SaliMory memory management for Settings: list / edit / delete
 * the facts InterviewAce remembers about the user. Ownership is
 * enforced on every query (user + _id), matching the userId
 * pattern used across this codebase.
 */

const isValidObjectId = (value) =>
    typeof value === "string" &&
    mongoose.Types.ObjectId.isValid(value);

const shapeMemory = (doc) => ({
    id: doc._id.toString(),
    type: doc.type,
    text: doc.text,
    source: doc.source,
    salience: doc.salience,
    occurrences: doc.occurrences,
    lastSeenAt: doc.lastSeenAt,
    expiresAt: doc.expiresAt,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
});

/* GET /api/memory/:userId — freshest, most salient first. */
export const listMemories = async (req, res) => {
    try {
        const { userId } = req.params;

        if (!isValidObjectId(userId)) {
            return res.status(400).json({
                success: false,
                message: "A valid userId is required.",
            });
        }

        const memories = await UserMemory.find({
            user: userId,
            $or: [
                { expiresAt: null },
                { expiresAt: { $gt: new Date() } },
            ],
        })
            .sort({ salience: -1, occurrences: -1, lastSeenAt: -1 })
            .limit(100)
            .lean();

        res.json({
            success: true,
            summary: buildParagraphSummary(memories),
            memories: memories.map(shapeMemory),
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
 * PUT /api/memory/:id  Body: { userId, text }
 * Editing a fact makes it user-owned: source becomes "manual"
 * and expiry extends to a year, so a correction is not
 * overwritten by the next session's critic pass (the dedupe
 * key is rebuilt from the new text).
 */
export const updateMemory = async (req, res) => {
    try {
        const { id } = req.params;
        const { userId, text } = req.body || {};

        if (!isValidObjectId(id) || !isValidObjectId(userId)) {
            return res.status(400).json({
                success: false,
                message: "A valid memory id and userId are required.",
            });
        }

        const cleanText =
            typeof text === "string"
                ? text.replace(/\s+/g, " ").trim().slice(0, 500)
                : "";
        if (!cleanText) {
            return res.status(400).json({
                success: false,
                message: "Memory text cannot be empty.",
            });
        }

        const memory = await UserMemory.findOne({
            _id: id,
            user: userId,
        });
        if (!memory) {
            return res.status(404).json({
                success: false,
                message: "Memory not found.",
            });
        }

        memory.text = cleanText;
        memory.key =
            `${memory.type}:${cleanText.toLowerCase().slice(0, 280)}`;
        memory.source = "manual";
        memory.lastSeenAt = new Date();
        memory.expiresAt = new Date(
            Date.now() + 365 * 24 * 60 * 60 * 1000
        );

        try {
            await memory.save();
        } catch (error) {
            /* Edited text collides with another memory's key. */
            if (error.code === 11000) {
                return res.status(409).json({
                    success: false,
                    message:
                        "An identical memory already exists.",
                });
            }
            throw error;
        }

        res.json({
            success: true,
            memory: shapeMemory(memory),
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

/* DELETE /api/memory/:id  Body or query: { userId } */
export const deleteMemory = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.body?.userId || req.query?.userId;

        if (!isValidObjectId(id) || !isValidObjectId(userId)) {
            return res.status(400).json({
                success: false,
                message: "A valid memory id and userId are required.",
            });
        }

        const deleted = await UserMemory.findOneAndDelete({
            _id: id,
            user: userId,
        });
        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Memory not found.",
            });
        }

        res.json({
            success: true,
            message: "Memory deleted.",
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
