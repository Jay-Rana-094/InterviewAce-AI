import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { getDashboardStats } from "@/services/analyticsService";
import {
  CheckCircle2,
  Flame,
  Target,
} from "lucide-react";

const ProgressCards = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const userId = user?._id || user?.id;
    if (!userId) return;

    getDashboardStats(userId)
      .then(setStats)
      .catch(() => {});
  }, [user?._id, user?.id]);

  // Real numbers only. Contest Rating is not shown — nothing in the
  // app tracks a contest rating. Completion is solved problems
  // against the DSA curriculum total.
  const solved = stats?.dsaSolved ?? 0;
  const streak = stats?.streak ?? 0;
  const completion = stats?.dsaTotal
    ? Math.round((solved / stats.dsaTotal) * 100)
    : 0;

  const cards = [
    {
      title: "Problems Solved",
      value: String(solved),
      icon: CheckCircle2,
      color: "from-green-500 to-emerald-500",
    },
    {
      title: "Current Streak",
      value: `${streak} Days`,
      icon: Flame,
      color: "from-orange-500 to-red-500",
    },
    {
      title: "Completion",
      value: `${completion}%`,
      icon: Target,
      color: "from-violet-500 to-purple-500",
    },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
      {cards.map((item, index) => {
        const Icon = item.icon;

        return (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08 }}
            whileHover={{ y: -5 }}
            className="rounded-3xl border border-slate-800 bg-slate-900 p-6"
          >
            <div
              className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br ${item.color}`}
            >
              <Icon className="text-white" size={28} />
            </div>

            <p className="mt-5 text-slate-400">
              {item.title}
            </p>

            <h2 className="mt-2 text-4xl font-bold text-white">
              {item.value}
            </h2>
          </motion.div>
        );
      })}
    </div>
  );
};

export default ProgressCards;
