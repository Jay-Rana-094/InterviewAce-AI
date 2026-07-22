// import { useState } from "react";
// import { motion } from "framer-motion";
// import {
//   Sparkles,
//   Building2,
//   Briefcase,
//   BrainCircuit,
// } from "lucide-react";

// const InterviewSetup = () => {
//   const [form, setForm] = useState({
//     company: "Google",
//     role: "Frontend Developer",
//     experience: "0-2 Years",
//     difficulty: "Medium",
//     type: "Technical",
//     questionCount: 10,
//   });

//   const handleChange = (e) => {
//     setForm({
//       ...form,
//       [e.target.name]: e.target.value,
//     });
//   };

//   const selectStyle =
//     "w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-500";

//   return (
//     <motion.section
//       initial={{ opacity: 0, y: 25 }}
//       animate={{ opacity: 1, y: 0 }}
//       className="rounded-3xl border border-slate-800 bg-slate-900 p-8"
//     >
//       <div className="mb-8 flex items-center gap-3">
//         <BrainCircuit className="text-blue-400" />

//         <div>
//           <h2 className="text-3xl font-bold text-white">
//             Create AI Interview
//           </h2>

//           <p className="text-slate-400">
//             Customize your interview before starting.
//           </p>
//         </div>
//       </div>

//       <div className="grid gap-6 lg:grid-cols-2">
//         {/* Company */}

//         <div>
//           <label className="mb-2 flex items-center gap-2 text-slate-300">
//             <Building2 size={18} />
//             Company
//           </label>

//           <select
//             name="company"
//             value={form.company}
//             onChange={handleChange}
//             className={selectStyle}
//           >
//             <option>Google</option>
//             <option>Amazon</option>
//             <option>Microsoft</option>
//             <option>Meta</option>
//             <option>Adobe</option>
//             <option>Oracle</option>
//           </select>
//         </div>

//         {/* Role */}

//         <div>
//           <label className="mb-2 flex items-center gap-2 text-slate-300">
//             <Briefcase size={18} />
//             Role
//           </label>

//           <input
//             name="role"
//             value={form.role}
//             onChange={handleChange}
//             className={selectStyle}
//             placeholder="Frontend Developer"
//           />
//         </div>

//         {/* Experience */}

//         <div>
//           <label className="mb-2 block text-slate-300">
//             Experience
//           </label>

//           <select
//             name="experience"
//             value={form.experience}
//             onChange={handleChange}
//             className={selectStyle}
//           >
//             <option>0-2 Years</option>
//             <option>2-5 Years</option>
//             <option>5+ Years</option>
//           </select>
//         </div>

//         {/* Difficulty */}

//         <div>
//           <label className="mb-2 block text-slate-300">
//             Difficulty
//           </label>

//           <select
//             name="difficulty"
//             value={form.difficulty}
//             onChange={handleChange}
//             className={selectStyle}
//           >
//             <option>Easy</option>
//             <option>Medium</option>
//             <option>Hard</option>
//           </select>
//         </div>

//         {/* Interview Type */}

//         <div>
//           <label className="mb-2 block text-slate-300">
//             Interview Type
//           </label>

//           <select
//             name="type"
//             value={form.type}
//             onChange={handleChange}
//             className={selectStyle}
//           >
//             <option>Technical</option>
//             <option>HR</option>
//             <option>Mixed</option>
//           </select>
//         </div>

//         {/* Questions */}

//         <div>
//           <label className="mb-2 block text-slate-300">
//             Questions
//           </label>

//           <select
//             name="questionCount"
//             value={form.questionCount}
//             onChange={handleChange}
//             className={selectStyle}
//           >
//             <option>5</option>
//             <option>10</option>
//             <option>15</option>
//             <option>20</option>
//           </select>
//         </div>
//       </div>

//       <button
//         className="mt-10 flex items-center gap-2 rounded-xl bg-blue-600 px-8 py-4 font-semibold transition hover:bg-blue-700"
//       >
//         <Sparkles size={20} />
//         Generate AI Interview
//       </button>
//     </motion.section>
//   );
// };

// export default InterviewSetup;