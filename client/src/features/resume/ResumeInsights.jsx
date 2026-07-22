import { motion } from "framer-motion";
import {
  BadgeCheck,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";

const ResumeInsights = ({ analysis }) => {
  return (
    <div className="grid gap-8 lg:grid-cols-2">

      {/* Strengths */}

      <motion.div
        initial={{ opacity: 0, x: -30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        className="rounded-3xl border border-green-500/20 bg-slate-900 p-8 shadow-xl"
      >
        <div className="mb-8 flex items-center gap-3">

          <BadgeCheck
            className="text-green-400"
            size={30}
          />

          <h2 className="text-2xl font-bold text-white">
            Resume Strengths
          </h2>

        </div>

        <div className="space-y-5">

          {analysis.strengths.map((item, index) => (
            <motion.div
              key={index}
              whileHover={{
                x: 6,
              }}
              className="flex items-start gap-4 rounded-2xl border border-green-500/20 bg-green-500/5 p-4"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-500 text-white font-bold">
                {index + 1}
              </div>

              <div>

                <h3 className="font-semibold text-green-300">
                  Strength {index + 1}
                </h3>

                <p className="mt-1 text-slate-300">
                  {item}
                </p>

              </div>
            </motion.div>
          ))}

        </div>
      </motion.div>

      {/* Improvements */}

      <motion.div
        initial={{ opacity: 0, x: 30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        className="rounded-3xl border border-orange-500/20 bg-slate-900 p-8 shadow-xl"
      >
        <div className="mb-8 flex items-center gap-3">

          <TrendingUp
            className="text-orange-400"
            size={30}
          />

          <h2 className="text-2xl font-bold text-white">
            Recommended Improvements
          </h2>

        </div>

        <div className="space-y-5">

          {analysis.improvements.map((item, index) => (
            <motion.div
              key={index}
              whileHover={{
                x: 6,
              }}
              className="flex items-start gap-4 rounded-2xl border border-orange-500/20 bg-orange-500/5 p-4"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-500 text-white font-bold">
                {index + 1}
              </div>

              <div>

                <h3 className="font-semibold text-orange-300">
                  Recommendation {index + 1}
                </h3>

                <p className="mt-1 text-slate-300">
                  {item}
                </p>

              </div>

            </motion.div>
          ))}

        </div>

        <div className="mt-8 rounded-2xl border border-orange-500/20 bg-orange-500/10 p-5">

          <div className="flex items-center gap-3">

            <AlertTriangle
              className="text-orange-400"
              size={24}
            />

            <div>

              <h3 className="font-semibold text-white">
                AI Recommendation
              </h3>

              <p className="mt-1 text-sm text-slate-300">
                Improving these areas can significantly increase your ATS
                compatibility and improve recruiter visibility.
              </p>

            </div>

          </div>

        </div>

      </motion.div>

    </div>
  );
};

export default ResumeInsights;