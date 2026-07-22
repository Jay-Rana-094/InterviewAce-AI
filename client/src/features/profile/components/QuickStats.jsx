import {
  Brain,
  Trophy,
  CheckCircle2,
  Building2,
} from "lucide-react";

const QuickStats = ({ report }) => {
  const cards = [
    {
      title: "Problems Solved",
      value:
        (report?.difficulty?.Easy || 0) +
        (report?.difficulty?.Medium || 0) +
        (report?.difficulty?.Hard || 0),
      icon: CheckCircle2,
      color: "text-green-400",
      bg: "bg-green-500/10",
    },
    {
      title: "Readiness",
      value: `${report?.readiness || 0}%`,
      icon: Brain,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      title: "Success Rate",
      value: `${report?.successRate || 0}%`,
      icon: Trophy,
      color: "text-yellow-400",
      bg: "bg-yellow-500/10",
    },
    {
      title: "Companies",
      value: Object.keys(report?.companies || {}).length,
      icon: Building2,
      color: "text-purple-400",
      bg: "bg-purple-500/10",
    },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.title}
            className="group rounded-3xl border border-slate-800 bg-slate-900 p-7 transition-all duration-300 hover:-translate-y-1 hover:border-blue-500"
          >
            <div
              className={`mb-6 flex h-14 w-14 items-center justify-center rounded-2xl ${card.bg}`}
            >
              <Icon
                className={card.color}
                size={28}
              />
            </div>

            <h2 className="text-4xl font-bold text-white">
              {card.value}
            </h2>

            <p className="mt-2 text-slate-400">
              {card.title}
            </p>
          </div>
        );
      })}

    </div>
  );
};

export default QuickStats;