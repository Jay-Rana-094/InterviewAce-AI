import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getDashboardStats } from "@/services/analyticsService";
import {
  Trophy,
  Medal,
  Flame,
  Star,
} from "lucide-react";

// Badges are earned from real data only — a badge appears when its
// requirement is actually met, and never before.
const BADGE_RULES = [
  {
    title: "First Interview",
    icon: Star,
    color: "text-purple-400",
    earned: (stats) => (stats?.interviews || 0) >= 1,
  },
  {
    title: "10 DSA Solved",
    icon: Medal,
    color: "text-blue-400",
    earned: (stats) => (stats?.dsaSolved || 0) >= 10,
  },
  {
    title: "100 DSA Solved",
    icon: Trophy,
    color: "text-yellow-400",
    earned: (stats) => (stats?.dsaSolved || 0) >= 100,
  },
  {
    title: "7 Day Streak",
    icon: Flame,
    color: "text-orange-400",
    earned: (stats) => (stats?.streak || 0) >= 7,
  },
];

const Achievements = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const userId = user?._id || user?.id;
    if (!userId) return;

    getDashboardStats(userId)
      .then(setStats)
      .catch(() => {});
  }, [user?._id, user?.id]);

  const earned = BADGE_RULES.filter((badge) => badge.earned(stats));

  return (
    <div className="glass-card glass-card-hover p-6">
      <p className="micro-label">Milestones</p>
      <h2 className="mb-6 mt-1 font-display text-xl font-semibold">
        Achievements
      </h2>

      {earned.length ? (
        <div className="grid gap-5 md:grid-cols-2">
          {earned.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-xl border border-white/10 bg-white/[0.03] p-5"
              >
                <Icon
                  className={`${item.color} mb-4`}
                  size={36}
                />

                <h3 className="font-semibold">
                  {item.title}
                </h3>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-slate-400">
          No achievements yet — complete your first interview or solve
          10 problems to earn your first badge.
        </p>
      )}
    </div>
  );
};

export default Achievements;
