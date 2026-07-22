import { motion } from "framer-motion";
import {
  PlayCircle,
  Clock3,
  ArrowRight,
} from "lucide-react";

const ContinuePractice = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl border border-slate-800 bg-slate-900 p-8"
    >
      <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">

        <div>

          <div className="mb-3 flex items-center gap-2 text-violet-400">
            <PlayCircle size={20} />
            Keep Practicing
          </div>

          <h2 className="text-3xl font-bold text-white">
            Dynamic Programming
          </h2>

          <p className="mt-2 text-slate-400">
            Last solved: Longest Increasing Subsequence
          </p>

          <div className="mt-5 flex items-center gap-2 text-slate-300">
            <Clock3 size={18} />
            18 / 30 Questions Completed
          </div>

          <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-800">
            <div className="h-full w-[60%] rounded-full bg-linear-to-r from-violet-500 to-pink-500"></div>
          </div>

        </div>

        {/* <button className="flex items-center gap-2 rounded-2xl bg-violet-600 px-8 py-4 font-semibold transition hover:bg-violet-700">
          Resume Practice
          <ArrowRight size={18} />
        </button> */}

      </div>
    </motion.div>
  );
};

export default ContinuePractice;