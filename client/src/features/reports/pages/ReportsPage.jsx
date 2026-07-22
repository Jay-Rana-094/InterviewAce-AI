import { useEffect, useState } from "react";

import { getReport } from "@/services/reportService";

import ReportHero from "../components/ReportHero";
import ReadinessCards from "../components/ReadinessCards";
import StrengthWeakness from "../components/StrengthWeakness";
import AIRecommendations from "../components/AIRecommendations";

const ReportsPage = () => {
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReport = async () => {
            try {
                const user = JSON.parse(localStorage.getItem("user"));

                if (!user) return;

                const userId =
                    user.id ||
                    user._id ||
                    user.userId;

                if (!userId) {
                    console.error("User ID not found", user);
                    return;
                }

                const data = await getReport(userId);

                setReport(data);
            } catch (err) {
                console.error("Failed to fetch report:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchReport();
    }, []);

    if (loading) {
        return (
            <div className="flex h-[70vh] items-center justify-center">
                <div className="text-lg font-semibold text-white">
                    Loading Report...
                </div>
            </div>
        );
    }

    return (
        <div
            id="report-content"
            className="space-y-10"
        >
            <ReportHero report={report} />

            <ReadinessCards report={report} />

            <StrengthWeakness report={report} />

            <AIRecommendations report={report} />

        </div>
    );
};

export default ReportsPage;