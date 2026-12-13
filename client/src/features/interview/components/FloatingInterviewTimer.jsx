import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Timer as TimerIcon } from "lucide-react";
import { useInterviewSession } from "../context/InterviewSessionContext.js";
import {
  formatElapsed,
  interviewElapsedSeconds,
  isStaleInterview,
} from "../utils/interviewSession";

// Floating live-interview pill shown on every app page except
// the interview session itself. Clicking returns to the exact
// question. Also owns the document.title clock so elapsed time
// is visible from another browser tab. Stale (>24h) sessions do
// not float — setup/reminders ask resume-or-discard first.
const FloatingInterviewTimer = () => {
  const { activeSession } = useInterviewSession() || {};
  const location = useLocation();
  const navigate = useNavigate();
  const [now, setNow] = useState(() => Date.now());
  const originalTitleRef = useRef(null);

  const stale = isStaleInterview(activeSession, now);
  const onInterviewPage =
    activeSession &&
    location.pathname === `/interview/${activeSession.id}`;

  useEffect(() => {
    if (!activeSession || stale) {
      if (originalTitleRef.current !== null) {
        document.title = originalTitleRef.current;
        originalTitleRef.current = null;
      }
      return undefined;
    }

    if (originalTitleRef.current === null) {
      originalTitleRef.current = document.title;
    }

    const tick = () => {
      const tickNow = Date.now();
      setNow(tickNow);
      const question =
        (activeSession.currentQuestionIndex || 0) + 1;
      document.title = `(Q${question} · ${formatElapsed(
        interviewElapsedSeconds(activeSession, tickNow)
      )}) InterviewAce AI`;
    };

    tick();
    const interval = setInterval(tick, 1000);

    return () => {
      clearInterval(interval);
      if (originalTitleRef.current !== null) {
        document.title = originalTitleRef.current;
        originalTitleRef.current = null;
      }
    };
  }, [activeSession, stale]);

  const visible = Boolean(
    activeSession && !stale && !onInterviewPage
  );
  const question = (activeSession?.currentQuestionIndex || 0) + 1;
  const total = activeSession?.totalQuestions || 0;
  const elapsed = formatElapsed(
    interviewElapsedSeconds(activeSession, now)
  );

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.96 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          onClick={() =>
            navigate(`/interview/${activeSession.id}`)
          }
          aria-label={`Resume interview, question ${question} of ${total}, elapsed ${elapsed}`}
          title="Resume interview"
          className="fixed bottom-6 left-1/2 z-[55] flex -translate-x-1/2 items-center gap-3 rounded-full border border-cyan-400/30 bg-slate-900/85 py-2.5 pl-4 pr-5 text-white shadow-2xl shadow-black/50 backdrop-blur-xl transition hover:border-cyan-300/60 hover:bg-slate-900"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
          </span>
          <TimerIcon size={17} className="text-cyan-300" />
          <span className="text-sm font-semibold">
            Q{question}
            {total ? `/${total}` : ""}
          </span>
          <span className="font-mono text-sm font-bold tabular-nums text-cyan-200">
            {elapsed}
          </span>
          <span className="hidden text-xs font-medium text-slate-400 sm:inline">
            Resume
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
};

export default FloatingInterviewTimer;
