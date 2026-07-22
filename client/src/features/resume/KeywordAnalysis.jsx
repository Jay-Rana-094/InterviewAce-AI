import { motion } from "framer-motion";
import { CheckCircle2, XCircle } from "lucide-react";

const Chip = ({ text, positive }) => (
  <motion.div
    whileHover={{
      scale: 1.05,
    }}
    whileTap={{
      scale: 0.96,
    }}
    className={`rounded-full px-4 py-2 text-sm font-semibold transition
      ${
        positive
          ? "bg-green-500/15 text-green-400 border border-green-500/30"
          : "bg-red-500/15 text-red-400 border border-red-500/30"
      }`}
  >
    {text}
  </motion.div>
);

const KeywordAnalysis = ({ analysis }) => {
  return (
    <div className="grid gap-8 lg:grid-cols-2">

      {/* Matched */}

      <motion.div
        initial={{
          opacity: 0,
          x: -20,
        }}
        whileInView={{
          opacity: 1,
          x: 0,
        }}
        viewport={{ once: true }}
        className="rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-xl"
      >
        <div className="mb-6 flex items-center gap-3">

          <CheckCircle2
            className="text-green-400"
            size={28}
          />

          <h2 className="text-2xl font-bold text-white">
            Matched Keywords
          </h2>

        </div>

        <div className="flex flex-wrap gap-3">

          {analysis.matchedKeywords.map((item) => (
            <Chip
              key={item}
              text={item}
              positive
            />
          ))}

        </div>

      </motion.div>

      {/* Missing */}

      <motion.div
        initial={{
          opacity: 0,
          x: 20,
        }}
        whileInView={{
          opacity: 1,
          x: 0,
        }}
        viewport={{ once: true }}
        className="rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-xl"
      >
        <div className="mb-6 flex items-center gap-3">

          <XCircle
            className="text-red-400"
            size={28}
          />

          <h2 className="text-2xl font-bold text-white">
            Missing Keywords
          </h2>

        </div>

        <div className="flex flex-wrap gap-3">

          {analysis.missingKeywords.map((item) => (
            <Chip
              key={item}
              text={item}
            />
          ))}

        </div>

      </motion.div>

    </div>
  );
};

export default KeywordAnalysis;