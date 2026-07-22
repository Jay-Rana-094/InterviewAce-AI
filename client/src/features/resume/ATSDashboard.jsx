import ATSReport from "./ATSReport";

import ATSScoreGauge from "./ATSScoreGauge";
import ATSRadarChart from "./ATSRadarChart";
import ScoreProgress from "./ScoreProgress";
import KeywordAnalysis from "./KeywordAnalysis";
import ResumeInsights from "./ResumeInsights";
import SummaryCard from "./AISummaryCard";
import downloadATSReport from "./utils/downloadATSReport";
import { Download } from "lucide-react";

const ATSDashboard = ({ analysis }) => {
    if (!analysis) return null;

    return (
        <ATSReport>

            {/* Hero */}

            <div className="grid gap-8 lg:grid-cols-2 xl:">

                <div className="xl:col-span-2">
                    <ATSScoreGauge score={analysis.atsScore} />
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
            />

            {/* Keywords */}

            <KeywordAnalysis analysis={analysis} />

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