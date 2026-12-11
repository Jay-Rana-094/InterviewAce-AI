import {
  Brain,
  Trophy,
  Target,
} from "lucide-react";

const ReadinessCards = ({ report }) => {
  const cards = [
    {
      title: "AI Readiness",
      value: `${report?.readiness ?? 0}%`,
      icon: Brain,
      color: "text-blue-400",
    },
    {
      title: "Mock Interviews",
      value: report?.interviews ?? 0,
      icon: Trophy,
      color: "text-yellow-400",
    },
    {
      title: "Success Rate",
      value: `${report?.successRate ?? 0}%`,
      icon: Target,
      color: "text-green-400",
    },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-3">

      {cards.map((card) => {

        const Icon = card.icon;

        return (

          <div
            key={card.title}
            className="glass-card glass-card-hover p-8"
          >

            <Icon
              className={card.color}
              size={34}
            />

            <p className="micro-label mt-6">
              {card.title}
            </p>

            <h2 className="mt-2 font-display text-4xl font-bold text-white">
              {card.value}
            </h2>

          </div>

        );

      })}

    </div>
  );
};

export default ReadinessCards;