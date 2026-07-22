import { motion } from "framer-motion";
import { CheckCircle2, XCircle } from "lucide-react";

const Chip = ({ text, positive }) => (
  <motion.span
    whileHover={{
      scale: 1.05,
    }}
    whileTap={{
      scale: 0.95,
    }}
    className={`rounded-full px-4 py-2 text-sm font-medium transition
      ${
        positive
          ? "bg-green-500/15 text-green-400 border border-green-500/30"
          : "bg-red-500/15 text-red-400 border border-red-500/30"
      }`}
  >
    {text}
  </motion.span>
);

const KeywordSection = ({
  matchedKeywords = [],
  missingKeywords = [],
}) => {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 30,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.45,
      }}
      className="rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-xl"
    >
      <h2 className="mb-8 text-2xl font-bold text-white">
        ATS Keyword Analysis
      </h2>

      {/* Matched */}

      <div className="mb-10">

        <div className="mb-4 flex items-center gap-3">

          <CheckCircle2
            className="text-green-400"
            size={24}
          />

          <h3 className="text-xl font-semibold text-green-400">
            Matched Keywords
          </h3>

        </div>

        <div className="flex flex-wrap gap-3">

          {matchedKeywords.length ? (
            matchedKeywords.map((keyword, index) => (
              <Chip
                key={index}
                text={keyword}
                positive
              />
            ))
          ) : (
            <p className="text-slate-400">
              No matched keywords found.
            </p>
          )}

        </div>

      </div>

      {/* Missing */}

      <div>

        <div className="mb-4 flex items-center gap-3">

          <XCircle
            className="text-red-400"
            size={24}
          />

          <h3 className="text-xl font-semibold text-red-400">
            Missing Keywords
          </h3>

        </div>

        <div className="flex flex-wrap gap-3">

          {missingKeywords.length ? (
            missingKeywords.map((keyword, index) => (
              <Chip
                key={index}
                text={keyword}
              />
            ))
          ) : (
            <p className="text-slate-400">
              No missing keywords 🎉
            </p>
          )}

        </div>

      </div>
    </motion.div>
  );
};

export default KeywordSection;