import { useState, useEffect } from "react";
import { motion } from "framer-motion";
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
  Package,
  BarChart3,
  FileText,
  User,
  Settings,
  ChevronsLeft,
  ChevronsRight,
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
    title: "Company Packs",
    icon: Package,
    path: "/company-packs",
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
    <div className="relative flex h-11 w-11 items-center justify-center">
      <svg
        width="44"
        height="44"
        viewBox="0 0 44 44"
        className="absolute inset-0 -rotate-90"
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
      <span className="relative text-xs font-bold text-white">
        {level.level}
      </span>
    </div>
  );
};

const Sidebar = ({ expanded, onToggle }) => {
  const { user } = useAuth();
  const [level, setLevel] = useState(null);
  // Tooltip rendered as a fixed element outside the dock, so the
  // dock's scroll container can never clip it. { text, top }.
  // Only used while collapsed — expanded shows real labels.
  const [tooltip, setTooltip] = useState(null);

  const showTooltip = (text) => (event) => {
    if (expanded) return;
    const rect = event.currentTarget.getBoundingClientRect();
    setTooltip({ text, top: rect.top + rect.height / 2 });
  };

  const hideTooltip = () => setTooltip(null);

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

  const levelTooltip = level
    ? `Level ${level.level} — ${level.points} pts${
        level.pointsToNextLevel > 0
          ? ` • ${level.pointsToNextLevel} pts to Level ${level.level + 1}`
          : " • Max level"
      }`
    : null;

  return (
    <>
      <aside
        className={`fixed left-4 top-1/2 z-40 flex max-h-[calc(100vh-2rem)] -translate-y-1/2 flex-col gap-1.5 overflow-y-auto border border-white/10 bg-slate-900/70 shadow-2xl shadow-black/50 backdrop-blur-xl transition-all duration-300 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
          expanded
            ? "w-64 items-stretch rounded-3xl px-3 py-4"
            : "items-center rounded-full px-2 py-3"
        }`}
      >
        <div
          onMouseEnter={showTooltip("InterviewAce AI")}
          onMouseLeave={hideTooltip}
          className={`flex items-center gap-3 ${
            expanded ? "px-1 pb-1" : "mb-1"
          }`}
        >
          <img
            src={logo}
            alt="InterviewAce AI"
            className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-blue-600/40"
          />
          {expanded && (
            <span className="truncate text-base font-bold text-white">
              InterviewAce AI
            </span>
          )}
        </div>

        <div className={`h-px bg-white/10 ${expanded ? "w-full" : "w-8"}`} />

        {menu.map((item) => (
          <div
            key={item.title}
            onMouseEnter={showTooltip(item.title)}
            onMouseLeave={hideTooltip}
          >
            <SidebarItem {...item} expanded={expanded} />
          </div>
        ))}

        {level && (
          <>
            <div
              className={`mt-1 h-px bg-white/10 ${
                expanded ? "w-full" : "w-8"
              }`}
            />
            {expanded ? (
              <div className="px-2 pb-1 pt-2">
                <p className="text-sm text-slate-400">
                  Level {level.level}
                </p>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${level.progress}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="h-full rounded-full bg-blue-600"
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  {level.pointsToNextLevel > 0
                    ? `${level.pointsToNextLevel} pts to Level ${level.level + 1}`
                    : "Max level reached"}
                </p>
              </div>
            ) : (
              <div
                className="mt-1"
                onMouseEnter={showTooltip(levelTooltip)}
                onMouseLeave={hideTooltip}
              >
                <LevelRing level={level} />
              </div>
            )}
          </>
        )}

        <div
          className={`mt-1 h-px bg-white/10 ${
            expanded ? "w-full" : "w-8"
          }`}
        />
        <button
          onClick={onToggle}
          onMouseEnter={showTooltip(expanded ? "Collapse" : "Expand")}
          onMouseLeave={hideTooltip}
          className={
            expanded
              ? "mt-1 flex h-11 w-full items-center gap-3 rounded-2xl px-3 text-slate-400 transition hover:bg-white/5 hover:text-white"
              : "mt-1 flex h-11 w-11 items-center justify-center rounded-full text-slate-400 transition hover:bg-white/5 hover:text-white"
          }
        >
          {expanded ? (
            <ChevronsLeft size={20} className="shrink-0" />
          ) : (
            <ChevronsRight size={20} />
          )}
          {expanded && <span className="font-medium">Collapse</span>}
        </button>
      </aside>

      {tooltip && !expanded && (
        <div
          className="pointer-events-none fixed left-[84px] z-50 -translate-y-1/2 whitespace-nowrap rounded-lg border border-white/10 bg-slate-900 px-3 py-1.5 text-xs font-medium text-white shadow-xl"
          style={{ top: tooltip.top }}
        >
          {tooltip.text}
        </div>
      )}
    </>
  );
};

export default Sidebar;
