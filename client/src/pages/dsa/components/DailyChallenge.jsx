import { Flame, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const DailyChallenge = () => {
  const navigate = useNavigate();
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

          <h2 className="text-3xl font-bold text-white">

            Longest Substring Without Repeating Characters

          </h2>

          <p className="mt-3 text-slate-400">

            Difficulty : Medium

          </p>

        </div>

        <button
  onClick={() => navigate("/workspace/4")}
  className="rounded-xl bg-orange-500 px-8 py-4 font-semibold text-white transition hover:scale-105"
>
  Solve Now →
</button>

      </div>

    </motion.div>
  );
};

export default DailyChallenge;