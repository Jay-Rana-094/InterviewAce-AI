// In-app reminder computation. Pure function over real records the
// controller fetched — every reminder is derived from actual data,
// and when nothing applies the list is empty. No web push, no
// email: the dashboard renders these as dismissible banners.
//
// Input:
//   today          "YYYY-MM-DD" (IST) for due/activity comparisons
//   activeToday    boolean — any interview/solve activity today
//   streak         current streak in days (0 when none)
//   studyPlan      { status, days: [{ day, date, topic, completed }] } | null
//   hasResume      boolean — a Resume document exists
//   missingKeywords string[] from the stored resume analysis
//   activeInterview { id, company, role, currentQuestionIndex,
//                     totalQuestions, isStale } | null
//
// Output: [{ id, type, title, message, actionLabel, actionPath,
// priority }] sorted by priority (1 = most urgent).

export const computeReminders = ({
  today,
  activeToday,
  streak = 0,
  studyPlan = null,
  hasResume = false,
  missingKeywords = [],
  activeInterview = null,
}) => {
  const reminders = [];

  // (0) An unfinished interview is the most time-sensitive
  // thing on the dashboard. Stale sessions (>24h) route to
  // setup, where the user explicitly resumes or discards them
  // instead of being silently dropped back into ancient state.
  if (activeInterview?.id) {
    const question = Math.min(
      (Number(activeInterview.currentQuestionIndex) || 0) + 1,
      activeInterview.totalQuestions || 1
    );
    const label = [activeInterview.company, activeInterview.role]
      .filter(Boolean)
      .join(" · ");

    reminders.push({
      id: `interview-resume-${activeInterview.id}`,
      type: "interview-resume",
      title: activeInterview.isStale
        ? "Unfinished interview waiting"
        : "Resume your interview",
      message: activeInterview.isStale
        ? `${label ? `${label} — ` : ""}paused at question ${question} of ${activeInterview.totalQuestions || "?"}. Resume it or discard it from interview setup.`
        : `${label ? `${label} — ` : ""}you're on question ${question} of ${activeInterview.totalQuestions || "?"}. Your answers are saved.`,
      actionLabel: activeInterview.isStale
        ? "Review interview"
        : "Resume interview",
      actionPath: activeInterview.isStale
        ? "/interviews"
        : `/interview/${activeInterview.id}`,
      priority: 0,
    });
  }

  // (b) Study plan days due today or overdue. Day dates are
  // YYYY-MM-DD strings, so lexical comparison is chronological.
  if (studyPlan?.status === "ready" && Array.isArray(studyPlan.days)) {
    const pending = studyPlan.days.filter(
      (day) => !day.completed && day.date && day.date <= today
    );
    const overdue = pending.filter((day) => day.date < today);
    const dueToday = pending.filter((day) => day.date === today);

    if (pending.length > 0) {
      const next = pending[0];
      const parts = [];
      if (dueToday.length > 0) {
        parts.push(
          `${dueToday.length} due today`
        );
      }
      if (overdue.length > 0) {
        parts.push(
          `${overdue.length} overdue`
        );
      }

      reminders.push({
        id: "study-plan-due",
        type: "study-plan",
        title: "Study plan tasks waiting",
        message: `${parts.join(" · ")}. Next up: Day ${next.day} — ${next.topic}.`,
        actionLabel: "Open roadmap",
        actionPath: "/study-plan",
        priority: 1,
      });
    }
  }

  // (a) No practice/interview activity yet today.
  if (!activeToday) {
    reminders.push({
      id: "daily-practice",
      type: "practice",
      title:
        streak > 0
          ? `Keep your ${streak}-day streak alive`
          : "No practice yet today",
      message:
        streak > 0
          ? "One problem or a quick mock interview keeps the streak going."
          : "Solve a problem or take a mock interview to start today.",
      actionLabel: "Practice DSA",
      actionPath: "/dsa",
      priority: 2,
    });
  }

  // (d) No resume uploaded yet — the analyzer, JD matching, and
  // skill-gap roadmap all start there.
  if (!hasResume) {
    reminders.push({
      id: "resume-upload",
      type: "resume",
      title: "Upload your resume",
      message:
        "Get your ATS score, role fit, and skill gaps from the InterviewAce NLP analyzer.",
      actionLabel: "Upload resume",
      actionPath: "/dashboard",
      priority: 3,
    });
  } else if (missingKeywords.length > 0) {
    // (c) Known skill gaps from the stored analysis. The
    // "Build study plan for my gaps" card lives on the dashboard
    // resume section, so the action lands there.
    const top = missingKeywords.slice(0, 3).join(", ");
    reminders.push({
      id: "skill-gaps",
      type: "skill-gaps",
      title: "Close your skill gaps",
      message: `Your resume analysis flagged ${top}. Turn them into a day-by-day study plan.`,
      actionLabel: "Build study plan",
      actionPath: "/dashboard",
      priority: 3,
    });
  }

  return reminders.sort((a, b) => a.priority - b.priority);
};
