// Pure helpers for the resumable interview session. The server
// Interview document is the source of truth; a versioned
// localStorage mirror keeps the floating timer instant across
// route changes/reloads and preserves a draft typed just before
// navigation if its debounced server save has not landed yet.

export const ACTIVE_INTERVIEW_STATUSES = ["pending", "in-progress"];
export const STALE_INTERVIEW_MS = 24 * 60 * 60 * 1000;
export const INTERVIEW_CACHE_VERSION = 1;

export const isActiveInterviewStatus = (status) =>
  ACTIVE_INTERVIEW_STATUSES.includes(status);

const toTime = (value) => {
  const time = value ? new Date(value).getTime() : NaN;
  return Number.isFinite(time) ? time : null;
};

export const interviewLastActivityAt = (session) =>
  session?.lastActivityAt ||
  session?.updatedAt ||
  session?.startedAt ||
  session?.createdAt ||
  null;

export const isStaleInterview = (session, now = Date.now()) => {
  if (!session || !isActiveInterviewStatus(session.status)) {
    return false;
  }
  if (typeof session.isStale === "boolean" && session._staleCheckedAt) {
    // Server-provided flag is only a starting point; age keeps
    // moving while the tab stays open, so recompute below.
  }
  const lastActivity = toTime(interviewLastActivityAt(session));
  return lastActivity !== null && now - lastActivity > STALE_INTERVIEW_MS;
};

// Wall-clock total: checkpointed elapsedSeconds plus the current
// running segment from timerAnchorAt. Time on other pages counts.
export const interviewElapsedSeconds = (session, now = Date.now()) => {
  if (!session) return 0;

  const accumulated = Math.max(
    0,
    Number(session.elapsedSeconds) || 0
  );
  const anchor = toTime(
    session.timerAnchorAt || session.startedAt || session.createdAt
  );

  if (!isActiveInterviewStatus(session.status) || anchor === null) {
    return Math.floor(accumulated);
  }

  return Math.floor(
    accumulated + Math.max(0, (now - anchor) / 1000)
  );
};

export const formatElapsed = (totalSeconds) => {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
};

export const normalizeInterviewSession = (interview) => {
  if (!interview) return null;

  const questions = Array.isArray(interview.questions)
    ? interview.questions
    : [];
  const totalQuestions =
    Number(interview.totalQuestions) || questions.length || 0;
  const currentQuestionIndex = Math.min(
    Math.max(0, Number(interview.currentQuestionIndex) || 0),
    Math.max(0, totalQuestions - 1)
  );

  return {
    ...interview,
    id: String(interview.id || interview._id || ""),
    _id: String(interview._id || interview.id || ""),
    status:
      interview.status === "pending"
        ? "in-progress"
        : interview.status,
    questions,
    totalQuestions,
    currentQuestionIndex,
    startedAt: interview.startedAt || interview.createdAt || null,
    lastActivityAt: interviewLastActivityAt(interview),
    elapsedSeconds: Math.max(
      0,
      Number(interview.elapsedSeconds) || 0
    ),
    timerAnchorAt:
      interview.timerAnchorAt ||
      interview.startedAt ||
      interview.createdAt ||
      null,
  };
};

export const interviewCacheKey = (userId) =>
  `interviewace-active-interview:v${INTERVIEW_CACHE_VERSION}:${userId}`;

export const serializeInterviewCache = (session, cachedAt = Date.now()) =>
  JSON.stringify({
    version: INTERVIEW_CACHE_VERSION,
    cachedAt,
    session: normalizeInterviewSession(session),
  });

export const parseInterviewCache = (raw) => {
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw);
    if (
      parsed?.version !== INTERVIEW_CACHE_VERSION ||
      !parsed.session?.id && !parsed.session?._id
    ) {
      return null;
    }
    const session = normalizeInterviewSession(parsed.session);
    if (!session?.id || !isActiveInterviewStatus(session.status)) {
      return null;
    }
    return {
      cachedAt: Number(parsed.cachedAt) || 0,
      session,
    };
  } catch {
    return null;
  }
};

export const readInterviewCache = (userId) => {
  if (!userId) return null;
  try {
    return parseInterviewCache(
      localStorage.getItem(interviewCacheKey(userId))
    );
  } catch {
    return null;
  }
};

export const writeInterviewCache = (userId, session) => {
  if (!userId || !session) return;
  try {
    localStorage.setItem(
      interviewCacheKey(userId),
      serializeInterviewCache(session)
    );
  } catch {
    // Private mode / quota: server persistence still applies.
  }
};

export const clearInterviewCache = (userId) => {
  if (!userId) return;
  try {
    localStorage.removeItem(interviewCacheKey(userId));
  } catch {
    // Nothing else to do; in-memory state is cleared by caller.
  }
};

// Merge a server session with a possibly newer local draft.
// Server wins for identity/config/status/timer checkpoints; the
// cache wins for answers/current index only when it was written
// after the server's last activity (typed-then-navigated case).
export const mergeInterviewSession = (serverSession, cache) => {
  const server = normalizeInterviewSession(serverSession);
  if (!server) return null;
  if (!cache?.session || cache.session.id !== server.id) {
    return server;
  }

  const serverActivity =
    toTime(interviewLastActivityAt(server)) || 0;
  if (cache.cachedAt <= serverActivity) return server;

  const cachedQuestions = cache.session.questions || [];
  const questions = server.questions.map((question, index) => ({
    ...question,
    answer:
      cachedQuestions[index]?.answer ?? question.answer ?? "",
    elapsedSeconds: Math.max(
      Number(question.elapsedSeconds) || 0,
      Number(cachedQuestions[index]?.elapsedSeconds) || 0
    ),
  }));

  return normalizeInterviewSession({
    ...server,
    questions,
    currentQuestionIndex: cache.session.currentQuestionIndex,
  });
};
