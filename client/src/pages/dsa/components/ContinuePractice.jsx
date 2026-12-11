import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { getDashboardStats } from "@/services/analyticsService";
import {
  PlayCircle,
  Clock3,
} from "lucide-react";

const ContinuePractice = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const userId = user?._id || user?.id;
    if (!userId) return;

    getDashboardStats(userId)
      .then(setStats)
      .catch(() => {});
  }, [user?._id, user?.id]);

  // Picks up from the last problem actually solved: its topic, its
  // title, and real progress within that topic.
  const lastSolved = stats?.lastSolved || null;
  const percentage = lastSolved
    ? Math.round((lastSolved.topicSolved / lastSolved.topicTotal) * 100)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card glass-card-hover p-8"
    >
      <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">

        <div>

          <div className="mb-3 flex items-center gap-2 text-violet-400">
            <PlayCircle size={20} />
            Keep Practicing
          </div>

          {lastSolved ? (
            <>
              <h2 className="font-display text-3xl font-bold text-white">
                {lastSolved.topic}
              </h2>

              <p className="mt-2 text-slate-400">
                Last solved: {lastSolved.title}
              </p>

              <div className="mt-5 flex items-center gap-2 text-slate-300">
                <Clock3 size={18} />
                <span className="font-mono">{lastSolved.topicSolved} / {lastSolved.topicTotal}</span> Questions
                Completed
              </div>

              <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-linear-to-r from-violet-500 to-pink-500"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </>
          ) : (
            <p className="mt-2 text-slate-400">
              No problems solved yet — solve your first problem to pick
              up where you left off.
            </p>
          )}

        </div>

      </div>
    </motion.div>
  );
};

export default ContinuePractice;
