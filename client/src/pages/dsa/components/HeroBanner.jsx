import { motion } from "framer-motion";
import {
  Code2,
  Sparkles,
  ArrowRight,
} from "lucide-react";

const HeroBanner = () => {
  return (
    <motion.section
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: .5 }}
      className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-violet-950 p-10"
    >
      <div className="absolute right-0 top-0 h-64 w-64 rounded-full bg-violet-600/20 blur-3xl"/>

      <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-center">

        <div className="max-w-2xl">

          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-4 py-2 text-violet-300">

            <Sparkles size={16}/>

            Master Data Structures & Algorithms

          </div>

          <h1 className="font-display text-5xl font-black leading-tight text-white">

            Become Placement Ready

            <span className="block bg-gradient-to-r from-violet-400 to-pink-400 bg-clip-text text-transparent">

              One Problem At A Time

            </span>

          </h1>

          <p className="mt-6 text-lg leading-8 text-slate-400">

            Practice curated DSA problems from top companies,
            track your progress and prepare smarter with AI assistance.

          </p>

          {/* <button className="mt-8 flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 font-semibold hover:bg-violet-700">

            Start Practicing

            <ArrowRight size={18}/>

          </button> */}

        </div>

        <motion.div

          animate={{
            y:[0,-10,0]
          }}

          transition={{
            repeat:Infinity,
            duration:4
          }}

          className="flex justify-center"

        >

          <div className="flex h-64 w-64 items-center justify-center rounded-full border border-violet-500/20 bg-violet-500/10">

            <Code2
              size={120}
              className="text-violet-400"
            />

          </div>

        </motion.div>

      </div>

    </motion.section>
  );
};

export default HeroBanner;