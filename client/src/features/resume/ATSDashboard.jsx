import ATSReport from "./ATSReport";

import ATSScoreGauge from "./ATSScoreGauge";
import ATSRadarChart from "./ATSRadarChart";
import ScoreProgress from "./ScoreProgress";
import KeywordAnalysis from "./KeywordAnalysis";
import ResumeInsights from "./ResumeInsights";
import SummaryCard from "./AISummaryCard";
import ExplainabilityPanel, {
    PredictedCategoryChip,
    VersionHistoryCard,
} from "./ExplainabilityPanel";
import downloadATSReport from "./utils/downloadATSReport";
import {
    Download,
    Cpu,
    Sparkles,
    Target,
    Users,
} from "lucide-react";

/*
 * Which engine produced this analysis. Old stored analyses (pre-NLP)
 * have no engine field and show no badge, rendering as before.
 */
const EngineBadge = ({ engine }) => {
    if (engine === "interviewace-nlp") {
        return (
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-500/40 bg-violet-500/10 px-4 py-1.5 text-sm font-semibold text-violet-300">
                <Cpu size={16} />
                Analyzed by InterviewAce NLP
            </span>
        );
    }

    if (engine === "ai-fallback") {
        return (
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-600/60 bg-slate-700/30 px-4 py-1.5 text-sm font-semibold text-slate-300">
                <Sparkles size={16} />
                AI analysis
            </span>
        );
    }

    return null;
};

/*
 * JD match result. In-session analyses carry analysis.jdMatch
 * ({ score, semanticScore, matchedKeywords, missingKeywords }); a
 * stored resume carries jdMatchScore / jdSemanticScore /
 * jdMatchedKeywords / jdMissingKeywords. Accept either shape;
 * render nothing when no match has been run.
 *
 * Phase E3 semanticScore is the LSA meaning-based match, shown
 * beside the headline score and never blended into it. It hides
 * when null (older analyses, AI fallback, no vocabulary overlap).
 */
const JDMatchCard = ({ analysis }) => {
    const score = analysis.jdMatch?.score ?? analysis.jdMatchScore;
    if (score == null) return null;

    const semanticScore =
        analysis.jdMatch?.semanticScore ?? analysis.jdSemanticScore;

    const matched =
        analysis.jdMatch?.matchedKeywords ??
        analysis.jdMatchedKeywords ??
        [];
    const missing =
        analysis.jdMatch?.missingKeywords ??
        analysis.jdMissingKeywords ??
        [];

    const chip = (text, positive) => (
        <span
            key={text}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                positive
                    ? "border border-green-500/30 bg-green-500/15 text-green-400"
                    : "border border-amber-500/30 bg-amber-500/15 text-amber-400"
            }`}
        >
            {text}
        </span>
    );

    return (
        <div className="rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-xl">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <Target className="text-violet-400" size={28} />
                    <h2 className="text-2xl font-bold text-white">
                        Job Description Match
                    </h2>
                </div>

                <span className="font-mono text-4xl font-bold text-violet-300">
                    {score}%
                </span>
            </div>

            {Number.isFinite(semanticScore) && (
                <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-cyan-500/25 bg-cyan-500/10 px-5 py-4">
                    <span className="font-mono text-2xl font-bold text-cyan-300">
                        {semanticScore}%
                    </span>
                    <div>
                        <p className="text-sm font-semibold text-cyan-200">
                            Semantic match
                        </p>
                        <p className="text-sm text-slate-400">
                            Meaning-based match — understands related
                            terms, trained on 4,983 resumes and job
                            descriptions.
                        </p>
                    </div>
                </div>
            )}

            {matched.length > 0 && (
                <div className="mb-6">
                    <p className="micro-label mb-3">
                        You have these
                    </p>
                    <div className="flex flex-wrap gap-3">
                        {matched.map((item) => chip(item, true))}
                    </div>
                </div>
            )}

            {missing.length > 0 && (
                <div>
                    <p className="micro-label mb-3">
                        The job wants these
                    </p>
                    <div className="flex flex-wrap gap-3">
                        {missing.map((item) => chip(item, false))}
                    </div>
                </div>
            )}
        </div>
    );
};

/*
 * Peer percentile with its basis labelled honestly. "live" means
 * the aggregate of InterviewAce local-engine analyses; "benchmark"
 * means the bundled public IT-resume reference population, which
 * differs from our users and must not be presented as peer data.
 */
const PercentileLine = ({ percentile }) => {
    if (
        !percentile ||
        !Number.isFinite(percentile.value) ||
        !Number.isFinite(percentile.sampleSize)
    ) {
        return null;
    }

    const basisLabel =
        percentile.basis === "live"
            ? `based on ${percentile.sampleSize} resumes analyzed here`
            : `benchmark: ${percentile.sampleSize} public IT resumes`;

    return (
        <p className="mt-4 flex flex-wrap items-center justify-center gap-2 text-center text-sm text-slate-400">
            <Users size={16} className="text-cyan-400" />
            <span>
                Higher than{" "}
                <span className="font-semibold text-cyan-300">
                    {percentile.value}%
                </span>{" "}
                of analyzed resumes
            </span>
            <span className="text-slate-500">({basisLabel})</span>
        </p>
    );
};

const ATSDashboard = ({
    analysis,
    historyData = null,
    userId,
    bulletRewrites = null,
    bulletRewritesSource = "",
}) => {
    if (!analysis) return null;

    return (
        <ATSReport>

            {/* Engine badge + predicted category (own-NLP only) */}

            <div className="flex flex-wrap items-center gap-3">
                <EngineBadge engine={analysis.engine} />
                <PredictedCategoryChip
                    predictedCategory={analysis.predictedCategory}
                />
            </div>

            {/* Hero */}

            <div className="grid gap-8 lg:grid-cols-2 xl:">

                <div className="xl:col-span-2">
                    <ATSScoreGauge score={analysis.atsScore} />
                    <PercentileLine
                        percentile={analysis.percentile}
                    />
                </div>

                <div className="xl:col-span-3">
                    <ATSRadarChart analysis={analysis} />
                </div>

            </div>

            {/* Score Breakdown */}

            <ScoreProgress
                skillsScore={analysis.skillsScore}
                keywordScore={analysis.keywordScore}
                formatScore={analysis.formatScore}
                experienceScore={analysis.experienceScore}
                projectsScore={analysis.projectsScore}
            />

            {/* Explainability: why this score, bullet feedback,
                strongest skills, role fit, timeline, spelling.
                Each card hides when its field is absent. */}

            <ExplainabilityPanel
                analysis={analysis}
                userId={userId}
                bulletRewrites={bulletRewrites}
                bulletRewritesSource={bulletRewritesSource}
            />

            {/* Phase D: ATS across archived + current versions */}

            <VersionHistoryCard historyData={historyData} />

            {/* Keywords */}

            <KeywordAnalysis analysis={analysis} />

            {/* Job Description Match (when a JD was matched) */}

            <JDMatchCard analysis={analysis} />

            {/* Resume Insights */}

            <ResumeInsights analysis={analysis} />

            {/* AI Summary */}

            <SummaryCard analysis={analysis} />

            <button
                onClick={() =>
                    downloadATSReport(
                        analysis,
                        "Jay"
                    )
                }
                className="flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-white hover:bg-emerald-700"
            >
                <Download size={18} />
                Download ATS Report
            </button>
        </ATSReport>

    );
};

export default ATSDashboard;
