import mongoose from "mongoose";
import UserMemory from "../models/UserMemory.js";

/*
 * SaliMory-inspired memory layer (pattern only, no RL training).
 *
 *   Critic   — extractSalientFacts*(): after a mock interview or
 *              resume analysis, pick the facts worth remembering
 *              (weak topics, strengths, target role, resume gaps).
 *              Pure rules over data we already computed — own-NLP
 *              first, no AI call needed.
 *   Booster  — recordMemories(): upsert facts into UserMemory,
 *              deduped by normalized key, with salience, an
 *              occurrence count, and an expiry so stale facts fade.
 *   Utilizer — getProfileSummary(): summarize the freshest, most
 *              salient facts into a short plain-text profile that
 *              controllers inject into the next session's prompt.
 *
 * Every function here is best-effort: memory must never break an
 * interview or an upload, so failures are logged and swallowed.
 */

const DAY_MS = 24 * 60 * 60 * 1000;

/* How long each fact type stays relevant without being seen again. */
const EXPIRY_DAYS = {
    "weak-topic": 90,
    "resume-gap": 90,
    "skill-gap": 90,
    strength: 180,
    "target-role": 180,
    preference: 365,
};

const expiryFor = (type) =>
    new Date(Date.now() + (EXPIRY_DAYS[type] || 90) * DAY_MS);

const cleanText = (value, maxLength = 500) =>
    typeof value === "string"
        ? value.replace(/\s+/g, " ").trim().slice(0, maxLength)
        : "";

const normalizeKey = (type, text) =>
    `${type}:${cleanText(text, 280).toLowerCase()}`;

const isValidUserId = (userId) =>
    typeof userId === "string" &&
    mongoose.Types.ObjectId.isValid(userId);

/* ------------------------------ Critic ------------------------------ */

/*
 * Facts from a completed mock interview + its AI evaluation.
 * Weaknesses and low category scores become weak topics (the
 * next mock should revisit them); strengths and the target
 * role/company are remembered too.
 */
export const extractInterviewFacts = (interview, evaluation) => {
    const facts = [];
    if (!interview || !evaluation) return facts;

    if (interview.role) {
        const target = interview.company
            ? `${interview.role} at ${interview.company}`
            : interview.role;
        facts.push({
            type: "target-role",
            text: `Preparing for ${target} interviews`,
            salience: 4,
        });
    }

    for (const weakness of evaluation.weaknesses || []) {
        const text = cleanText(weakness);
        if (text) {
            facts.push({ type: "weak-topic", text, salience: 5 });
        }
    }

    const categories = [
        ["communication", evaluation.communication],
        ["technical knowledge", evaluation.technicalKnowledge],
        ["problem solving", evaluation.problemSolving],
        ["confidence", evaluation.confidence],
    ];
    for (const [name, score] of categories) {
        if (Number.isFinite(score) && score < 60) {
            facts.push({
                type: "weak-topic",
                text: `${name} scored low (${score}/100) in a recent mock`,
                salience: 4,
            });
        }
    }

    for (const strength of evaluation.strengths || []) {
        const text = cleanText(strength);
        if (text) {
            facts.push({ type: "strength", text, salience: 3 });
        }
    }

    return facts;
};

/*
 * Facts from a resume analysis (own-NLP engine output; the AI
 * fallback returns the same shape for the fields used here).
 * Missing keywords and improvement notes are the recurring gaps
 * worth remembering; best-fit role and top skills round it out.
 */
export const extractResumeFacts = (analysis) => {
    const facts = [];
    if (!analysis) return facts;

    const missing =
        analysis.jdMatch?.missingKeywords?.length > 0
            ? analysis.jdMatch.missingKeywords
            : analysis.missingKeywords || [];
    for (const keyword of missing.slice(0, 5)) {
        const text = cleanText(keyword, 120);
        if (text) {
            facts.push({
                type: "skill-gap",
                text: `Resume is missing ${text}`,
                salience: 4,
            });
        }
    }

    for (const improvement of (analysis.improvements || []).slice(0, 3)) {
        const text = cleanText(improvement);
        if (text) {
            facts.push({ type: "resume-gap", text, salience: 4 });
        }
    }

    const bestRole =
        analysis.bestFitRole?.role || analysis.bestFitRole;
    if (typeof bestRole === "string" && bestRole.trim()) {
        facts.push({
            type: "target-role",
            text: `Resume fits ${cleanText(bestRole, 120)} roles best`,
            salience: 3,
        });
    }

    const topSkills = (analysis.topSkills || [])
        .map((skill) =>
            cleanText(
                typeof skill === "string" ? skill : skill?.skill,
                60
            )
        )
        .filter(Boolean)
        .slice(0, 5);
    if (topSkills.length > 0) {
        facts.push({
            type: "strength",
            text: `Strongest resume skills: ${topSkills.join(", ")}`,
            salience: 3,
        });
    }

    return facts;
};

/* ------------------------------ Booster ----------------------------- */

/*
 * Upsert facts for a user. A fact seen again increments its
 * occurrence count, keeps the higher salience, and refreshes
 * its expiry — recurring weaknesses stay salient, one-offs fade.
 */
export const recordMemories = async (userId, facts, source) => {
    if (!isValidUserId(userId) || !Array.isArray(facts)) return 0;

    const now = new Date();
    let recorded = 0;

    for (const fact of facts) {
        const type = cleanText(fact?.type, 40);
        const text = cleanText(fact?.text);
        if (!type || !text) continue;

        try {
            await UserMemory.findOneAndUpdate(
                { user: userId, key: normalizeKey(type, text) },
                {
                    $set: {
                        type,
                        text,
                        source: source || "manual",
                        lastSeenAt: now,
                        expiresAt: expiryFor(type),
                    },
                    $max: {
                        salience: Math.min(
                            5,
                            Math.max(1, fact.salience || 3)
                        ),
                    },
                    $inc: { occurrences: 1 },
                    $setOnInsert: { user: userId },
                },
                { upsert: true }
            );
            recorded += 1;
        } catch (error) {
            console.error(
                "Could not record user memory:",
                error.message
            );
        }
    }

    return recorded;
};

/* Convenience wrappers used by the controllers (never throw). */
export const rememberInterview = async (interview, evaluation) => {
    try {
        await recordMemories(
            String(interview?.user || ""),
            extractInterviewFacts(interview, evaluation),
            "interview"
        );
    } catch (error) {
        console.error("Interview memory failed:", error.message);
    }
};

export const rememberResumeAnalysis = async (userId, analysis) => {
    try {
        await recordMemories(
            userId,
            extractResumeFacts(analysis),
            "resume"
        );
    } catch (error) {
        console.error("Resume memory failed:", error.message);
    }
};

/* ------------------------------ Utilizer ---------------------------- */

const TYPE_LABELS = {
    "weak-topic": "Weak areas to revisit",
    "resume-gap": "Recurring resume gaps",
    "skill-gap": "Missing skills",
    strength: "Strengths",
    "target-role": "Target",
    preference: "Preferences",
};

/*
 * Short plain-text profile for prompt injection. Most salient,
 * most repeated, freshest facts first; capped so the prompt
 * stays small. Returns "" when there is nothing to say (new
 * user, or any failure) so callers can inject unconditionally.
 */
export const getProfileSummary = async (userId, limit = 12) => {
    if (!isValidUserId(userId)) return "";

    try {
        const memories = await UserMemory.find({
            user: userId,
            $or: [
                { expiresAt: null },
                { expiresAt: { $gt: new Date() } },
            ],
        })
            .sort({ salience: -1, occurrences: -1, lastSeenAt: -1 })
            .limit(limit)
            .lean();

        if (memories.length === 0) return "";

        const grouped = new Map();
        for (const memory of memories) {
            const label = TYPE_LABELS[memory.type] || "Notes";
            if (!grouped.has(label)) grouped.set(label, []);
            const seen =
                memory.occurrences > 1
                    ? ` (seen ${memory.occurrences}x)`
                    : "";
            grouped.get(label).push(`${memory.text}${seen}`);
        }

        return [...grouped.entries()]
            .map(([label, items]) => `${label}: ${items.join("; ")}`)
            .join("\n");
    } catch (error) {
        console.error("Memory summary failed:", error.message);
        return "";
    }
};
