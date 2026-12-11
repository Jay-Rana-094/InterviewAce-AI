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
  ChevronLeft,
  ChevronRight,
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

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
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
    <aside
      className={`${collapsed ? "w-24" : "w-72"
        } bg-slate-950 border-r border-slate-800 transition-all duration-300 flex flex-col`}
    >
      <div className="flex items-center justify-between p-6">
        {!collapsed && (
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-3">
              <img
                src={logo}
                alt="InterviewAce AI"
                className="h-12 w-12 object-contain"
              />

              <div>
                <h1 className="text-xl font-bold text-white">
                  InterviewAce AI
                </h1>

                <p className="text-xs text-slate-400">
                  Ace Every Interview
                </p>
              </div>
            </div>

           
          </div>
        )}

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="rounded-lg p-2 hover:bg-slate-800"
        >
          {collapsed ? (
            <ChevronRight />
          ) : (
            <ChevronLeft />
          )}
        </button>
      </div>

      <div className="flex flex-col gap-2 px-3">
        {menu.map((item) => (
          <SidebarItem
            key={item.title}
            {...item}
            collapsed={collapsed}
          />
        ))}
      </div>

      <div className="mt-auto p-6">
        {!collapsed && level && (
          <>
            <p className="text-sm text-slate-400">
              Level {level.level}
            </p>

            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-blue-600"
                style={{ width: `${level.progress}%` }}
              ></div>
            </div>

            <p className="mt-2 text-xs text-slate-500">
              {level.pointsToNextLevel > 0
                ? `${level.pointsToNextLevel} pts to Level ${level.level + 1}`
                : "Max level reached"}
            </p>
          </>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;