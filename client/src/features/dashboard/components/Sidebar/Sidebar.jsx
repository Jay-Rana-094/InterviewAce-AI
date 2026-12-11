import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { getDashboardStats } from "@/services/analyticsService";
import logo from "@/assets/images/logo3.jpeg";
import {
  LayoutDashboard,
  BrainCircuit,
  MessagesSquare,
  Briefcase,
  Map,
  Code2,
  Building2,
  BarChart3,
  FileText,
  User,
  Settings,
} from "lucide-react";

import SidebarItem from "./SidebarItem";

const menu = [
  {
    title: "Dashboard",
    icon: LayoutDashboard,
    path: "/dashboard",
  },
  {
    title: "AI Interviews",
    icon: BrainCircuit,
    path: "/interviews",
  },
  {
    title: "HR Questions",
    icon: MessagesSquare,
    path: "/hr-questions",
  },
  {
    title: "Resume Interview",
    icon: Briefcase,
    path: "/resume-interview",
  },
  {
    title: "Study Roadmap",
    icon: Map,
    path: "/study-plan",
  },
  {
    title: "DSA Practice",
    icon: Code2,
    path: "/dsa",
  },
  {
    title: "Companies",
    icon: Building2,
    path: "/companies",
  },
  {
    title: "Analytics",
    icon: BarChart3,
    path: "/analytics",
  },
  {
    title: "Reports",
    icon: FileText,
    path: "/reports",
  },
  {
    title: "Profile",
    icon: User,
    path: "/profile",
  },
  {
    title: "Settings",
    icon: Settings,
    path: "/settings",
  },
];

// Small progress ring around the level number, fed by the real
// level from the dashboard stats.
const LevelRing = ({ level }) => {
  const radius = 17;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="group relative flex items-center justify-center">
      <div className="relative h-11 w-11">
        <svg
          width="44"
          height="44"
          viewBox="0 0 44 44"
          className="-rotate-90"
        >
          <circle
            cx="22"
            cy="22"
            r={radius}
            fill="none"
            stroke="#1e293b"
            strokeWidth="3"
          />
          <circle
            cx="22"
            cy="22"
            r={radius}
            fill="none"
            stroke="#2563eb"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={
              circumference * (1 - level.progress / 100)
            }
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white">
          {level.level}
        </span>
      </div>

      <span className="pointer-events-none absolute left-full ml-4 whitespace-nowrap rounded-lg border border-white/10 bg-slate-900 px-3 py-1.5 text-xs font-medium text-white opacity-0 shadow-xl transition-opacity duration-200 group-hover:opacity-100">
        Level {level.level} — {level.points} pts
        {level.pointsToNextLevel > 0
          ? ` • ${level.pointsToNextLevel} pts to Level ${level.level + 1}`
          : " • Max level"}
      </span>
    </div>
  );
};

const Sidebar = () => {
  const { user } = useAuth();
  const [level, setLevel] = useState(null);

  // Real level from the dashboard stats (points from solved
  // problems + completed interviews). Nothing renders until it
  // loads, so no placeholder level ever flashes.
  useEffect(() => {
    const userId = user?._id || user?.id;
    if (!userId) return;

    getDashboardStats(userId)
      .then((stats) => setLevel(stats.level || null))
      .catch(() => {});
  }, [user]);

  return (
    <aside className="fixed left-4 top-1/2 z-40 flex max-h-[calc(100vh-2rem)] -translate-y-1/2 flex-col items-center gap-1.5 overflow-y-auto rounded-full border border-white/10 bg-slate-900/70 px-2 py-3 shadow-2xl shadow-black/50 backdrop-blur-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <img
        src={logo}
        alt="InterviewAce AI"
        className="mb-1 h-10 w-10 rounded-full object-cover ring-2 ring-blue-600/40"
      />

      <div className="h-px w-8 bg-white/10" />

      {menu.map((item) => (
        <SidebarItem key={item.title} {...item} />
      ))}

      {level && (
        <>
          <div className="mt-1 h-px w-8 bg-white/10" />
          <div className="mt-1">
            <LevelRing level={level} />
          </div>
        </>
      )}
    </aside>
  );
};

export default Sidebar;
