import { LogOut } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";

// Page title from the real route, instead of a hardcoded label.
const getPageTitle = (pathname) => {
  if (pathname === "/dashboard") return "Dashboard";
  if (pathname === "/interviews") return "AI Interviews";
  if (pathname === "/interview/setup") return "Interview Setup";
  if (pathname.startsWith("/interview/")) return "Interview Session";
  if (pathname.startsWith("/workspace/")) return "Coding Workspace";
  if (pathname.startsWith("/dsa/topic/"))
    return decodeURIComponent(pathname.split("/").pop());
  if (pathname === "/dsa") return "DSA Practice";
  if (pathname.startsWith("/companies/"))
    return decodeURIComponent(pathname.split("/").pop());
  if (pathname === "/companies") return "Companies";
  if (pathname === "/hr-questions") return "HR Questions";
  if (pathname === "/resume-interview") return "Resume Interview";
  if (pathname === "/study-plan") return "Study Roadmap";
  if (pathname === "/analytics") return "Analytics";
  if (pathname === "/reports") return "Reports";
  if (pathname === "/profile") return "Profile";
  if (pathname === "/settings") return "Settings";
  return "InterviewAce AI";
};

const DashboardNavbar = ({ hidden }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logoutUser } = useAuth();

  const handleLogout = () => {
    logoutUser();
    navigate("/", { replace: true });
  };

  return (
    <motion.header
      initial={false}
      animate={{
        opacity: hidden ? 0 : 1,
        y: hidden ? -16 : 0,
        x: "-50%",
      }}
      transition={{ duration: 0.4, ease: "easeInOut" }}
      className="pointer-events-none fixed left-1/2 top-4 z-40 flex"
    >
      <div
        className={`flex h-14 max-w-[calc(100vw-2rem)] items-center gap-4 rounded-full border border-white/10 bg-slate-900/70 px-5 shadow-2xl shadow-black/50 backdrop-blur-xl ${
          hidden ? "pointer-events-none" : "pointer-events-auto"
        }`}
      >
        <h1 className="truncate font-display text-base font-bold text-white">
          {getPageTitle(location.pathname)}
        </h1>

        <div className="h-6 w-px shrink-0 bg-white/10" />

        <button
          onClick={() => navigate("/profile")}
          title="Profile"
          className="group relative shrink-0 cursor-pointer"
        >
          <div className="h-9 w-9 overflow-hidden rounded-full border border-slate-700 transition group-hover:border-blue-500">
            <img
              src={
                user?.avatar ||
                `https://ui-avatars.com/api/?background=2563eb&color=fff&name=${encodeURIComponent(
                  user?.name || "User"
                )}`
              }
              alt={user?.name}
              className="h-full w-full object-cover"
            />
          </div>

          <span className="pointer-events-none absolute right-0 top-full mt-3 whitespace-nowrap rounded-lg border border-white/10 bg-slate-900 px-3 py-1.5 text-xs font-medium text-white opacity-0 shadow-xl transition-opacity duration-200 group-hover:opacity-100">
            {user?.name}
            {user?.email ? ` • ${user.email}` : ""}
          </span>
        </button>

        <button
          onClick={handleLogout}
          title="Logout"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-red-600/20 hover:text-red-400"
        >
          <LogOut size={18} />
        </button>
      </div>
    </motion.header>
  );
};

export default DashboardNavbar;
