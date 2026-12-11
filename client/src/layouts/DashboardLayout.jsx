import { useState, useEffect } from "react";
import Sidebar from "@/features/dashboard/components/Sidebar/Sidebar";
import DashboardNavbar from "@/features/dashboard/components/Navbar/DashboardNavbar";
import AICoach from "@/features/dashboard/components/Coach/AICoach";
import CoachChatWidget from "@/features/dashboard/components/Coach/CoachChatWidget";

const DashboardLayout = ({ children }) => {
  // Dock expanded/collapsed, remembered between visits.
  const [dockExpanded, setDockExpanded] = useState(() => {
    try {
      return localStorage.getItem("interviewace-dock-expanded") === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        "interviewace-dock-expanded",
        String(dockExpanded)
      );
    } catch {
      // Private mode etc. — expanding still works for the session.
    }
  }, [dockExpanded]);

  return (
    <div className="relative flex min-h-screen bg-slate-950 text-white">
      {/* Subtle aurora glow for the floating dock and pill to float over */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="animate-aurora-slow absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-blue-600/10 blur-3xl" />
        <div className="animate-aurora-slower absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-violet-600/10 blur-3xl" />
        <div
          className="bg-grid-faint absolute inset-0 opacity-60"
          style={{
            maskImage:
              "radial-gradient(ellipse at center, black 30%, transparent 75%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at center, black 30%, transparent 75%)",
          }}
        />
      </div>

      <Sidebar
        expanded={dockExpanded}
        onToggle={() => setDockExpanded((value) => !value)}
      />

      <div
        className={`relative z-10 flex flex-1 flex-col transition-all duration-300 ${
          dockExpanded ? "pl-72" : "pl-20 sm:pl-24"
        }`}
      >
        <DashboardNavbar />

        <main className="flex flex-1 overflow-hidden pt-20">
          <section className="flex-1 overflow-y-auto p-8">
            {children}
          </section>

          <aside className="hidden w-96 border-l border-slate-800 xl:block">
            <AICoach />
          </aside>
        </main>
      </div>

      <CoachChatWidget />
    </div>
  );
};

export default DashboardLayout;
