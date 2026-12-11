import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

const TopicCard = ({ topic }) => {
    const navigate = useNavigate();
  const percentage = Math.round(
    (topic.solved / topic.problems) * 100
  );

  return (
    <motion.div
      whileHover={{
        y: -8,
        scale: 1.02,
      }}
      transition={{
        duration: 0.25,
      }}
      className="group glass-card cursor-pointer overflow-hidden"
    >
      {/* Gradient Header */}

      <div
        className={`bg-linear-to-r ${topic.color} p-5`}
      >
        <div className="flex items-center justify-between">

          <span className="text-4xl">
            {topic.icon}
          </span>

          <ArrowRight
            size={22}
            className="transition-transform duration-300 group-hover:translate-x-1"
          />

        </div>

        <h3 className="mt-5 font-display text-xl font-bold text-white">
          {topic.title}
        </h3>

      </div>

      {/* Card Body */}

      <div className="space-y-5 p-5">

        <div className="flex justify-between text-sm">

          <span className="micro-label">
            Problems
          </span>

          <span className="font-mono font-semibold text-white">
            {topic.problems}
          </span>

        </div>

        <div className="flex justify-between text-sm">

          <span className="micro-label">
            Solved
          </span>

          <span className="font-mono font-semibold text-emerald-400">
            {topic.solved}
          </span>

        </div>

        {/* Progress */}

        <div>

          <div className="mb-2 flex justify-between text-xs">

            <span className="micro-label">
              Progress
            </span>

            <span className="font-mono font-medium text-white">
              {percentage}%
            </span>

          </div>

          <div className="h-2 overflow-hidden rounded-full bg-slate-800">

            <motion.div
              initial={{ width: 0 }}
              animate={{
                width: `${percentage}%`,
              }}
              transition={{
                duration: 0.8,
              }}
              className={`h-full rounded-full bg-linear-to-r ${topic.color}`}
            />

          </div>

        </div>

        <button
  onClick={() =>
    navigate(`/dsa/topic/${encodeURIComponent(topic.title)}`)
  }
  className={`w-full rounded-xl bg-linear-to-r ${topic.color} py-3 font-semibold text-white transition hover:opacity-90`}
>
  Practice →
</button>

      </div>
    </motion.div>
  );
};

export default TopicCard;