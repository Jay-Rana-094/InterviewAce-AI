import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getDashboardStats } from "@/services/analyticsService";
import {
  LineChart,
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

      {!hasInterviews ? (
        <div className="flex h-80 items-center justify-center">
          <p className="text-slate-400">
            No interviews yet — take your first mock interview to see
            your weekly scores.
          </p>
        </div>
      ) : (
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid stroke="#1E293B" />

              <XAxis dataKey="day" stroke="#94A3B8" />

              <YAxis stroke="#94A3B8" domain={[0, 100]} />

              <Tooltip />

              <Line
                type="monotone"
                dataKey="score"
                stroke="#2563EB"
                strokeWidth={4}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default PerformanceChart;
