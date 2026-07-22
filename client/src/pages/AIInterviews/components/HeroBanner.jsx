// import { motion } from "framer-motion";
// import {
//   BrainCircuit,
//   Sparkles,
//   ArrowRight,
// } from "lucide-react";

// const HeroBanner = () => {
//   return (
//     <motion.section
//       initial={{
//         opacity: 0,
//         y: 30,
//       }}
//       animate={{
//         opacity: 1,
//         y: 0,
//       }}
//       transition={{
//         duration: 0.5,
//       }}
//       className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 p-10"
//     >
//       <div className="absolute -right-10 -top-10 h-56 w-56 rounded-full bg-blue-600/20 blur-3xl" />

//       <div className="absolute bottom-0 left-0 h-40 w-40 rounded-full bg-cyan-500/10 blur-3xl" />

//       <div className="relative flex flex-col justify-between gap-10 lg:flex-row lg:items-center">
//         <div className="max-w-2xl">

//           <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-4 py-2 text-sm text-blue-300">
//             <Sparkles size={16} />
//             AI Powered Mock Interviews
//           </div>

//           <h1 className="text-5xl font-black leading-tight text-white">
//             Crack your
//             <span className="block bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
//               Dream Company
//             </span>
//             Interview.
//           </h1>

//           <p className="mt-6 max-w-xl text-lg leading-8 text-slate-400">
//             Practice company-specific AI interviews,
//             receive instant feedback,
//             improve communication,
//             and boost your placement chances.
//           </p>

//           <div className="mt-8 flex flex-wrap gap-4">
//             <button className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold transition hover:bg-blue-700">
//               Start Interview
//               <ArrowRight size={18} />
//             </button>

//             <button className="rounded-xl border border-slate-700 px-6 py-3 font-semibold text-slate-300 transition hover:border-blue-500 hover:text-white">
//               Explore Companies
//             </button>
//           </div>
//         </div>

//         <motion.div
//           animate={{
//             y: [0, -10, 0],
//           }}
//           transition={{
//             repeat: Infinity,
//             duration: 4,
//           }}
//           className="flex justify-center"
//         >
//           <div className="flex h-64 w-64 items-center justify-center rounded-full border border-blue-500/20 bg-blue-500/10">
//             <BrainCircuit
//               size={120}
//               className="text-blue-400"
//             />
//           </div>
//         </motion.div>
//       </div>
//     </motion.section>
//   );
// };

// export default HeroBanner;