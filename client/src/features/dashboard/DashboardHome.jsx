import { motion } from "framer-motion";
// import WelcomeCard from "./components/Cards/WelcomeCard";
import StatsGrid from "./components/Cards/StatsGrid";
import RecentInterviews from "./components/Cards/RecentInterviews";

import PerformanceChart from "./components/Charts/PerformanceChart";
import SkillProgress from "./components/Charts/SkillProgress";
import ActivityTimeline from "./components/Charts/ActivityTimeline";
import Achievements from "./components/Charts/Achievements";

import ResumeSection from "@/features/resume/ResumeSection";
import ShareProgressCard from "./components/ShareProgressCard";
import RemindersBanner from "./components/RemindersBanner";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

const item = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: "easeOut" },
  },
};

const DashboardHome = () => {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-8"
    >

      <motion.div variants={item}>
        <RemindersBanner />
      </motion.div>

      <motion.div variants={item} className="flex justify-end">
        <ShareProgressCard />
      </motion.div>

      <motion.div variants={item}>
        <StatsGrid />
      </motion.div>

      {/* Resume Upload */}

      <motion.div variants={item}>
        <ResumeSection />
      </motion.div>

      <motion.div variants={item} className="grid gap-8 xl:grid-cols-3">

        <div className="xl:col-span-2">
          <PerformanceChart />
        </div>

        <SkillProgress />

      </motion.div>

      <motion.div variants={item} className="grid gap-8 lg:grid-cols-2">

        <Achievements />

        <ActivityTimeline />

      </motion.div>

      <motion.div variants={item}>
        <RecentInterviews />
      </motion.div>

    </motion.div>
  );
};

export default DashboardHome;
