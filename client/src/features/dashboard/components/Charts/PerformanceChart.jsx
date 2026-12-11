import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getDashboardStats } from "@/services/analyticsService";
import {
  ComposedChart,
  Area,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const PerformanceChart = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const userId = user?._id || user?.id;
    if (!userId) return;

    getDashboardStats(userId)
      .then(setStats)
      .catch(() => {});
  }, [user?._id, user?.id]);

  // Real average interview score per day for the last 7 days.
  // Days with no interview have no score, so the line breaks there.
  const data = stats?.weeklyScores || [];
  const hasInterviews = (stats?.interviews || 0) > 0;

  return (
    <div className="glass-card glass-card-hover p-6">
      <p className="micro-label">Analytics</p>
      <h2 className="mb-6 mt-1 font-display text-xl font-semibold text-white">
        Weekly Interview Score
      </h2>

      {!stats ? (
        <div className="flex h-80 items-center justify-center">
          <p className="text-slate-400">Loading your scores…</p>
        </div>
      ) : !hasInterviews ? (
        <div className="flex h-80 items-center justify-center">
          <p className="text-slate-400">
            No interviews yet — take your first mock interview to see
            your weekly scores.
          </p>
        </div>
      ) : (
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data}>
              <defs>
                <linearGradient
                  id="scoreStroke"
                  x1="0"
                  y1="0"
                  x2="1"
                  y2="0"
                >
                  <stop offset="0%" stopColor="#2563EB" />
                  <stop offset="50%" stopColor="#7C3AED" />
                  <stop offset="100%" stopColor="#22D3EE" />
                </linearGradient>
                <linearGradient
                  id="scoreFill"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#2563EB" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#2563EB" stopOpacity={0} />
                </linearGradient>
                <filter
                  id="lineGlow"
                  x="-20%"
                  y="-20%"
                  width="140%"
                  height="140%"
                >
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <CartesianGrid stroke="#1E293B" />

              <XAxis dataKey="day" stroke="#94A3B8" />

              <YAxis stroke="#94A3B8" domain={[0, 100]} />

              <Tooltip
                contentStyle={{
                  background: "rgba(2,6,23,0.9)",
                  border: "1px solid #1E293B",
                  borderRadius: "12px",
                  backdropFilter: "blur(12px)",
                  color: "#F1F5F9",
                }}
                labelStyle={{ color: "#94A3B8" }}
                cursor={{ stroke: "#334155", strokeWidth: 1 }}
              />

              <Area
                type="monotone"
                dataKey="score"
                stroke="none"
                fill="url(#scoreFill)"
              />

              <Line
                type="monotone"
                dataKey="score"
                stroke="url(#scoreStroke)"
                strokeWidth={4}
                filter="url(#lineGlow)"
                // Dots must stay on: with a single interview the week
                // has exactly one point, and a line alone cannot draw
                // it — dot={false} made the whole chart invisible.
                dot={{
                  r: 5,
                  fill: "#22D3EE",
                  stroke: "#020617",
                  strokeWidth: 2,
                  filter: "url(#lineGlow)",
                }}
                activeDot={{
                  r: 6,
                  fill: "#22D3EE",
                  stroke: "#020617",
                  strokeWidth: 2,
                  filter: "url(#lineGlow)",
                }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default PerformanceChart;
