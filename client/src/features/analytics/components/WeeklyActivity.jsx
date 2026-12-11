import { Flame, CheckCircle2 } from "lucide-react";

const colors = [
  "bg-slate-800",
  "bg-emerald-900",
  "bg-emerald-700",
  "bg-emerald-500",
  "bg-emerald-300",
];

const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];

const emptyActivity = [
  [0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0],
];

const WeeklyActivity = ({ activity = emptyActivity }) => {
  const totalSolved = activity.flat().reduce((a, b) => a + b, 0);

  const streak = activity.flat().filter((x) => x > 0).length;

  return (
    <div className="glass-card p-7">

      {/* Header */}

      <div className="mb-8 flex items-center justify-between">

        <div>

          <h2 className="font-display text-2xl font-bold text-white">
            Weekly Activity
          </h2>

          <p className="mt-1 text-slate-400">
            Keep your consistency alive 🔥
          </p>

        </div>

        <div className="flex gap-3">

          <div className="rounded-2xl bg-white/[0.05] px-5 py-3">

            <div className="flex items-center gap-2 text-orange-400">

              <Flame size={18} />

              <span className="text-sm">Streak</span>

            </div>

            <p className="mt-1 font-mono text-2xl font-bold text-white">
              {streak}
            </p>

          </div>

          <div className="rounded-2xl bg-white/[0.05] px-5 py-3">

            <div className="flex items-center gap-2 text-green-400">

              <CheckCircle2 size={18} />

              <span className="text-sm">Solved</span>

            </div>

            <p className="mt-1 font-mono text-2xl font-bold text-white">
              {totalSolved}
            </p>

          </div>

        </div>

      </div>

      {/* Heatmap */}

      <div className="space-y-4">

        {activity.map((week, row) => (

          <div
            key={row}
            className="flex items-center gap-4"
          >

            <span className="w-10 text-sm text-slate-400">
              {days[row]}
            </span>

            <div className="flex gap-2">

              {week.map((cell, col) => (

                <div
                  key={col}
                  title={`${cell} submissions`}
                  className={`h-6 w-6 rounded-md ${colors[cell]}
                  transition-all duration-200
                  hover:scale-125
                  hover:ring-2
                  hover:ring-emerald-400`}
                />

              ))}

            </div>

          </div>

        ))}

      </div>

      {/* Legend */}

      <div className="mt-8 flex items-center justify-end gap-2 text-xs text-slate-500">

        <span>Less</span>

        {colors.map((color, i) => (

          <div
            key={i}
            className={`h-3 w-3 rounded ${color}`}
          />

        ))}

        <span>More</span>

      </div>

    </div>
  );
};

export default WeeklyActivity;