import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getDashboardStats } from "@/services/analyticsService";

const RecentInterviews = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const userId = user?._id || user?.id;
    if (!userId) return;

    getDashboardStats(userId)
      .then(setStats)
      .catch(() => {});
  }, [user?._id, user?.id]);

  // Real completed interviews, newest first.
  const interviews = stats?.recentInterviews || [];

  return (
    <div className="glass-card glass-card-hover p-6">
      <p className="micro-label">History</p>
      <h2 className="mb-6 mt-1 font-display text-2xl font-bold">
        Recent Interviews
      </h2>

      {interviews.length ? (
        <div className="space-y-4">
          {interviews.map((item) => (
            <div
              key={`${item.company}-${item.role}-${item.completedAt}`}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-5"
            >
              <div>
                <h3 className="font-semibold">
                  {item.company}
                </h3>

                <p className="text-sm text-slate-400">
                  {item.role}
                </p>
              </div>

              <span className="rounded-full bg-blue-600 px-4 py-2 font-mono">
                {item.overallScore}%
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-slate-400">
          No interviews yet — take your first mock interview.
        </p>
      )}
    </div>
  );
};

export default RecentInterviews;
