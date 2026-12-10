import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getDashboardStats } from "@/services/analyticsService";
import StatCard from "./StatCard";

const StatsGrid = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const userId = user?._id || user?.id;
    if (!userId) return;

    getDashboardStats(userId)
      .then(setStats)
      .catch(() => {});
  }, [user?._id, user?.id]);

  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
      <StatCard
        title="Interviews"
        value={stats ? String(stats.interviews) : "–"}
        color="blue"
      />

      <StatCard
        title="DSA Solved"
        value={stats ? String(stats.dsaSolved) : "–"}
        color="green"
      />

      <StatCard
        title="Average Score"
        value={stats ? `${stats.averageScore}%` : "–"}
        color="purple"
      />

      <StatCard
        title="Current Streak"
        value={
          stats
            ? `${stats.streak} Day${stats.streak === 1 ? "" : "s"}`
            : "–"
        }
        color="orange"
      />
    </div>
  );
};

export default StatsGrid;
