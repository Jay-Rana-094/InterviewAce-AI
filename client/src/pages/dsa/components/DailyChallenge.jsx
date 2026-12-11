import { Flame, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import problems from "../data/problems";

// Today's challenge rotates through the real problem bank by day of
// year, so it actually changes every day instead of showing the same
// problem forever.
const allProblems = Object.values(problems).flat();

const dayOfYear = () => {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  return Math.floor((now - start) / 86400000);
};

const DailyChallenge = () => {
  const navigate = useNavigate();

  const problem =
    allProblems.length > 0
      ? allProblems[dayOfYear() % allProblems.length]
      : null;

  if (!problem) {
    return null;
  }

  return (
    <motion.div
      initial={{opacity:0,y:20}}
      animate={{opacity:1,y:0}}
      className="rounded-3xl border border-orange-500/20 bg-linear-to-r from-orange-500/10 to-red-500/10 p-8"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

        <div>

          <div className="mb-3 flex items-center gap-2 text-orange-400">

            <Flame size={20}/>

            Daily Challenge

          </div>

          <h2 className="font-display text-3xl font-bold text-white">

            {problem.title}

          </h2>

          <p className="mt-3 text-slate-400">

            Difficulty : <span className="font-mono text-white">{problem.difficulty}</span>

          </p>

        </div>

        <button
  onClick={() => navigate(`/workspace/${problem.id}`)}
  className="rounded-xl bg-orange-500 px-8 py-4 font-semibold text-white transition hover:scale-105"
>
  Solve Now →
</button>

      </div>

    </motion.div>
  );
};

export default DailyChallenge;
