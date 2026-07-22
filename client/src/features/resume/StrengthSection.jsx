import { motion } from "framer-motion";
import { CheckCircle2, AlertTriangle } from "lucide-react";

const ListItem = ({ text, positive }) => (
  <motion.div
    whileHover={{
      x: 5,
    }}
    className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-800/60 p-4 transition"
  >
    {positive ? (
      <CheckCircle2
        size={20}
        className="mt-0.5 text-green-400"
      />
    ) : (
      <AlertTriangle
        size={20}
        className="mt-0.5 text-yellow-400"
      />
    )}

    <p className="text-slate-300 leading-relaxed">
      {text}
    </p>
  </motion.div>
);

const StrengthSection = ({
  strengths = [],
  improvements = [],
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
        duration: 0.5,
      }}
      className="grid gap-8 lg:grid-cols-2"
    >
      {/* Strengths */}

      <div className="rounded-3xl border border-green-500/20 bg-slate-900 p-8 shadow-xl">

        <div className="mb-6 flex items-center gap-3">

          <CheckCircle2
            className="text-green-400"
            size={28}
          />

          <h2 className="text-2xl font-bold text-white">
            Strengths
          </h2>

        </div>

        <div className="space-y-4">

          {strengths.length ? (
            strengths.map((item, index) => (
              <ListItem
                key={index}
                text={item}
                positive
              />
            ))
          ) : (
            <p className="text-slate-400">
              No strengths available.
            </p>
          )}

        </div>

      </div>

      {/* Improvements */}

      <div className="rounded-3xl border border-yellow-500/20 bg-slate-900 p-8 shadow-xl">

        <div className="mb-6 flex items-center gap-3">

          <AlertTriangle
            className="text-yellow-400"
            size={28}
          />

          <h2 className="text-2xl font-bold text-white">
            Improvements
          </h2>

        </div>

        <div className="space-y-4">

          {improvements.length ? (
            improvements.map((item, index) => (
              <ListItem
                key={index}
                text={item}
              />
            ))
          ) : (
            <p className="text-slate-400">
              No improvements suggested.
            </p>
          )}

        </div>

      </div>
    </motion.div>
  );
};

export default StrengthSection;