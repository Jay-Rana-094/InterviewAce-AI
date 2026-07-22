// import { motion } from "framer-motion";
// import { CheckCircle2 } from "lucide-react";
// import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
// import "react-circular-progressbar/dist/styles.css";

// const ATSScoreCard = ({ score }) => {
//   const getColor = () => {
//     if (score >= 85) return "#22c55e";
//     if (score >= 70) return "#3b82f6";
//     if (score >= 50) return "#f59e0b";
//     return "#ef4444";
//   };

//   const getStatus = () => {
//     if (score >= 85) return "Excellent";
//     if (score >= 70) return "Good";
//     if (score >= 50) return "Average";
//     return "Needs Improvement";
//   };

//   return (
//     <motion.div
//       initial={{ opacity: 0, y: 35 }}
//       animate={{ opacity: 1, y: 0 }}
//       transition={{ duration: 0.45 }}
//       className="rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-xl"
//     >
//       <div className="flex flex-col items-center">

//         <h2 className="mb-8 text-2xl font-bold text-white">
//           ATS Resume Score
//         </h2>

//         <div className="h-52 w-52">

//           <CircularProgressbar
//             value={score}
//             text={`${score}%`}
//             styles={buildStyles({
//               pathColor: getColor(),
//               textColor: "#fff",
//               trailColor: "#1e293b",
//               textSize: "18px",
//             })}
//           />

//         </div>

//         <div
//           className="mt-8 flex items-center gap-2 rounded-full px-5 py-2 font-semibold"
//           style={{
//             backgroundColor: `${getColor()}20`,
//             color: getColor(),
//           }}
//         >
//           <CheckCircle2 size={18} />

//           {getStatus()}
//         </div>

//         <p className="mt-6 text-center text-slate-400">
//           Your resume has been analyzed using an AI-powered
//           ATS engine.
//         </p>

//       </div>
//     </motion.div>
//   );
// };

// export default ATSScoreCard;