import { motion } from "framer-motion";

const ProgressItem = ({
  title,
  score,
  color = "bg-blue-500",
}) => {
  return (
    <motion.div
      initial={{
        opacity: 0,
        x: -20,
      }}
      animate={{
        opacity: 1,
        x: 0,
      }}
      transition={{
        duration: 0.4,
      }}
      className="space-y-2"
    >
      <div className="flex items-center justify-between">

        <h3 className="font-medium text-slate-300">
          {title}
        </h3>

        <span className="font-bold text-white">
          {score}%
        </span>

      </div>

      <div className="h-3 overflow-hidden rounded-full bg-slate-800">

        <motion.div
          initial={{
            width: 0,
          }}
          animate={{
            width: `${score}%`,
          }}
          transition={{
            duration: 1,
          }}
          className={`h-full rounded-full ${color}`}
        />

      </div>
    </motion.div>
  );
};

const ScoreProgress = ({
  skillsScore,
  keywordScore,
  formatScore,
  experienceScore,
  projectsScore,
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
      className="rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-xl"
    >
      <h2 className="mb-8 text-2xl font-bold text-white">
        Score Breakdown
      </h2>

      <div className="space-y-7">

        <ProgressItem
          title="Technical Skills"
          score={skillsScore}
          color="bg-green-500"
        />

        <ProgressItem
          title="Keyword Match"
          score={keywordScore}
          color="bg-blue-500"
        />

        <ProgressItem
          title="Resume Formatting"
          score={formatScore}
          color="bg-yellow-500"
        />

        <ProgressItem
          title="Experience"
          score={experienceScore}
          color="bg-purple-500"
        />

        {/* Own-NLP analyses include a projects score; older stored
            AI analyses don't, so the bar hides when it's absent. */}
        {projectsScore != null && (
          <ProgressItem
            title="Projects"
            score={projectsScore}
            color="bg-cyan-500"
          />
        )}

      </div>
    </motion.div>
  );
};

export default ScoreProgress;