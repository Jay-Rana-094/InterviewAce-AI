import {
  Sparkles,
  ArrowRight,
} from "lucide-react";

const AIRecommendations = ({ report }) => {
  const recommendations =
    report?.recommendations || [];

  return (
    <div className="rounded-2xl border border-violet-500/20 bg-white/[0.03] p-8">

      <div className="mb-8 flex items-center gap-4">

        <div className="rounded-2xl bg-violet-500/10 p-3">

          <Sparkles
            className="text-violet-400"
            size={28}
          />

        </div>

        <div>

          <h2 className="font-display text-2xl font-bold text-white">
            AI Recommendations
          </h2>

          <p className="text-slate-400">
            Personalized suggestions based on your progress.
          </p>

        </div>

      </div>

      <div className="space-y-4">

        {recommendations.length ? (

          recommendations.map((item, index) => (

            <div
              key={index}
              className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-violet-500"
            >

              <ArrowRight
                size={20}
                className="mt-0.5 text-violet-400"
              />

              <p className="leading-7 text-slate-300">
                {item}
              </p>

            </div>

          ))

        ) : (

          <p className="text-slate-400">
            No recommendations available.
          </p>

        )}

      </div>

    </div>
  );
};

export default AIRecommendations;