import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  CheckCircle2,
  Circle,
  Map,
  PlayCircle,
  CalendarDays,
  Target,
  RefreshCw,
  GraduationCap,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  generateStudyPlan,
  getStudyPlan,
  togglePlanDay,
} from "@/services/studyPlanService";
import AILoader from "@/features/interview/components/AILoader";

const StudyPlanPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  /*
   * Phase D handoff from the resume dashboard: missing keywords +
   * best-fit role gaps arrive as router state. They prefill the
   * role, show as removable chips, and are sent to generation so
   * the roadmap targets them. Direct visits behave as before.
   */
  const carriedFocusSkills = Array.isArray(
    location.state?.focusSkills
  )
    ? location.state.focusSkills.filter(
        (skill) => typeof skill === "string" && skill.trim()
      )
    : [];
  const carriedFocusCount = carriedFocusSkills.length;

  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [company, setCompany] = useState("");
  const [role, setRole] = useState(
    location.state?.role || "Software Developer"
  );
  const [focusSkills, setFocusSkills] =
    useState(carriedFocusSkills);
  const [interviewDate, setInterviewDate] = useState("");
  const [showForm, setShowForm] = useState(
    carriedFocusSkills.length > 0
  );
  const pollRef = useRef(null);

  // Generation runs in the background on the server (the AI can
  // take longer than the 60s proxy timeout), so the page polls
  // for the finished plan instead of waiting on one request.
  const startPolling = (userId) => {
    if (pollRef.current) clearInterval(pollRef.current);

    let attempts = 0;

    pollRef.current = setInterval(async () => {
      attempts += 1;

      try {
        const data = await getStudyPlan(userId);
        const current = data.plan;

        if (current?.status === "ready") {
          clearInterval(pollRef.current);
          pollRef.current = null;
          setPlan(current);
          setShowForm(false);
          setGenerating(false);
          toast.success("Your roadmap is ready!");
        } else if (current?.status === "failed") {
          clearInterval(pollRef.current);
          pollRef.current = null;
          setGenerating(false);
          toast.error(
            current.error || "The plan could not be generated. Try again."
          );
        } else if (attempts >= 100) {
          // ~5 minutes — the server flips a stuck generation to
          // "failed" at 5 minutes, so this is only a safety net.
          clearInterval(pollRef.current);
          pollRef.current = null;
          setGenerating(false);
          toast.error("Still generating — please check back in a moment.");
        }
      } catch {
        clearInterval(pollRef.current);
        pollRef.current = null;
        setGenerating(false);
        toast.error("Lost connection while waiting for the plan.");
      }
    }, 3000);
  };

  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  useEffect(() => {
    const userId = user?._id || user?.id;
    if (!userId) return;

    getStudyPlan(userId)
      .then((data) => {
        setPlan(data.plan || null);

        // Preserve previously targeted gaps when regenerating,
        // unless fresher gaps were just carried from the resume.
        if (
          carriedFocusCount === 0 &&
          Array.isArray(data.plan?.focusSkills)
        ) {
          setFocusSkills(data.plan.focusSkills);
        }

        // Resume waiting if a generation was already running
        // (e.g. the page was refreshed mid-generation).
        if (data.plan?.status === "generating") {
          setGenerating(true);
          startPolling(userId);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user?._id, user?.id, carriedFocusCount]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    const userId = user?._id || user?.id;
    if (!userId || generating) return;

    setGenerating(true);

    try {
      // Returns at once — the plan itself arrives via polling.
      await generateStudyPlan(
        userId,
        company,
        role,
        interviewDate,
        focusSkills
      );

      startPolling(userId);
    } catch (err) {
      setGenerating(false);
      toast.error(err.message);
    }
  };

  const handleToggleDay = async (dayIndex, completed) => {
    if (!plan) return;

    // Optimistic update so the checkbox feels instant.
    const nextDays = plan.days.map((day, index) =>
      index === dayIndex ? { ...day, completed } : day
    );

    setPlan({ ...plan, days: nextDays });

    try {
      const data = await togglePlanDay(plan._id, dayIndex, completed);
      setPlan(data.plan);
    } catch {
      setPlan({ ...plan, days: plan.days });
      toast.error("Could not save that change.");
    }
  };

  if (loading || generating) {
    return <AILoader />;
  }

  const completedCount = plan?.days?.filter((day) => day.completed).length || 0;
  const totalDays = plan?.days?.length || 0;
  const progress =
    totalDays === 0 ? 0 : Math.round((completedCount / totalDays) * 100);
  const nextDay = plan?.days?.find((day) => !day.completed) || null;
  const minDate = new Date(Date.now() + 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  // ---------- Form (no plan yet, or regenerating) ----------

  if (!plan || showForm) {
    return (
      <div className="space-y-10">
        <div className="rounded-3xl bg-linear-to-r from-emerald-600 via-teal-600 to-cyan-700 p-10">
          <h1 className="font-display text-4xl font-bold text-white">
            Your Preparation Roadmap
          </h1>

          <p className="mt-3 max-w-2xl text-slate-200">
            Tell us the target and the date. The plan is built from
            your real prep data — your weakest topics first, your
            level as it actually is.
          </p>
        </div>

        <form
          onSubmit={handleGenerate}
          className="glass-card mx-auto max-w-2xl space-y-6 p-8"
        >
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-300">
              Target company
            </label>

            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="e.g. Google, Amazon, Juspay"
              required
              className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-white outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-300">
              Job position
            </label>

            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Software Developer"
              required
              className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-white outline-none focus:border-emerald-500"
            />
          </div>

          {focusSkills.length > 0 && (
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-300">
                Resume skill gaps to target
              </label>

              <p className="mb-3 text-sm text-slate-500">
                Carried over from your resume analysis. Generation
                will prioritise these alongside your weakest DSA
                topics. Remove any you do not want included.
              </p>

              <div className="flex flex-wrap gap-2.5">
                {focusSkills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 py-1.5 pl-4 pr-2 text-sm font-semibold text-emerald-300"
                  >
                    {skill}
                    <button
                      type="button"
                      aria-label={`Remove ${skill}`}
                      onClick={() =>
                        setFocusSkills((current) =>
                          current.filter(
                            (item) => item !== skill
                          )
                        )
                      }
                      className="rounded-full p-0.5 transition hover:bg-emerald-500/20"
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-300">
              Interview date
            </label>

            <input
              type="date"
              value={interviewDate}
              onChange={(e) => setInterviewDate(e.target.value)}
              min={minDate}
              required
              className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-white outline-none focus:border-emerald-500 [color-scheme:dark]"
            />

            <p className="mt-2 text-sm text-slate-500">
              The plan runs day by day up to the day before your
              interview (max 30 days).
            </p>
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white transition hover:bg-emerald-700"
          >
            <Map size={20} />
            Generate my roadmap
          </button>

          {plan && (
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="w-full text-center text-sm text-slate-400 underline"
            >
              Keep my current plan
            </button>
          )}
        </form>
      </div>
    );
  }

  // ---------- Plan view ----------

  return (
    <div className="space-y-10">
      <div className="rounded-3xl bg-linear-to-r from-emerald-600 via-teal-600 to-cyan-700 p-10">
        <h1 className="font-display text-4xl font-bold text-white">
          {plan.company} — {plan.role}
        </h1>

        <p className="mt-3 flex flex-wrap items-center gap-4 text-slate-200">
          <span className="flex items-center gap-2">
            <CalendarDays size={18} />
            Interview on {plan.interviewDate}
          </span>

          <span className="flex items-center gap-2">
            <Target size={18} />
            Level: {plan.level}
          </span>
        </p>

        {plan.summary && (
          <p className="mt-4 max-w-2xl text-slate-200">{plan.summary}</p>
        )}

        {Array.isArray(plan.focusSkills) &&
          plan.focusSkills.length > 0 && (
            <div className="mt-5">
              <p className="mb-2 text-sm font-semibold text-slate-200">
                Resume gaps targeted
              </p>
              <div className="flex flex-wrap gap-2.5">
                {plan.focusSkills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-sm font-semibold text-white"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

        <button
          onClick={() => setShowForm(true)}
          className="mt-6 flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 font-semibold text-teal-700 transition hover:bg-slate-100"
        >
          <RefreshCw size={18} />
          Regenerate plan
        </button>
      </div>

      {/* Progress */}

      <div className="glass-card p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-white">Your progress</h2>

          <span className="font-mono text-2xl font-bold text-emerald-400">
            {progress}%
          </span>
        </div>

        <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="mt-3 text-slate-400">
          {completedCount} of {totalDays} days completed
        </p>
      </div>

      {/* Next up */}

      {nextDay && (
        <div className="rounded-3xl border border-emerald-500/30 bg-emerald-500/5 p-6">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-white">
            <GraduationCap className="text-emerald-400" />
            Next up — Day {nextDay.day} · {nextDay.date}
          </h2>

          <p className="mt-2 font-display text-lg font-semibold text-emerald-400">
            {nextDay.topic}
          </p>

          <ul className="mt-3 space-y-1">
            {nextDay.tasks.map((task, index) => (
              <li key={index} className="leading-7 text-slate-300">
                • {task}
              </li>
            ))}
          </ul>

          <p className="mt-3 text-sm text-slate-400">
            About <span className="font-mono text-white">{nextDay.hours}</span> hours
          </p>
        </div>
      )}

      {!nextDay && totalDays > 0 && (
        <div className="rounded-3xl border border-emerald-500/30 bg-emerald-500/5 p-6 text-center">
          <h2 className="text-xl font-bold text-white">
            Roadmap complete — good luck at {plan.company}!
          </h2>

          <button
            onClick={() => navigate("/interviews")}
            className="mx-auto mt-4 flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white transition hover:bg-emerald-700"
          >
            <PlayCircle size={20} />
            Take a mock interview
          </button>
        </div>
      )}

      {/* Day list */}

      <div className="space-y-4">
        {plan.days.map((day, index) => {
          const isMockDay =
            day.topic.toLowerCase().includes("mock interview");

          return (
            <div
              key={index}
              className={`rounded-3xl border p-6 ${
                day.completed
                  ? "border-emerald-500/30 bg-emerald-500/5"
                  : "border-white/10 bg-white/[0.03]"
              }`}
            >
              <div className="flex items-start gap-4">
                <button
                  onClick={() => handleToggleDay(index, !day.completed)}
                  aria-label={
                    day.completed ? "Mark day incomplete" : "Mark day done"
                  }
                  className="mt-1 shrink-0"
                >
                  {day.completed ? (
                    <CheckCircle2 size={26} className="text-emerald-400" />
                  ) : (
                    <Circle size={26} className="text-slate-500" />
                  )}
                </button>

                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-sm font-semibold text-slate-400">
                      Day {day.day} · {day.date}
                    </span>

                    {isMockDay && (
                      <span className="rounded-full bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-400">
                        Mock interview day
                      </span>
                    )}
                  </div>

                  <h3
                    className={`mt-2 text-xl font-bold ${
                      day.completed
                        ? "text-slate-400 line-through"
                        : "text-white"
                    }`}
                  >
                    {day.topic}
                  </h3>

                  <ul className="mt-2 space-y-1">
                    {day.tasks.map((task, taskIndex) => (
                      <li
                        key={taskIndex}
                        className="leading-7 text-slate-300"
                      >
                        • {task}
                      </li>
                    ))}
                  </ul>

                  <p className="mt-2 text-sm text-slate-500">
                    About <span className="font-mono text-white">{day.hours}</span> hours
                  </p>

                  {isMockDay && !day.completed && (
                    <button
                      onClick={() => navigate("/interviews")}
                      className="mt-4 flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 font-semibold text-white transition hover:bg-violet-700"
                    >
                      <PlayCircle size={18} />
                      Take a mock interview
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StudyPlanPage;
