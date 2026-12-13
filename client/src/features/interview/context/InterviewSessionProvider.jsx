import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { getActiveInterview } from "@/api/interview.api";
import {
  clearInterviewCache,
  isActiveInterviewStatus,
  isStaleInterview,
  mergeInterviewSession,
  normalizeInterviewSession,
  readInterviewCache,
  writeInterviewCache,
} from "../utils/interviewSession";

import { InterviewSessionContext } from "./InterviewSessionContext.js";

// Global active-interview state. Mounted in App (above Routes)
// so it survives page navigation. The server Interview document
// is authoritative; localStorage is only an instant mirror /
// draft safety net.
export const InterviewSessionProvider = ({ children }) => {
  const { user } = useAuth();
  const userId = user?._id || user?.id;
  const location = useLocation();
  const [activeSession, setActiveSessionState] = useState(
    () => readInterviewCache(userId)?.session || null
  );
  const refreshSeqRef = useRef(0);

  const setActiveSession = useCallback(
    (session) => {
      const normalized = normalizeInterviewSession(session);

      if (
        !normalized ||
        !isActiveInterviewStatus(normalized.status)
      ) {
        setActiveSessionState(null);
        if (userId) clearInterviewCache(userId);
        return null;
      }

      setActiveSessionState(normalized);
      if (userId) writeInterviewCache(userId, normalized);
      return normalized;
    },
    [userId]
  );

  const clearActiveSession = useCallback(
    (interviewId) => {
      setActiveSessionState((current) => {
        if (
          interviewId &&
          current &&
          String(current.id) !== String(interviewId)
        ) {
          return current;
        }
        return null;
      });
      if (userId) clearInterviewCache(userId);
    },
    [userId]
  );

  const updateActiveSession = useCallback(
    (updater) => {
      setActiveSessionState((current) => {
        if (!current) return current;
        const next =
          typeof updater === "function"
            ? updater(current)
            : { ...current, ...updater };
        const normalized = normalizeInterviewSession(next);
        if (
          !normalized ||
          !isActiveInterviewStatus(normalized.status)
        ) {
          if (userId) clearInterviewCache(userId);
          return null;
        }
        if (userId) writeInterviewCache(userId, normalized);
        return normalized;
      });
    },
    [userId]
  );

  const refreshActiveSession = useCallback(async () => {
    if (!userId) {
      setActiveSessionState(null);
      return null;
    }

    const seq = ++refreshSeqRef.current;
    const cache = readInterviewCache(userId);

    try {
      const response = await getActiveInterview(userId);
      if (seq !== refreshSeqRef.current) return null;

      const serverSession = response.interview || null;
      if (!serverSession) {
        setActiveSessionState(null);
        clearInterviewCache(userId);
        return null;
      }

      const merged = mergeInterviewSession(serverSession, cache);
      setActiveSessionState(merged);
      writeInterviewCache(userId, merged);
      return merged;
    } catch {
      // Offline/API failure: keep the cached mirror if present.
      return cache?.session || null;
    }
  }, [userId]);

  // Load on login and re-check on route changes (covers an
  // interview completed/abandoned in another tab).
  useEffect(() => {
    // Server is the external source of truth for the session.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshActiveSession();
  }, [refreshActiveSession, location.pathname]);

  // Cross-tab mirror sync.
  useEffect(() => {
    if (!userId) return undefined;

    const onStorage = (event) => {
      if (!event.key?.includes("interviewace-active-interview")) {
        return;
      }
      const cache = readInterviewCache(userId);
      setActiveSessionState(cache?.session || null);
    };

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [userId]);

  const sessionForUser =
    activeSession &&
    (!activeSession.user ||
      String(activeSession.user) === String(userId))
      ? activeSession
      : null;
  const stale = isStaleInterview(sessionForUser);

  const value = useMemo(
    () => ({
      activeSession: sessionForUser,
      isStale: stale,
      setActiveSession,
      updateActiveSession,
      clearActiveSession,
      refreshActiveSession,
    }),
    [
      sessionForUser,
      stale,
      setActiveSession,
      updateActiveSession,
      clearActiveSession,
      refreshActiveSession,
    ]
  );

  return (
    <InterviewSessionContext.Provider value={value}>
      {children}
    </InterviewSessionContext.Provider>
  );
};
