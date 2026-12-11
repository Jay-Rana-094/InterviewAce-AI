import {
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  XCircle,
} from "lucide-react";

const StrengthWeakness = ({ report }) => {
  const strengths = report?.strengths || [];
  const weaknesses = report?.weaknesses || [];

  return (
    <div className="grid gap-8 lg:grid-cols-2">

      {/* Strengths */}

      <div className="rounded-2xl border border-emerald-500/20 bg-white/[0.03] p-8">

        <div className="mb-8 flex items-center gap-4">

          <div className="rounded-2xl bg-emerald-500/10 p-3">

            <TrendingUp
              className="text-emerald-400"
              size={28}
            />

          </div>

          <div>

            <h2 className="font-display text-2xl font-bold text-white">
              Strengths
            </h2>

            <p className="text-slate-400">
              Your strongest DSA topics
            </p>

          </div>

        </div>

        <div className="space-y-4">

          {strengths.length ? (

            strengths.map((topic) => (

              <div
                key={topic}
                className="flex items-center justify-between rounded-2xl bg-white/[0.05] px-5 py-4"
              >

                <div className="flex items-center gap-3">

                  <CheckCircle2
                    className="text-emerald-400"
                    size={20}
                  />

                  <span className="font-medium text-white">
                    {topic}
                  </span>

                </div>

                <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-sm font-semibold text-emerald-400">
                  Strong
                </span>

              </div>

            ))

          ) : (

            <p className="text-slate-400">
              Solve more questions to discover your strengths.
            </p>

          )}

        </div>

      </div>

      {/* Weaknesses */}

      <div className="rounded-2xl border border-red-500/20 bg-white/[0.03] p-8">

        <div className="mb-8 flex items-center gap-4">

          <div className="rounded-2xl bg-red-500/10 p-3">

            <TrendingDown
              className="text-red-400"
              size={28}
            />

          </div>

          <div>

            <h2 className="font-display text-2xl font-bold text-white">
              Weaknesses
            </h2>

            <p className="text-slate-400">
              Topics that need improvement
            </p>

          </div>

        </div>

        <div className="space-y-4">

          {weaknesses.length ? (

            weaknesses.map((topic) => (

              <div
                key={topic}
                className="flex items-center justify-between rounded-2xl bg-white/[0.05] px-5 py-4"
              >

                <div className="flex items-center gap-3">

                  <XCircle
                    className="text-red-400"
                    size={20}
                  />

                  <span className="font-medium text-white">
                    {topic}
                  </span>

                </div>

                <span className="rounded-full bg-red-500/10 px-3 py-1 text-sm font-semibold text-red-400">
                  Practice
                </span>

              </div>

            ))

          ) : (

            <p className="text-slate-400">
              Keep solving problems to identify weaker topics.
            </p>

          )}

        </div>

      </div>

    </div>
  );
};

export default StrengthWeakness;