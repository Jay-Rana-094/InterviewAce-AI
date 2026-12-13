import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BellRing,
  CalendarClock,
  Code2,
  FileUp,
  PlayCircle,
  Target,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getReminders } from "@/services/remindersService";

// In-app reminders from real activity (GET /api/reminders/:userId).
// Dismissals are stored per reminder id + calendar date, so a
// dismissed reminder returns tomorrow instead of disappearing
// forever. At most two banners show, highest priority first.

const TYPE_ICONS = {
  "interview-resume": PlayCircle,
  "study-plan": CalendarClock,
  practice: Code2,
  resume: FileUp,
  "skill-gaps": Target,
};

const dismissKey = (id) => {
  const now = new Date();
  const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  return `reminder-dismissed:${id}:${date}`;
};

const isDismissed = (id) => {
  try {
    return localStorage.getItem(dismissKey(id)) === "1";
  } catch {
    return false;
  }
};

const RemindersBanner = () => {
  const { user } = useAuth();
  const userId = user?._id || user?.id;
  const navigate = useNavigate();
  const [reminders, setReminders] = useState([]);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    // Supporting data: failure means no banners, never a
    // broken dashboard.
    getReminders(userId)
      .then((list) => {
        if (cancelled) return;
        setReminders(
          list.filter((reminder) => !isDismissed(reminder.id))
        );
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const dismiss = (id) => {
    try {
      localStorage.setItem(dismissKey(id), "1");
    } catch {
      // Storage unavailable — still hide for this session.
    }
    setReminders((current) =>
      current.filter((reminder) => reminder.id !== id)
    );
  };

  const visible = reminders.slice(0, 2);
  if (visible.length === 0) return null;

  return (
    <div className="space-y-3">
      <AnimatePresence>
        {visible.map((reminder) => {
          const Icon = TYPE_ICONS[reminder.type] || BellRing;

          return (
            <motion.div
              key={reminder.id}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              className="glass-card flex flex-wrap items-center gap-4 border-cyan-500/20 px-5 py-4"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10">
                <Icon size={20} className="text-cyan-400" />
              </div>

              <div className="min-w-56 flex-1">
                <p className="font-semibold text-white">
                  {reminder.title}
                </p>
                <p className="text-sm text-slate-400">
                  {reminder.message}
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate(reminder.actionPath)}
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                {reminder.actionLabel}
                <ArrowRight size={15} />
              </button>

              <button
                type="button"
                aria-label="Dismiss reminder"
                onClick={() => dismiss(reminder.id)}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-white/[0.06] hover:text-white"
              >
                <X size={17} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};

export default RemindersBanner;
