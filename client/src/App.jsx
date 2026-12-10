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
      exit={{ opacity: 0, y: -20 }}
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

function App() {
  const { user } = useAuth();
  const location = useLocation();

  return (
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
  );
}

export default App;