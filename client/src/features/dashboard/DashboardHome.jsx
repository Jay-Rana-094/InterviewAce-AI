// import WelcomeCard from "./components/Cards/WelcomeCard";
import StatsGrid from "./components/Cards/StatsGrid";
import RecentInterviews from "./components/Cards/RecentInterviews";

import PerformanceChart from "./components/Charts/PerformanceChart";
import SkillProgress from "./components/Charts/SkillProgress";
import ActivityTimeline from "./components/Charts/ActivityTimeline";
import Achievements from "./components/Charts/Achievements";

import ResumeSection from "@/features/resume/ResumeSection";

const DashboardHome = () => {
  return (
    <div className="space-y-8">


      <StatsGrid />

      {/* Resume Upload */}

      <ResumeSection />

      <div className="grid gap-8 xl:grid-cols-3">

        <div className="xl:col-span-2">
          <PerformanceChart />
        </div>

        <SkillProgress />

      </div>

      <div className="grid gap-8 lg:grid-cols-2">

        <Achievements />

        <ActivityTimeline />

      </div>

      <RecentInterviews />

    </div>
  );
};

export default DashboardHome;