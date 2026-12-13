import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    AlertTriangle,
    BadgeCheck,
    BrainCircuit,
    CalendarRange,
    CheckCircle2,
    ChevronDown,
    Compass,
    Layers,
    Lightbulb,
    ListChecks,
    Minus,
    SearchCheck,
    SpellCheck,
} from "lucide-react";

/*
 * Phase B explainability UI.
 *
 * Every card here renders only when its field exists on the analysis:
 * own-NLP analyses carry scoreBreakdown / bulletAnalysis /
 * predictedCategory / topSkills / roleFit / timeline / spellingIssues,
 * while AI-fallback and pre-Phase-B stored analyses don't — those
 * render exactly as before, with no empty shells.
 *
 * Data shape is identical from the upload/jd-match response and from
 * the stored Resume document (the controller persists these fields
 * under the same names), so no shape-sniffing is needed here.
 */

const cardClass =
    "rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-xl";

const cardMotion = {
    initial: { opacity: 0, y: 30 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.5 },
};

/* "INFORMATION-TECHNOLOGY" -> "Information Technology" */
const titleCaseCategory = (label) =>
    String(label)
        .toLowerCase()
        .split(/[-_\s]+/)
        .filter(Boolean)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");

/*
 * Naive Bayes category prediction chip, shown beside the engine
 * badge. Label only — NB softmax confidence is a relative margin,
 * not a calibrated probability, so we don't print a percentage.
 */
export const PredictedCategoryChip = ({ predictedCategory }) => {
    if (!predictedCategory?.label) return null;

    return (
        <span className="inline-flex items-center gap-2 rounded-full border border-cyan-500/40 bg-cyan-500/10 px-4 py-1.5 text-sm font-semibold text-cyan-300">
            <BrainCircuit size={16} />
            Predicted category: {titleCaseCategory(predictedCategory.label)}
        </span>
    );
};

/* ------------------------------------------------------------------ */
/* Why this score?                                                     */
/* ------------------------------------------------------------------ */

const FactorIcon = ({ kind }) => {
    if (kind === "positive") {
        return (
            <CheckCircle2
                size={18}
                className="mt-0.5 shrink-0 text-green-400"
            />
        );
    }
    if (kind === "negative") {
        return (
            <AlertTriangle
                size={18}
                className="mt-0.5 shrink-0 text-amber-400"
            />
        );
    }
    return <Minus size={18} className="mt-0.5 shrink-0 text-slate-500" />;
};

const BreakdownComponent = ({ entry }) => (
    <div className="rounded-2xl border border-slate-800 bg-slate-800/50 p-5">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-lg font-semibold text-white">
                {entry.component}
                <span className="ml-2 text-sm font-medium text-slate-500">
                    {Math.round(entry.weight * 100)}% of ATS
                </span>
            </h3>
            <div className="flex items-baseline gap-3">
                <span className="font-mono text-2xl font-bold text-white">
                    {entry.score}
                </span>
                <span className="font-mono text-sm font-semibold text-violet-300">
                    +{entry.contribution.toFixed(1)} pts
                </span>
            </div>
        </div>

        <div className="mb-4 h-2 overflow-hidden rounded-full bg-slate-800">
            <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${entry.score}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
            />
        </div>

        <ul className="space-y-2.5">
            {entry.factors.map((factor) => (
                <li key={factor.label} className="flex gap-2.5">
                    <FactorIcon kind={factor.kind} />
                    <div>
                        <span className="font-medium text-slate-200">
                            {factor.label}
                        </span>
                        <span className="text-slate-400">
                            {" "}
                            — {factor.detail}
                        </span>
                    </div>
                </li>
            ))}
        </ul>
    </div>
);

const WhyThisScore = ({ analysis }) => {
    const [open, setOpen] = useState(false);
    const breakdown = analysis.scoreBreakdown;
    if (!Array.isArray(breakdown) || breakdown.length === 0) return null;

    return (
        <motion.div {...cardMotion} className={cardClass}>
            <button
                onClick={() => setOpen((value) => !value)}
                className="flex w-full items-center justify-between gap-4 text-left"
                aria-expanded={open}
            >
                <span className="flex items-center gap-3">
                    <SearchCheck className="text-violet-400" size={28} />
                    <span>
                        <span className="block text-2xl font-bold text-white">
                            Why this score?
                        </span>
                        <span className="block text-slate-400">
                            Every point explained — no black box.
                        </span>
                    </span>
                </span>
                <ChevronDown
                    size={26}
                    className={`shrink-0 text-slate-400 transition-transform duration-300 ${
                        open ? "rotate-180" : ""
                    }`}
                />
            </button>

            <AnimatePresence initial={false}>
                {open && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35 }}
                        className="overflow-hidden"
                    >
                        <div className="mt-6 space-y-4">
                            {breakdown.map((entry) => (
                                <BreakdownComponent
                                    key={entry.component}
                                    entry={entry}
                                />
                            ))}
                            <p className="pt-1 text-sm text-slate-500">
                                Contributions sum to your ATS score of{" "}
                                <span className="font-mono font-semibold text-slate-300">
                                    {analysis.atsScore}
                                </span>
                                . Each factor cites what the engine
                                actually found in your resume.
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

/* ------------------------------------------------------------------ */
/* Bullet feedback                                                     */
/* ------------------------------------------------------------------ */

const bulletScoreClass = (score) =>
    score >= 70
        ? "border-green-500/30 bg-green-500/15 text-green-400"
        : score >= 45
          ? "border-amber-500/30 bg-amber-500/15 text-amber-400"
          : "border-red-500/30 bg-red-500/15 text-red-400";

const BulletFeedback = ({ bulletAnalysis }) => {
    if (!bulletAnalysis) return null;

    const { totalBullets, averageScore, weakest = [], note } =
        bulletAnalysis;

    return (
        <motion.div {...cardMotion} className={cardClass}>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <ListChecks className="text-cyan-400" size={28} />
                    <div>
                        <h2 className="text-2xl font-bold text-white">
                            Bullet Feedback
                        </h2>
                        <p className="text-slate-400">
                            {totalBullets > 0
                                ? `${totalBullets} bullet${totalBullets === 1 ? "" : "s"} scored on verb + tech + number`
                                : "No bullets to score yet"}
                        </p>
                    </div>
                </div>
                {averageScore != null && (
                    <div className="text-right">
                        <span className="font-mono text-4xl font-bold text-cyan-300">
                            {averageScore}
                        </span>
                        <p className="micro-label">Average bullet</p>
                    </div>
                )}
            </div>

            {weakest.length === 0 && note && (
                <div className="flex items-start gap-3 rounded-2xl border border-green-500/30 bg-green-500/10 p-5">
                    <CheckCircle2
                        size={22}
                        className="mt-0.5 shrink-0 text-green-400"
                    />
                    <p className="text-slate-200">{note}</p>
                </div>
            )}

            {weakest.length > 0 && (
                <>
                    <p className="micro-label mb-4">
                        Weakest bullets — fix these first
                    </p>
                    <div className="space-y-4">
                        {weakest.map((bullet) => (
                            <div
                                key={bullet.text}
                                className="rounded-2xl border border-slate-800 bg-slate-800/50 p-5"
                            >
                                <div className="mb-3 flex items-start justify-between gap-4">
                                    <p className="font-medium italic text-slate-200">
                                        “{bullet.text}”
                                    </p>
                                    <span
                                        className={`shrink-0 rounded-full border px-3 py-1 font-mono text-sm font-bold ${bulletScoreClass(bullet.score)}`}
                                    >
                                        {bullet.score}
                                    </span>
                                </div>

                                <ul className="mb-3 space-y-1.5">
                                    {bullet.issues.map((issue) => (
                                        <li
                                            key={issue}
                                            className="flex gap-2 text-sm text-slate-400"
                                        >
                                            <AlertTriangle
                                                size={15}
                                                className="mt-0.5 shrink-0 text-amber-400"
                                            />
                                            {issue}
                                        </li>
                                    ))}
                                </ul>

                                <p className="flex gap-2 text-sm font-medium text-cyan-300">
                                    <Lightbulb
                                        size={16}
                                        className="mt-0.5 shrink-0"
                                    />
                                    {bullet.fix}
                                </p>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </motion.div>
    );
};

/* ------------------------------------------------------------------ */
/* Top skills (evidence depth)                                         */
/* ------------------------------------------------------------------ */

const DEPTH_LABELS = { 1: "Listed", 2: "Used", 3: "Proven" };

const DepthDots = ({ depth }) => (
    <span
        className="flex items-center gap-1"
        title={`${DEPTH_LABELS[depth] || "Listed"} — evidence depth ${depth} of 3`}
    >
        {[1, 2, 3].map((level) => (
            <span
                key={level}
                className={`h-2 w-2 rounded-full ${
                    level <= depth ? "bg-violet-400" : "bg-slate-700"
                }`}
            />
        ))}
    </span>
);

const TopSkills = ({ topSkills }) => {
    if (!Array.isArray(topSkills) || topSkills.length === 0) return null;

    return (
        <motion.div {...cardMotion} className={cardClass}>
            <div className="mb-6 flex items-center gap-3">
                <Layers className="text-violet-400" size={28} />
                <div>
                    <h2 className="text-2xl font-bold text-white">
                        Strongest Skills
                    </h2>
                    <p className="text-slate-400">
                        Ranked by evidence depth — proven in bullets beats
                        named in a list.
                    </p>
                </div>
            </div>

            <div className="flex flex-wrap gap-3">
                {topSkills.map((entry) => (
                    <span
                        key={entry.skill}
                        className="inline-flex items-center gap-2.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-2 text-sm font-semibold text-violet-200"
                    >
                        {entry.skill}
                        <DepthDots depth={entry.depth} />
                        <span className="text-xs font-medium text-violet-300/70">
                            {DEPTH_LABELS[entry.depth] || "Listed"} · ×
                            {entry.mentions}
                        </span>
                    </span>
                ))}
            </div>
        </motion.div>
    );
};

/* ------------------------------------------------------------------ */
/* Multi-role fit                                                      */
/* ------------------------------------------------------------------ */

const roleBarClass = (score) =>
    score >= 75
        ? "from-emerald-500 to-cyan-400"
        : score >= 45
          ? "from-violet-500 to-cyan-400"
          : "from-slate-500 to-slate-400";

const RoleSkillChips = ({ label, skills, positive }) => {
    if (!Array.isArray(skills) || skills.length === 0) return null;

    return (
        <div>
            <p className="micro-label mb-2">{label}</p>
            <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                    <span
                        key={skill}
                        className={`rounded-full px-3 py-1.5 text-sm font-semibold ${
                            positive
                                ? "border border-green-500/30 bg-green-500/15 text-green-400"
                                : "border border-amber-500/30 bg-amber-500/15 text-amber-400"
                        }`}
                    >
                        {skill}
                    </span>
                ))}
            </div>
        </div>
    );
};

/*
 * Ranked fit against six weighted role profiles. The server sends
 * roles already sorted; the best fit is highlighted and expanded by
 * default so its evidence and gaps are visible without a click.
 * Other roles expand in place. Hidden entirely for old analyses and
 * the AI fallback, where roleFit is absent/null.
 */
const RoleFitCard = ({ roleFit, bestFitRole }) => {
    const roles = Array.isArray(roleFit)
        ? roleFit.filter(
              (entry) =>
                  entry &&
                  typeof entry.role === "string" &&
                  Number.isFinite(entry.score)
          )
        : [];
    const bestRole = bestFitRole || roles[0]?.role;
    const [expandedRole, setExpandedRole] = useState(bestRole);

    if (roles.length === 0) return null;

    const activeRole = roles.some((entry) => entry.role === expandedRole)
        ? expandedRole
        : bestRole;

    return (
        <motion.div {...cardMotion} className={cardClass}>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <Compass className="text-violet-400" size={28} />
                    <div>
                        <h2 className="text-2xl font-bold text-white">
                            Role Fit
                        </h2>
                        <p className="text-slate-400">
                            Which software role your evidence fits best.
                        </p>
                    </div>
                </div>
                {bestRole && (
                    <span className="inline-flex items-center gap-2 rounded-full border border-violet-500/40 bg-violet-500/10 px-4 py-1.5 text-sm font-semibold text-violet-300">
                        <BadgeCheck size={16} />
                        Best fit: {bestRole}
                    </span>
                )}
            </div>

            <div className="space-y-3">
                {roles.map((entry) => {
                    const isBest = entry.role === bestRole;
                    const isExpanded = entry.role === activeRole;
                    const score = Math.min(
                        100,
                        Math.max(0, Math.round(entry.score))
                    );

                    return (
                        <div
                            key={entry.role}
                            className={`rounded-2xl border p-5 ${
                                isBest
                                    ? "border-violet-500/40 bg-violet-500/10"
                                    : "border-slate-800 bg-slate-800/50"
                            }`}
                        >
                            <button
                                type="button"
                                onClick={() =>
                                    setExpandedRole(
                                        isExpanded ? null : entry.role
                                    )
                                }
                                className="w-full text-left"
                                aria-expanded={isExpanded}
                            >
                                <span className="mb-3 flex flex-wrap items-center justify-between gap-3">
                                    <span className="flex flex-wrap items-center gap-2.5">
                                        <span className="text-lg font-semibold text-white">
                                            {entry.role}
                                        </span>
                                        {isBest && (
                                            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/40 bg-violet-400/15 px-2.5 py-1 text-xs font-bold text-violet-200">
                                                <BadgeCheck size={13} />
                                                Best fit
                                            </span>
                                        )}
                                    </span>
                                    <span className="flex items-center gap-2">
                                        <span className="font-mono text-2xl font-bold text-white">
                                            {score}
                                        </span>
                                        <ChevronDown
                                            size={20}
                                            className={`text-slate-400 transition-transform duration-300 ${
                                                isExpanded ? "rotate-180" : ""
                                            }`}
                                        />
                                    </span>
                                </span>

                                <span className="block h-2 overflow-hidden rounded-full bg-slate-800">
                                    <motion.span
                                        initial={{ width: 0 }}
                                        whileInView={{
                                            width: `${score}%`,
                                        }}
                                        viewport={{ once: true }}
                                        transition={{ duration: 0.8 }}
                                        className={`block h-full rounded-full bg-gradient-to-r ${roleBarClass(score)}`}
                                    />
                                </span>
                            </button>

                            <AnimatePresence initial={false}>
                                {isExpanded && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{
                                            height: "auto",
                                            opacity: 1,
                                        }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.3 }}
                                        className="overflow-hidden"
                                    >
                                        <div className="mt-5 grid gap-5 md:grid-cols-2">
                                            <RoleSkillChips
                                                label="Matched evidence"
                                                skills={entry.matched}
                                                positive
                                            />
                                            <RoleSkillChips
                                                label="Biggest gaps"
                                                skills={entry.missing}
                                                positive={false}
                                            />
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    );
                })}
            </div>
        </motion.div>
    );
};

/* ------------------------------------------------------------------ */
/* Timeline                                                            */
/* ------------------------------------------------------------------ */

const MONTH_NAMES = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const formatMonth = (value) => {
    if (value === "present") return "Present";
    const [year, month] = String(value).split("-");
    const name = MONTH_NAMES[parseInt(month, 10) - 1];
    return name ? `${name} ${year}` : value;
};

const formatDuration = (months) => {
    if (!months) return "0 months";
    const years = Math.floor(months / 12);
    const rest = months % 12;
    if (years === 0) return `${months} month${months === 1 ? "" : "s"}`;
    return rest === 0
        ? `${years} yr`
        : `${years} yr ${rest} mo`;
};

const TimelineStrip = ({ timeline }) => {
    if (!timeline || !Array.isArray(timeline.entries)) return null;
    if (timeline.entries.length === 0) return null;

    return (
        <motion.div {...cardMotion} className={cardClass}>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <CalendarRange className="text-cyan-400" size={28} />
                    <div>
                        <h2 className="text-2xl font-bold text-white">
                            Experience Timeline
                        </h2>
                        <p className="text-slate-400">
                            Only month-precision ranges count as verified.
                        </p>
                    </div>
                </div>
                <div className="text-right">
                    <span className="font-mono text-4xl font-bold text-cyan-300">
                        {formatDuration(timeline.totalExperienceMonths)}
                    </span>
                    <p className="micro-label">Verified experience</p>
                </div>
            </div>

            <div className="space-y-3">
                {timeline.entries.map((entry, index) => (
                    <div
                        key={`${entry.start}-${entry.end}-${index}`}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-800/50 px-5 py-3.5"
                    >
                        <span className="font-mono font-semibold text-slate-200">
                            {formatMonth(entry.start)} —{" "}
                            {formatMonth(entry.end)}
                        </span>
                        <span className="flex items-center gap-3">
                            <span className="text-sm text-slate-400">
                                {formatDuration(entry.months)}
                            </span>
                            {entry.verified ? (
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-green-500/30 bg-green-500/15 px-3 py-1 text-xs font-semibold text-green-400">
                                    <BadgeCheck size={13} />
                                    Verified
                                </span>
                            ) : (
                                <span className="rounded-full border border-slate-600/60 bg-slate-700/30 px-3 py-1 text-xs font-semibold text-slate-400">
                                    Year only
                                </span>
                            )}
                        </span>
                    </div>
                ))}
            </div>

            {Array.isArray(timeline.gaps) && timeline.gaps.length > 0 && (
                <p className="mt-4 flex items-start gap-2 text-sm text-amber-300">
                    <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                    {timeline.gaps
                        .map(
                            (gap) =>
                                `${formatDuration(gap.months)} gap between ${formatMonth(gap.afterEnd)} and ${formatMonth(gap.beforeStart)}`
                        )
                        .join("; ")}
                    {" "}— be ready to explain it in interviews.
                </p>
            )}
        </motion.div>
    );
};

/* ------------------------------------------------------------------ */
/* Spelling                                                            */
/* ------------------------------------------------------------------ */

const SpellingCard = ({ spellingIssues }) => {
    if (!Array.isArray(spellingIssues) || spellingIssues.length === 0) {
        return null;
    }

    return (
        <motion.div {...cardMotion} className={cardClass}>
            <div className="mb-6 flex items-center gap-3">
                <SpellCheck className="text-amber-400" size={28} />
                <div>
                    <h2 className="text-2xl font-bold text-white">
                        Spelling Check
                    </h2>
                    <p className="text-slate-400">
                        Typos cost credibility with recruiters and ATS
                        parsers.
                    </p>
                </div>
            </div>

            <div className="space-y-3">
                {spellingIssues.map((issue) => (
                    <div
                        key={issue.word}
                        className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-800 bg-slate-800/50 px-5 py-3.5"
                    >
                        <span className="font-mono font-semibold text-red-400 line-through decoration-red-400/60">
                            {issue.word}
                        </span>
                        <span className="text-slate-500">→</span>
                        <span className="font-mono font-semibold text-green-400">
                            {issue.suggestion}
                        </span>
                        {issue.count > 1 && (
                            <span className="text-sm text-slate-500">
                                ×{issue.count}
                            </span>
                        )}
                        <span
                            className={`ml-auto rounded-full border px-3 py-1 text-xs font-semibold ${
                                issue.confidence === "high"
                                    ? "border-amber-500/30 bg-amber-500/15 text-amber-400"
                                    : "border-slate-600/60 bg-slate-700/30 text-slate-400"
                            }`}
                        >
                            {issue.confidence === "high"
                                ? "Likely typo"
                                : "Worth checking"}
                        </span>
                    </div>
                ))}
            </div>
        </motion.div>
    );
};

/* ------------------------------------------------------------------ */
/* Panel                                                               */
/* ------------------------------------------------------------------ */

/*
 * The explainability stack, in reading order: why the score is what
 * it is, which bullets to fix, strongest skills, role fit, timeline,
 * spelling. Renders nothing when the analysis carries none of these
 * fields (AI fallback / older stored analyses).
 */
const ExplainabilityPanel = ({ analysis }) => {
    if (!analysis) return null;

    const hasAny =
        (Array.isArray(analysis.scoreBreakdown) &&
            analysis.scoreBreakdown.length > 0) ||
        analysis.bulletAnalysis ||
        (Array.isArray(analysis.topSkills) &&
            analysis.topSkills.length > 0) ||
        (Array.isArray(analysis.roleFit) &&
            analysis.roleFit.length > 0) ||
        (analysis.timeline?.entries?.length > 0) ||
        (Array.isArray(analysis.spellingIssues) &&
            analysis.spellingIssues.length > 0);

    if (!hasAny) return null;

    return (
        <>
            <WhyThisScore analysis={analysis} />
            <BulletFeedback bulletAnalysis={analysis.bulletAnalysis} />
            <TopSkills topSkills={analysis.topSkills} />
            <RoleFitCard
                roleFit={analysis.roleFit}
                bestFitRole={analysis.bestFitRole}
            />
            <TimelineStrip timeline={analysis.timeline} />
            <SpellingCard spellingIssues={analysis.spellingIssues} />
        </>
    );
};

export default ExplainabilityPanel;
