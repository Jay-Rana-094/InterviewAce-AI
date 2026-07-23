// import {
//   BrainCircuit,
//   Mic,
//   BarChart3,
//   Building2,
//   Code2,
//   Trophy,
// } from "lucide-react";

// import FeatureCard from "./FeatureCard";

// const features = [
//   {
//     icon: <BrainCircuit size={40} className="text-blue-400" />,
//     title: "AI Mock Interviews",
//     description:
//       "Practice realistic technical and HR interviews powered by Gemini AI with instant feedback.",
//   },
//   {
//     icon: <Code2 size={40} className="text-purple-400" />,
//     title: "Company-wise DSA",
//     description:
//       "Solve interview questions grouped by companies such as Google, Amazon, Microsoft, and more.",
//   },
//   {
//     icon: <Mic size={40} className="text-cyan-400" />,
//     title: "Speech Analysis",
//     description:
//       "Receive insights on confidence, communication, pace, and filler words during interviews.",
//   },
//   {
//     icon: <BarChart3 size={40} className="text-green-400" />,
//     title: "Performance Analytics",
//     description:
//       "Track interview scores, progress, strengths, and improvement areas over time.",
//   },
//   {
//     icon: <Building2 size={40} className="text-orange-400" />,
//     title: "Interview Preparation",
//     description:
//       "Practice coding, system design, aptitude, and behavioral questions from top companies.",
//   },
//   {
//     icon: <Trophy size={40} className="text-yellow-400" />,
//     title: "Progress Tracking",
//     description:
//       "Maintain streaks, earn achievements, and visualize your interview readiness.",
//   },
// ];

// const Features = () => {
//   return (
//     <section className="py-32">
//       <div className="mx-auto max-w-7xl px-6">

//         <div className="mx-auto mb-20 max-w-3xl text-center">
//           <p className="mb-4 text-blue-400 font-semibold uppercase tracking-widest">
//             Features
//           </p>

//           <h2 className="text-5xl font-bold text-white">
//             Everything You Need to Crack Your Dream Interview
//           </h2>

//           <p className="mt-6 text-lg text-slate-400">
//             One platform for coding practice, AI mock interviews,
//             company-wise preparation, and detailed performance analytics.
//           </p>
//         </div>

//         <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
//           {features.map((feature) => (
//             <FeatureCard
//               key={feature.title}
//               {...feature}
//             />
//           ))}
//         </div>

//       </div>
//     </section>
//   );
// };

// export default Features;