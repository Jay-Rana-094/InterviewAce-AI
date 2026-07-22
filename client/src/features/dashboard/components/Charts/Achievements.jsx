import {
  Trophy,
  Medal,
  Flame,
  Star,
} from "lucide-react";

const achievements = [
  {
    icon: Trophy,
    title: "Top Performer",
    color: "text-yellow-400",
  },
  {
    icon: Flame,
    title: "18 Day Streak",
    color: "text-orange-400",
  },
  {
    icon: Medal,
    title: "100 DSA Solved",
    color: "text-blue-400",
  },
  {
    icon: Star,
    title: "AI Master",
    color: "text-purple-400",
  },
];

const Achievements = () => {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <h2 className="mb-6 text-xl font-semibold">
        Achievements
      </h2>

      <div className="grid gap-5 md:grid-cols-2">
        {achievements.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-xl border border-slate-800 bg-slate-950 p-5"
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
    </div>
  );
};

export default Achievements;