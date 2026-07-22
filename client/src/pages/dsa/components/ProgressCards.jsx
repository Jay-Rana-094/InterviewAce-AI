import { motion } from "framer-motion";
import {
  CheckCircle2,
  Trophy,
  Flame,
  Target,
} from "lucide-react";

const stats = [
  {
    title: "Problems Solved",
    value: "126",
    icon: CheckCircle2,
    color: "from-green-500 to-emerald-500",
  },
  {
    title: "Current Streak",
    value: "12 Days",
    icon: Flame,
    color: "from-orange-500 to-red-500",
  },
  {
    title: "Contest Rating",
    value: "1684",
    icon: Trophy,
    color: "from-yellow-500 to-amber-500",
  },
  {
    title: "Completion",
    value: "68%",
    icon: Target,
    color: "from-violet-500 to-purple-500",
  },
];

const ProgressCards = () => {
  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
      {stats.map((item, index) => {
        const Icon = item.icon;

        return (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08 }}
            whileHover={{ y: -5 }}
            className="rounded-3xl border border-slate-800 bg-slate-900 p-6"
          >
            <div
              className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br ${item.color}`}
            >
              <Icon className="text-white" size={28} />
            </div>

            <p className="mt-5 text-slate-400">
              {item.title}
            </p>

            <h2 className="mt-2 text-4xl font-bold text-white">
              {item.value}
            </h2>
          </motion.div>
        );
      })}
    </div>
  );
};

export default ProgressCards;