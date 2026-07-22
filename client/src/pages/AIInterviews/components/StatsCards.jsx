// import { motion } from "framer-motion";
// import {
//   Trophy,
//   BrainCircuit,
//   Building2,
//   TrendingUp,
// } from "lucide-react";

// const stats = [
//   {
//     title: "Interviews Taken",
//     value: "27",
//     icon: BrainCircuit,
//     color: "from-blue-500 to-cyan-500",
//   },
//   {
//     title: "Average Score",
//     value: "86%",
//     icon: Trophy,
//     color: "from-emerald-500 to-green-500",
//   },
//   {
//     title: "Companies Practiced",
//     value: "18",
//     icon: Building2,
//     color: "from-violet-500 to-purple-500",
//   },
//   {
//     title: "Success Rate",
//     value: "91%",
//     icon: TrendingUp,
//     color: "from-orange-500 to-red-500",
//   },
// ];

// const StatsCards = () => {
//   return (
//     <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
//       {stats.map((item, index) => {
//         const Icon = item.icon;

//         return (
//           <motion.div
//             key={item.title}
//             initial={{ opacity: 0, y: 25 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{
//               delay: index * 0.08,
//             }}
//             whileHover={{
//               y: -6,
//               scale: 1.02,
//             }}
//             className="rounded-3xl border border-slate-800 bg-slate-900 p-6"
//           >
//             <div
//               className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${item.color}`}
//             >
//               <Icon size={28} className="text-white" />
//             </div>

//             <h3 className="mt-5 text-slate-400">
//               {item.title}
//             </h3>

//             <h2 className="mt-2 text-4xl font-bold text-white">
//               {item.value}
//             </h2>
//           </motion.div>
//         );
//       })}
//     </div>
//   );
// };

// export default StatsCards;