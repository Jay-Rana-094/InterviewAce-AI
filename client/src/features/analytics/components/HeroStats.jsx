import {
  Flame,
  Target,
  Trophy,
} from "lucide-react";

const HeroStats = ({ stats }) => {
  const items = [
    {
      title: "Current Streak",
      value: stats ? `${stats.streak} Days` : "–",
      icon: Flame,
      color: "from-orange-500 to-red-500",
    },
    {
      title: "Accuracy",
      value: stats ? `${stats.averageScore}%` : "–",
      icon: Target,
      color: "from-emerald-500 to-green-500",
    },
    {
      title: "Solved",
      value: stats ? stats.dsaSolved : "–",
      icon: Trophy,
      color: "from-purple-500 to-pink-500",
    },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <div
            key={item.title}
            className="glass-card glass-card-hover p-6"
          >
            <div
              className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-r ${item.color}`}
            >
              <Icon className="text-white" size={26} />
            </div>

            <h3 className="micro-label mt-5">
              {item.title}
            </h3>

            <h1 className="mt-2 font-mono text-4xl font-bold text-white">
              {item.value}
            </h1>
          </div>
        );
      })}
    </div>
  );
};

export default HeroStats;
