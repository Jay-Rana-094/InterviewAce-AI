import { useEffect, useState } from "react";
import { Bot, Target, Flame } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getDashboardStats } from "@/services/analyticsService";
import { dailyTips } from "./dailyTips";

const getTodayTip = () => {
  const now = new Date();
  const dayOfYear = Math.floor(
    (now - new Date(now.getFullYear(), 0, 0)) / 86400000
  );

  return dailyTips[dayOfYear % dailyTips.length];
};

// Sidebar cards only. The chat itself lives in the floating
// CoachChatWidget, reachable from the circle at the bottom-right
// of every page.
const AICoach = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const userId = user?._id || user?.id;
    if (!userId) return;

    getDashboardStats(userId)
      .then(setStats)
      .catch(() => {});
  }, [user?._id, user?.id]);

  const dailyGoal = stats?.dailyGoal ?? 2;
  const todayInterviews = stats?.todayInterviews ?? 0;
  const goalDone = todayInterviews >= dailyGoal;
  const streak = stats?.streak ?? 0;

  return (
    <div className="flex h-full flex-col bg-slate-950 p-6">
      <h2 className="mb-8 flex items-center gap-2 text-2xl font-bold">
        <Bot className="text-blue-500" />
        AI Coach
      </h2>

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
        <h3 className="font-semibold">Today's Tip</h3>

        <p className="mt-3 text-sm text-slate-400">
          {getTodayTip()}
        </p>
      </div>

      <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-5">
        <div className="flex items-center gap-2">
          <Target className="text-green-400" />
          <h3>Daily Goal</h3>
        </div>

        <p className="mt-3 text-slate-400">
          {stats
            ? goalDone
              ? `Daily goal complete — ${todayInterviews} of ${dailyGoal} interviews done today.`
              : `${todayInterviews} of ${dailyGoal} interviews done today.`
            : `Complete ${dailyGoal} interviews today.`}
        </p>
      </div>

      <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-5">
        <div className="flex items-center gap-2">
          <Flame className="text-orange-400" />
          <h3>Current Streak</h3>
        </div>

        <h1 className="mt-4 text-5xl font-bold">
          🔥 {stats ? streak : "–"}
        </h1>

        <p className="text-slate-400">
          {streak === 0 ? "Start your streak today!" : "Keep it going!"}
        </p>
      </div>
    </div>
  );
};

export default AICoach;
