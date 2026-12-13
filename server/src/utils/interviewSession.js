// Shared in-progress interview session rules. Kept pure where
// possible so stale-session and timer behaviour can be smoke
// tested without a database.

export const ACTIVE_INTERVIEW_STATUSES = ["pending", "in-progress"];
export const STALE_INTERVIEW_MS = 24 * 60 * 60 * 1000;

export const isActiveInterviewStatus = (status) =>
  ACTIVE_INTERVIEW_STATUSES.includes(status);

const toTime = (value) => {
  const time = value ? new Date(value).getTime() : NaN;
  return Number.isFinite(time) ? time : null;
};

export const interviewLastActivityAt = (interview) =>
  interview?.lastActivityAt ||
  interview?.updatedAt ||
  interview?.startedAt ||
  interview?.createdAt ||
  null;

export const isStaleInterview = (interview, now = Date.now()) => {
  if (!interview || !isActiveInterviewStatus(interview.status)) {
    return false;
  }

  const lastActivity = toTime(interviewLastActivityAt(interview));
  return lastActivity !== null && now - lastActivity > STALE_INTERVIEW_MS;
};

// Total elapsed seconds for an active session. elapsedSeconds is
// checkpointed accumulated time; timerAnchorAt marks the start of
// the current running segment. Navigating within the app does
// not reset the anchor, so away time counts toward the total.
export const interviewElapsedSeconds = (
  interview,
  now = Date.now()
) => {
  if (!interview) return 0;

  const accumulated = Math.max(
    0,
    Number(interview.elapsedSeconds) || 0
  );
  const anchor = toTime(
    interview.timerAnchorAt || interview.startedAt || interview.createdAt
  );

  if (!isActiveInterviewStatus(interview.status) || anchor === null) {
    return Math.floor(accumulated);
  }

  return Math.floor(
    accumulated + Math.max(0, (now - anchor) / 1000)
  );
};

// Checkpoint the running total-clock segment on a Mongoose
// interview document. When excludeGap is true (resuming a stale
// session after the user explicitly chooses to continue), only
// time up to the previous activity is accumulated and the long
// away gap is not counted.
export const checkpointInterviewTimer = (
  interview,
  { now = new Date(), excludeGap = false } = {}
) => {
  const nowTime = now.getTime();
  const anchor = toTime(
    interview.timerAnchorAt || interview.startedAt || interview.createdAt
  );
  const previousActivity = toTime(interviewLastActivityAt(interview));
  const segmentEnd = excludeGap
    ? Math.min(nowTime, previousActivity ?? nowTime)
    : nowTime;

  if (anchor !== null && segmentEnd > anchor) {
    interview.elapsedSeconds =
      Math.max(0, Number(interview.elapsedSeconds) || 0) +
      Math.floor((segmentEnd - anchor) / 1000);
  }

  if (!interview.startedAt) {
    interview.startedAt = interview.createdAt || now;
  }
  interview.timerAnchorAt = now;
  interview.lastActivityAt = now;
  if (interview.status === "pending") {
    interview.status = "in-progress";
  }

  return interview;
};

export const serializeInterview = (interview, now = Date.now()) => {
  if (!interview) return null;

  const plain =
    typeof interview.toObject === "function"
      ? interview.toObject()
      : { ...interview };
  const questions = Array.isArray(plain.questions)
    ? plain.questions
    : [];
  const totalQuestions =
    plain.totalQuestions || questions.length || 0;
  const currentQuestionIndex = Math.min(
    Math.max(0, Number(plain.currentQuestionIndex) || 0),
    Math.max(0, totalQuestions - 1)
  );

  return {
    ...plain,
    status:
      plain.status === "pending" ? "in-progress" : plain.status,
    currentQuestionIndex,
    totalQuestions,
    startedAt: plain.startedAt || plain.createdAt || null,
    lastActivityAt: interviewLastActivityAt(plain),
    elapsedSeconds: Math.max(
      0,
      Number(plain.elapsedSeconds) || 0
    ),
    timerAnchorAt:
      plain.timerAnchorAt || plain.startedAt || plain.createdAt || null,
    totalElapsedSeconds: interviewElapsedSeconds(plain, now),
    isStale: isStaleInterview(plain, now),
  };
};
