import { useEffect, useMemo, useState } from "react";

import HeroStats from "../components/HeroStats";
import WeeklyActivity from "../components/WeeklyActivity";

import { getTopicMastery, getDashboardStats } from "@/services/analyticsService";
import CompanyAnalytics from "../components/CompanyAnalytics";

const topicIcons = {
  Arrays: "📚",
  Strings: "🔤",
  "Linked List": "🔗",
  Trees: "🌳",
  Graphs: "🕸️",
  DP: "🧩",
  Heap: "📦",
  Stack: "📚",
  Queue: "🚶",
  Greedy: "⚡",
  Backtracking: "🔁",
};

const AnalyticsPage = () => {
  const [mastery, setMastery] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("user"));

        const userId = user?.id || user?._id;

        const [masteryData, statsData] = await Promise.all([
          getTopicMastery(userId),
          getDashboardStats(userId),
        ]);

        setMastery(masteryData);
        setStats(statsData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const displayedTopics = useMemo(() => {
    if (showAll) return mastery;

    return mastery.slice(0, 3);
  }, [mastery, showAll]);

  return (
    <div className="space-y-10">

      {/* Hero */}

      <div className="rounded-3xl bg-linear-to-r from-blue-600 via-indigo-600 to-purple-700 p-10">

        <h1 className="font-display text-4xl font-bold text-white">
          Analytics Dashboard
        </h1>

        <p className="mt-3 text-lg text-white/80">
          Track your coding journey, interview preparation and growth.
        </p>

      </div>

      <HeroStats stats={stats} />

      <div className="grid gap-8 xl:grid-cols-2">

        {/* Weekly */}

        <div className="h-105">

          <WeeklyActivity activity={stats?.weeklyActivity} />

        </div>

        {/* Topic Mastery */}

        <div className="glass-card p-8">

          <div className="mb-8 flex items-center justify-between">

            <h2 className="font-display text-2xl font-bold text-white">
              Topic Mastery
            </h2>

            <span className="rounded-full bg-white/[0.05] px-4 py-2 font-mono text-sm text-slate-300">
              {mastery.length} Topics
            </span>

          </div>

          

          {loading ? (

            <div className="py-24 text-center text-slate-400">

              Loading analytics...

            </div>

          ) : (

            <>

              <div className="space-y-7">

                {displayedTopics.map((topic) => (

                  <div key={topic.topic}>

                    <div className="mb-3 flex items-center justify-between">

                      <div>

                        <h3 className="flex items-center gap-2 text-lg font-semibold text-white">

                          <span>

                            {topicIcons[topic.topic] || "📌"}

                          </span>

                          {topic.topic}

                        </h3>

                        <p className="text-sm text-slate-400">

                          <span className="font-mono text-white">{topic.solved}</span> of <span className="font-mono text-white">{topic.total}</span> solved

                        </p>

                      </div>

                      <span className="rounded-full bg-blue-500/15 px-3 py-1 font-mono text-sm font-semibold text-blue-400">

                        {topic.percentage}%

                      </span>

                    </div>

                    <div className="h-4 overflow-hidden rounded-full bg-slate-800">

                      <div
                        className="h-full rounded-full bg-linear-to-r from-cyan-400 via-blue-500 to-indigo-600 transition-all duration-700"
                        style={{
                          width: `${topic.percentage}%`,
                        }}
                      />

                    </div>

                  </div>

                ))}

              </div>

              {mastery.length > 6 && (

                <button
                  onClick={() => setShowAll(!showAll)}
                  className="mt-8 w-full rounded-2xl border border-slate-700 py-3 font-semibold text-blue-400 transition hover:bg-slate-800"
                >
                  {showAll
                    ? "Show Less ↑"
                    : "View All Topics →"}
                </button>

              )}

            </>

          )}

        </div>

      </div>
<div className="mt-10">
  <CompanyAnalytics />
</div>
    </div>
  );
};

export default AnalyticsPage;