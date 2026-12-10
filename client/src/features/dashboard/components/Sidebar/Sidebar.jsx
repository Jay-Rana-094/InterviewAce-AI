import { useState } from "react";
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
        {!collapsed && (
          <>
            <p className="text-sm text-slate-400">
              Level 4
            </p>

            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800">
              <div className="h-full w-3/4 rounded-full bg-blue-600"></div>
            </div>
          </>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;