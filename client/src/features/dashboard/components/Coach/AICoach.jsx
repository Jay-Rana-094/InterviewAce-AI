import { Bot, Target, Flame } from "lucide-react";

const AICoach = () => {
  return (
    <div className="flex h-full flex-col bg-slate-950 p-6">
      <h2 className="mb-8 flex items-center gap-2 text-2xl font-bold">
        <Bot className="text-blue-500" />
        AI Coach
      </h2>

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
        <h3 className="font-semibold">Today's Tip</h3>

        <p className="mt-3 text-sm text-slate-400">
          Focus on explaining your thought process before jumping into code.
        </p>
      </div>

      <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-5">
        <div className="flex items-center gap-2">
          <Target className="text-green-400" />
          <h3>Daily Goal</h3>
        </div>

        <p className="mt-3 text-slate-400">
          Complete 2 interviews today.
        </p>
      </div>

      <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-5">
        <div className="flex items-center gap-2">
          <Flame className="text-orange-400" />
          <h3>Current Streak</h3>
        </div>

        <h1 className="mt-4 text-5xl font-bold">
          🔥 18
        </h1>

        <p className="text-slate-400">
          Keep it going!
        </p>
      </div>
    </div>
  );
};

export default AICoach;