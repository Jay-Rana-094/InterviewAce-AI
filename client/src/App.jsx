import { Suspense, lazy, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
/*
 * Route-level code splitting (Ponytail audit #9): login/register
 * stay eager so first paint is light; every app page (Monaco,
 * Recharts, jsPDF and friends ride along with them) loads on
 * first navigation instead of in the initial bundle.
 */
const DashboardHome = lazy(() => import("@/features/dashboard/DashboardHome"));
const InterviewSetup = lazy(() => import("@/features/interview/pages/InterviewSetup"));
const InterviewSession = lazy(() => import("@/features/interview/pages/InterviewSession"));
import ProtectedRoute from "@/routes/ProtectedRoute";
import AppLayout from "@/pages/AppLayout";
import { useAuth } from "@/context/AuthContext";
const DSAPractice = lazy(() => import("@/pages/dsa/DSAPractice"));
const CodingWorkspace = lazy(() => import("@/features/dsa/workspace/CodingWorkspace"));
const TopicPage = lazy(() => import("@/pages/dsa/TopicPage"));
const CompaniesPage = lazy(() => import("@/features/companies/pages/CompaniesPage"));
const CompanyProblems = lazy(() => import("@/features/companies/pages/CompanyProblems"));
const CompanyPacksPage = lazy(() => import("@/features/companies/pages/CompanyPacksPage"));
const PublicProfilePage = lazy(() => import("@/features/profile/pages/PublicProfilePage"));
const AnalyticsPage = lazy(() => import("@/features/analytics/pages/AnalyticsPage"));
const HRQuestionsPage = lazy(() => import("@/features/hr/pages/HRQuestionsPage"));
const ResumeInterviewPage = lazy(() => import("@/features/resume-interview/pages/ResumeInterviewPage"));
const StudyPlanPage = lazy(() => import("@/features/study-plan/pages/StudyPlanPage"));
const ReportsPage = lazy(() => import("@/features/reports/pages/ReportsPage"));
const ProfilePage = lazy(() => import("@/features/profile/pages/ProfilePage"));
const SettingsPage = lazy(() => import("@/pages/Settings/SettingsPage"));
const NotFound = lazy(() => import("@/pages/NotFound/NotFound"));
const CommandPalette = lazy(() => import("@/components/CommandPalette"));
import { InterviewSessionProvider } from "@/features/interview/context/InterviewSessionProvider";
const FloatingInterviewTimer = lazy(() => import("@/features/interview/components/FloatingInterviewTimer"));

// Sidebar order — navigating to a later page slides in from the right,
// navigating back to an earlier page slides in from the left.
const ROUTE_ORDER = {
  "/dashboard": 0,
  "/dsa": 1,
  "/companies": 2,
  "/company-packs": 2.2,
  "/analytics": 3,
  "/reports": 4,
  "/interviews": 5,
  "/hr-questions": 6,
  "/resume-interview": 7,
  "/study-plan": 8,
  "/profile": 9,
  "/settings": 10,
};

function routeIndex(pathname) {
  if (pathname in ROUTE_ORDER) return ROUTE_ORDER[pathname];
  if (pathname.startsWith("/companies/")) return 2.5;
  if (pathname.startsWith("/dsa/topic/")) return 1.5;
  if (pathname.startsWith("/interview/")) return 5.5;
  if (pathname.startsWith("/workspace/")) return 1.5;
  return null;
}

function AnimatedPage({ children, direction = 0 }) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        x: direction === 0 ? 0 : direction * 60,
        y: direction === 0 ? 20 : 0,
      }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.2, ease: "easeInOut" } }}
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

function App() {
  const { user } = useAuth();
  const location = useLocation();

  // Direction of the current navigation, derived during render from
  // the previous route: +1 forward (later in the sidebar), -1 back,
  // 0 when the order is unknown (plain fade).
  const [navState, setNavState] = useState({
    pathname: location.pathname,
    direction: 0,
  });
  if (navState.pathname !== location.pathname) {
    const prevIdx = routeIndex(navState.pathname);
    const nextIdx = routeIndex(location.pathname);
    const direction =
      prevIdx !== null && nextIdx !== null && prevIdx !== nextIdx
        ? nextIdx > prevIdx
          ? 1
          : -1
        : 0;
    setNavState({ pathname: location.pathname, direction });
  }

  return (
    <InterviewSessionProvider>
      <NavigationProgress />
      {user && <FloatingInterviewTimer />}
      {user && <CommandPalette />}
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-400">
            Loading…
          </div>
        }
      >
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

        {/* Public shareable profile — no auth required */}

        <Route
          path="/u/:username"
          element={
            <AnimatedPage>
              <PublicProfilePage />
            </AnimatedPage>
          }
        />

        {/* Protected Layout */}

        <Route
          element={
            <ProtectedRoute>
              <AnimatedPage direction={navState.direction}>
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
            path="/company-packs"
            element={<CompanyPacksPage />}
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
          element={
            <AnimatedPage>
              <NotFound />
            </AnimatedPage>
          }
        />
      </Routes>
    </AnimatePresence>
      </Suspense>
    </InterviewSessionProvider>
  );
}

export default App;