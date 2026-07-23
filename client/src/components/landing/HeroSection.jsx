// import { motion } from "framer-motion";
// import { useNavigate } from "react-router-dom";

// import Button from "@/components/common/Button";
// import DashboardPreview from "./DashboardPreview";
// import HeroBackground from "./HeroBackground";
// import HeroBadge from "./HeroBadge";
// import HeroStats from "./HeroStats";
// import { fadeUp } from "@/utils/animations";

// const HeroSection = () => {
//   const navigate = useNavigate();

//   return (
//     <section className="relative overflow-hidden">
//       <HeroBackground />

//       <div className="mx-auto grid min-h-screen max-w-7xl items-center gap-20 px-6 py-20 lg:grid-cols-2">

//         {/* LEFT */}

//         <motion.div
//           variants={fadeUp}
//           initial="hidden"
//           animate="visible"
//         >
//           <HeroBadge />

//           <h1 className="mt-8 text-6xl font-extrabold leading-tight">
//             Crack Your

//             <span className="bg-linear-to-r from-blue-400 via-cyan-300 to-purple-400 bg-clip-text text-transparent">
//               {" "}Dream Tech Interview
//             </span>

//             <br />

//             with AI
//           </h1>

//           <p className="mt-8 max-w-xl text-xl leading-9 text-slate-400">
//             Practice company-specific coding and HR interviews,
//             receive real-time AI feedback,
//             improve communication,
//             confidence and technical skills —
//             all in one platform.
//           </p>

//           <div className="mt-10 flex gap-5">

//             <Button onClick={() => navigate("/register")}>
//               Start Free
//             </Button>

//             <Button
//               variant="outline"
//               onClick={() => navigate("/dashboard")}
//             >
//               Explore Dashboard
//             </Button>

//           </div>

//           <HeroStats />

//         </motion.div>

//         {/* RIGHT */}

//         <motion.div
//           variants={fadeUp}
//           initial="hidden"
//           animate="visible"
//           transition={{
//             delay: 0.3,
//           }}
//         >
//           <DashboardPreview />
//         </motion.div>

//       </div>
//     </section>
//   );
// };

// export default HeroSection;