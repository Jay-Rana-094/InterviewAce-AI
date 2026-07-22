import {
  Trophy,
  Flame,
  Brain,
  Building2,
  Medal,
  Lock,
} from "lucide-react";

const Achievements = ({ report }) => {
  const solved =
    (report?.difficulty?.Easy || 0) +
    (report?.difficulty?.Medium || 0) +
    (report?.difficulty?.Hard || 0);

  const companies = Object.keys(report?.companies || {}).length;

  const badges = [
    {
      title: "First Solve",
      desc: "Solve your first problem",
      unlocked: solved >= 1,
      icon: Trophy,
      color: "text-yellow-400",
    },
    {
      title: "10 Problems",
      desc: "Solve 10 coding problems",
      unlocked: solved >= 10,
      icon: Flame,
      color: "text-orange-400",
    },
    {
      title: "50 Problems",
      desc: "Reach 50 solved problems",
      unlocked: solved >= 50,
      icon: Medal,
      color: "text-green-400",
    },
    {
      title: "Interview Ready",
      desc: "Reach 80% readiness",
      unlocked: report?.readiness >= 80,
      icon: Brain,
      color: "text-blue-400",
    },
    {
      title: "Company Explorer",
      desc: "Practice 5 companies",
      unlocked: companies >= 5,
      icon: Building2,
      color: "text-violet-400",
    },
    {
      title: "DSA Master",
      desc: "Solve 100 problems",
      unlocked: solved >= 100,
      icon: Trophy,
      color: "text-pink-400",
    },
  ];

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900 p-8">

      <div className="mb-8">

        <h2 className="text-2xl font-bold text-white">
          Achievements
        </h2>

        <p className="mt-1 text-slate-400">
          Unlock milestones as you continue practicing.
        </p>

      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">

        {badges.map((badge) => {
          const Icon = badge.unlocked
            ? badge.icon
            : Lock;

          return (
            <div
              key={badge.title}
              className={`rounded-2xl border p-6 transition ${
                badge.unlocked
                  ? "border-slate-700 bg-slate-950 hover:border-blue-500"
                  : "border-slate-800 bg-slate-950 opacity-60"
              }`}
            >
              <div
                className={`mb-5 flex h-14 w-14 items-center justify-center rounded-2xl ${
                  badge.unlocked
                    ? "bg-slate-800"
                    : "bg-slate-900"
                }`}
              >
                <Icon
                  size={28}
                  className={
                    badge.unlocked
                      ? badge.color
                      : "text-slate-500"
                  }
                />
              </div>

              <h3 className="text-lg font-bold text-white">
                {badge.title}
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                {badge.desc}
              </p>

              <div className="mt-5">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    badge.unlocked
                      ? "bg-green-500/15 text-green-400"
                      : "bg-slate-800 text-slate-500"
                  }`}
                >
                  {badge.unlocked
                    ? "Unlocked"
                    : "Locked"}
                </span>
              </div>
            </div>
          );
        })}

      </div>

    </div>
  );
};

export default Achievements;