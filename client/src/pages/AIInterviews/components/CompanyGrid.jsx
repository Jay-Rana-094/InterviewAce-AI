// import { motion } from "framer-motion";
// import {
//   ArrowRight,
//   CircleDot,
// } from "lucide-react";

// import { companies } from "../data/companies";

// const badgeColors = {
//   Easy: "bg-green-500/20 text-green-400 border-green-500/20",
//   Medium: "bg-yellow-500/20 text-yellow-400 border-yellow-500/20",
//   Hard: "bg-red-500/20 text-red-400 border-red-500/20",
// };

// const CompanyGrid = () => {
//   return (
//     <section className="space-y-6">
//       <div>
//         <h2 className="text-3xl font-bold text-white">
//           Practice by Company
//         </h2>

//         <p className="mt-2 text-slate-400">
//           Select your dream company and start practicing
//           AI-generated interview questions.
//         </p>
//       </div>

//       <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
//         {companies.map((company, index) => {
//           const Icon = company.icon;

//           return (
//             <motion.div
//               key={company.id}
//               initial={{
//                 opacity: 0,
//                 y: 20,
//               }}
//               animate={{
//                 opacity: 1,
//                 y: 0,
//               }}
//               transition={{
//                 delay: index * 0.04,
//               }}
//               whileHover={{
//                 y: -8,
//                 scale: 1.02,
//               }}
//               className="group rounded-3xl border border-slate-800 bg-slate-900 p-6 transition-all duration-300 hover:border-blue-500/40 hover:shadow-2xl hover:shadow-blue-500/10"
//             >
//               {/* Top */}

//               <div className="flex items-center justify-between">

//                 <div
//                   className="flex h-16 w-16 items-center justify-center rounded-2xl"
//                   style={{
//                     backgroundColor: `${company.color}20`,
//                   }}
//                 >
//                   <Icon
//                     size={34}
//                     color={company.color}
//                   />
//                 </div>

//                 <span
//                   className={`rounded-full border px-3 py-1 text-xs font-semibold ${badgeColors[company.difficulty]}`}
//                 >
//                   {company.difficulty}
//                 </span>

//               </div>

//               {/* Name */}

//               <h3 className="mt-6 text-2xl font-bold text-white">
//                 {company.name}
//               </h3>

//               <div className="mt-3 flex items-center gap-2 text-slate-400">
//                 <CircleDot size={16} />

//                 {company.questions} Interview Questions
//               </div>

//               {/* Button */}

//               <button
//                 className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-800 py-3 font-semibold text-white transition-all duration-300 group-hover:bg-blue-600"
//               >
//                 Start Interview

//                 <ArrowRight
//                   size={18}
//                   className="transition-transform duration-300 group-hover:translate-x-1"
//                 />
//               </button>
//             </motion.div>
//           );
//         })}
//       </div>
//     </section>
//   );
// };

// export default CompanyGrid;