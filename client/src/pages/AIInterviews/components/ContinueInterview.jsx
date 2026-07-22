// import { motion } from "framer-motion";
// import {
//   PlayCircle,
//   Clock3,
//   ArrowRight,
// } from "lucide-react";

// const ContinueInterview = () => {
//   return (
//     <motion.div
//       initial={{
//         opacity: 0,
//         y: 25,
//       }}
//       animate={{
//         opacity: 1,
//         y: 0,
//       }}
//       className="rounded-3xl border border-slate-800 bg-slate-900 p-8"
//     >
//       <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
//         <div>
//           <div className="mb-3 flex items-center gap-2 text-blue-400">
//             <PlayCircle size={20} />

//             <span className="font-semibold">
//               Continue Previous Interview
//             </span>
//           </div>

//           <h2 className="text-3xl font-bold text-white">
//             Google • Frontend Developer
//           </h2>

//           <p className="mt-2 text-slate-400">
//             Resume your last interview where you left off.
//           </p>

//           <div className="mt-6 flex items-center gap-3 text-slate-300">
//             <Clock3 size={18} />

//             Question 7 of 10
//           </div>

//           <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-800">
//             <div className="h-full w-[70%] rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"></div>
//           </div>
//         </div>

//         <button className="flex items-center gap-2 rounded-2xl bg-blue-600 px-8 py-4 font-semibold transition hover:bg-blue-700">
//           Resume Interview

//           <ArrowRight size={18} />
//         </button>
//       </div>
//     </motion.div>
//   );
// };

// export default ContinueInterview;