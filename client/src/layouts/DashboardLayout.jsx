import Sidebar from "@/features/dashboard/components/Sidebar/Sidebar";
import DashboardNavbar from "@/features/dashboard/components/Navbar/DashboardNavbar";
import AICoach from "@/features/dashboard/components/Coach/AICoach";
import CoachChatWidget from "@/features/dashboard/components/Coach/CoachChatWidget";

const DashboardLayout = ({ children }) => {
  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />

      <div className="flex flex-1 flex-col">
        <DashboardNavbar />

        <main className="flex flex-1 overflow-hidden">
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