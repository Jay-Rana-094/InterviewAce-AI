import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getDashboardStats } from "@/services/analyticsService";

const ActivityTimeline = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const userId = user?._id || user?.id;
    if (!userId) return;

    getDashboardStats(userId)
      .then(setStats)
      .catch(() => {});
  }, [user?._id, user?.id]);

  // Real recent activity: completed interviews and solved problems,
  // newest first.
  const activity = stats?.recentActivity || [];

  return (
    <div className="glass-card glass-card-hover p-6">
      <p className="micro-label">Activity</p>
      <h2 className="mb-6 mt-1 font-display text-xl font-semibold">
        Recent Activity
      </h2>

      {activity.length ? (
        <div className="space-y-5">
          {activity.map((item, index) => (
            <div
              key={`${item.type}-${item.date}-${index}`}
              className="flex gap-4"
            >
              <div className="mt-2 h-3 w-3 shrink-0 rounded-full bg-blue-600" />

              <div>
                <p className="text-slate-300">
                  {item.title}
                </p>

                <p className="text-sm text-slate-500">
                  {item.subtitle}
                  {item.score !== null && item.score !== undefined
                    ? ` • ${item.score}%`
                    : ""}
                  {" • "}
                  {new Date(item.date).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-slate-400">
          No recent activity yet — solve a problem or take an
          interview to get started.
        </p>
      )}
    </div>
  );
};

export default ActivityTimeline;
