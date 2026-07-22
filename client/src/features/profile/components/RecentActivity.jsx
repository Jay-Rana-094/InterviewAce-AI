import {
  CalendarDays,
  CheckCircle2,
} from "lucide-react";

const RecentActivity = ({ activity }) => {
  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900 p-8">

      <div className="mb-8">

        <h2 className="text-2xl font-bold text-white">
          Recent Activity
        </h2>

        <p className="text-slate-400">
          Your latest solved problems
        </p>

      </div>

      {!activity.length ? (

        <div className="py-16 text-center">

          <CalendarDays
            size={50}
            className="mx-auto mb-4 text-slate-500"
          />

          <p className="text-slate-400">
            No recent activity yet.
          </p>

        </div>

      ) : (

        <div className="space-y-5">

          {activity.map((problem) => (

            <div
              key={problem.problemId}
              className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950 p-5 transition hover:border-blue-500"
            >

              <div className="flex items-center gap-4">

                <div className="rounded-xl bg-green-500/10 p-3">

                  <CheckCircle2
                    className="text-green-400"
                    size={22}
                  />

                </div>

                <div>

                  <h3 className="font-semibold text-white">

                    {problem.title}

                  </h3>

                  <p className="mt-1 text-sm text-slate-400">

                    {problem.topic} • {problem.difficulty}

                  </p>

                </div>

              </div>

              <div className="text-right">

                <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-blue-400">

                  {problem.company}

                </span>

                <p className="mt-2 text-xs text-slate-500">

                  {new Date(problem.solvedAt).toLocaleDateString()}

                </p>

              </div>

            </div>

          ))}

        </div>

      )}

    </div>
  );
};

export default RecentActivity;