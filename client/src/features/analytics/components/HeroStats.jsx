import {
  Flame,
  Target,
  Clock3,
  Trophy,
  Star,
  Medal,
} from "lucide-react";

import analytics from "../data/analytics";

const stats = [
  {
    title: "Current Streak",
    value: `${analytics.streak} Days`,
    icon: Flame,
    color: "from-orange-500 to-red-500",
  },
  {
    title: "Accuracy",
    value: `${analytics.accuracy}%`,
    icon: Target,
    color: "from-emerald-500 to-green-500",
  },
  {
    title: "Coding Hours",
    value: `${analytics.codingHours} hrs`,
    icon: Clock3,
    color: "from-blue-500 to-cyan-500",
  },
  {
    title: "Solved",
    value: analytics.solved,
    icon: Trophy,
    color: "from-purple-500 to-pink-500",
  },
  {
    title: "Global Rank",
    value: `#${analytics.rank}`,
    icon: Medal,
    color: "from-indigo-500 to-violet-500",
  },
  {
    title: "XP",
    value: analytics.xp,
    icon: Star,
    color: "from-yellow-500 to-orange-400",
  },
];

const HeroStats = () => {
  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {stats.map((item) => {
        const Icon = item.icon;

        return (
          <div
            key={item.title}
            className="rounded-3xl border border-slate-800 bg-slate-900 p-6 transition duration-300 hover:-translate-y-2 hover:border-blue-500"
          >
            <div
              className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-r ${item.color}`}
            >
              <Icon className="text-white" size={26} />
            </div>

            <h3 className="mt-5 text-slate-400">
              {item.title}
            </h3>

            <h1 className="mt-2 text-4xl font-bold text-white">
              {item.value}
            </h1>
          </div>
        );
      })}
    </div>
  );
};

export default HeroStats;