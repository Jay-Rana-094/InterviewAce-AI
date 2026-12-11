import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import DashboardHome from "@/features/dashboard/DashboardHome";
import InterviewSetup from "@/features/interview/pages/InterviewSetup";
import InterviewSession from "@/features/interview/pages/InterviewSession";
import ProtectedRoute from "@/routes/ProtectedRoute";
import AppLayout from "@/pages/AppLayout";
import { useAuth } from "@/context/AuthContext";
import DSAPractice from "@/pages/dsa/DSAPractice";
import CodingWorkspace from "@/features/dsa/workspace/CodingWorkspace";
import TopicPage from "@/pages/dsa/TopicPage";
import CompaniesPage from "@/features/companies/pages/CompaniesPage";
import CompanyProblems from "@/features/companies/pages/CompanyProblems";
import AnalyticsPage from "@/features/analytics/pages/AnalyticsPage";
import HRQuestionsPage from "@/features/hr/pages/HRQuestionsPage";
import ResumeInterviewPage from "@/features/resume-interview/pages/ResumeInterviewPage";
import StudyPlanPage from "@/features/study-plan/pages/StudyPlanPage";
import ReportsPage from "@/features/reports/pages/ReportsPage";
import ProfilePage from "@/features/profile/pages/ProfilePage";
import SettingsPage from "@/pages/Settings/SettingsPage";

function AnimatedPage({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{
        opacity: 0,
        y: -20,
        transition: { duration: 0.2, ease: "easeInOut" },
      }}
      transition={{
        duration: 0.35,
        ease: "easeInOut",
      }}
      className="min-h-screen"
    >
      {children}
    </motion.div>
  );
}

// Thin glowing progress bar that sweeps across the top on every
// navigation. Remounts (and replays) whenever the route changes.
function NavigationProgress() {
  const location = useLocation();

  return (
    <motion.div
      key={location.pathname}
      className="fixed left-0 top-0 z-[60] h-[3px] bg-gradient-to-r from-blue-500 via-violet-500 to-cyan-400 shadow-[0_0_12px_rgba(59,130,246,0.8)]"
      initial={{ width: "0%", opacity: 1 }}
      animate={{ width: "100%", opacity: [1, 1, 0] }}
      transition={{ duration: 0.8, ease: "easeInOut", times: [0, 0.8, 1] }}
    />
  );
}

// Glass curtain that sweeps left-to-right over the incoming page
// on every navigation. Pointer-events-none so it can never block
// clicks; it ends off-screen right and stays out of the way.
function PageWipe() {
  const location = useLocation();

  return (
    <motion.div
      key={location.pathname}
      className="pointer-events-none fixed inset-0 z-[55] border-r-2 border-blue-400/70 bg-gradient-to-r from-blue-600/25 via-slate-950/85 to-violet-600/25 backdrop-blur-xl"
      initial={{ x: "-100%" }}
      animate={{ x: "100%" }}
      transition={{ duration: 0.65, ease: "easeInOut" }}
    />
  );
}

function App() {
  const { user } = useAuth();
  const location = useLocation();

  return (
    <>
      <NavigationProgress />
      <PageWipe />
      <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Landing */}

        <Route
          path="/"
          element={<Navigate to="/dashboard" replace />}
        />
        {/* Login */}

        <Route
          path="/login"
          element={
            user ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <AnimatedPage>
                <Login />
              </AnimatedPage>
            )
          }
        />

        {/* Register */}

        <Route
          path="/register"
          element={
            user ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <AnimatedPage>
                <Register />
              </AnimatedPage>
            )
          }
        />

        {/* Protected Layout */}

        <Route
          element={
            <ProtectedRoute>
              <AnimatedPage>
                <AppLayout />
              </AnimatedPage>
            </ProtectedRoute>
          }
        >
          <Route
            path="/dashboard"
            element={<DashboardHome />}
          />

          <Route
            path="/interviews"
            element={<InterviewSetup />}
          />

          {/* <Route
            path="/interview/setup"
            element={<InterviewSetup />}
          /> */}

          <Route
            path="/interview/:id"
            element={<InterviewSession />}
          />
          <Route
            path="/workspace/:id"
            element={<CodingWorkspace />}
          />

          <Route
            path="/dsa/topic/:topic"
            element={<TopicPage />}
          />
          {/* Future Pages */}

          <Route
            path="/dsa"
            element={<DSAPractice />}
          />


          <Route
            path="/companies"
            element={<CompaniesPage />}
          />

          <Route
            path="/companies/:company"
            element={<CompanyProblems />}
          />

          <Route
            path="/hr-questions"
            element={<HRQuestionsPage />}
          />

          <Route
            path="/resume-interview"
            element={<ResumeInterviewPage />}
          />

          <Route
            path="/study-plan"
            element={<StudyPlanPage />}
          />

          <Route
            path="/analytics"
            element={<AnalyticsPage />}
          />

          <Route
            path="/reports"
            element={<ReportsPage />}
          />

          <Route
            path="/profile"
            element={<ProfilePage />}
          />

          <Route
            path="/settings"
            element={<SettingsPage />}
          />
        </Route>

        {/* 404 */}

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </AnimatePresence>
    </>
  );
}

export default App;