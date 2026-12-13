import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";

import {
  getInterview,
  saveAnswer,
  evaluateInterview,
  updateInterviewProgress,
  abandonInterview,
} from "@/api/interview.api";
import { useAuth } from "@/context/AuthContext";
import { useInterviewSession } from "../context/InterviewSessionContext.js";
import {
  formatElapsed,
  isActiveInterviewStatus,
  isStaleInterview,
  mergeInterviewSession,
  normalizeInterviewSession,
  readInterviewCache,
} from "../utils/interviewSession";

import ProgressBar from "../components/ProgressBar";
import QuestionCard from "../components/QuestionCard";
import AnswerBox from "../components/AnswerBox";
import Timer from "../components/Timer";

const QuestionElapsed = ({ baseSeconds, enteredAt }) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  const elapsed =
    Math.max(0, Number(baseSeconds) || 0) +
    Math.max(0, Math.floor((now - enteredAt) / 1000));

  return (
    <span className="font-mono text-xs tabular-nums text-slate-400">
      {formatElapsed(elapsed)} on this question
    </span>
  );
};

const InterviewSession = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const userId = user?._id || user?.id;
  const {
    setActiveSession,
    updateActiveSession,
    clearActiveSession,
  } = useInterviewSession() || {};

  const saveTimeout = useRef(null);
  const answersRef = useRef({});
  const currentQuestionRef = useRef(0);
  const interviewRef = useRef(null);
  const questionEnteredAtRef = useRef(0);
  const questionBaseElapsedRef = useRef(0);
  const finishingRef = useRef(false);

  const [loading, setLoading] = useState(true);

  const [interview, setInterview] = useState(null);

  const [currentQuestion, setCurrentQuestion] = useState(0);

  const [answers, setAnswers] = useState({});

  const [error, setError] = useState("");

  const [saveStatus, setSaveStatus] = useState("Saved");

  const [evaluating, setEvaluating] = useState(false);
  const [abandoning, setAbandoning] = useState(false);
  const [staleDecisionNeeded, setStaleDecisionNeeded] =
    useState(false);
  const [questionEnteredAt, setQuestionEnteredAt] = useState(
    () => Date.now()
  );
  const [questionBaseElapsed, setQuestionBaseElapsed] =
    useState(0);

  const syncQuestionClock = (session, index) => {
    const base =
      Number(session?.questions?.[index]?.elapsedSeconds) || 0;
    const enteredAt = Date.now();
    questionBaseElapsedRef.current = base;
    questionEnteredAtRef.current = enteredAt;
    setQuestionBaseElapsed(base);
    setQuestionEnteredAt(enteredAt);
  };

  const currentQuestionElapsed = () =>
    questionBaseElapsedRef.current +
    Math.max(
      0,
      Math.floor(
        (Date.now() - questionEnteredAtRef.current) / 1000
      )
    );

  const applySession = (session, indexOverride) => {
    const normalized = normalizeInterviewSession(session);
    if (!normalized) return null;

    const storedAnswers = {};
    normalized.questions.forEach((question, index) => {
      storedAnswers[index] = question.answer || "";
    });

    let index =
      indexOverride ?? normalized.currentQuestionIndex ?? 0;

    // Legacy sessions had no saved index (serialized as 0).
    // If answers already exist, resume at the first unanswered
    // question instead of silently restarting at Q1.
    if (index === 0 && normalized.questions.length > 0) {
      const firstUnanswered = normalized.questions.findIndex(
        (question) => !String(question.answer || "").trim()
      );
      const hasAnswers = normalized.questions.some((question) =>
        String(question.answer || "").trim()
      );
      if (hasAnswers) {
        index =
          firstUnanswered === -1
            ? normalized.questions.length - 1
            : firstUnanswered;
      }
    }

    index = Math.min(
      Math.max(0, index),
      Math.max(0, normalized.questions.length - 1)
    );

    const restored = {
      ...normalized,
      currentQuestionIndex: index,
    };

    interviewRef.current = restored;
    answersRef.current = storedAnswers;
    currentQuestionRef.current = index;
    setInterview(restored);
    setAnswers(storedAnswers);
    setCurrentQuestion(index);
    syncQuestionClock(restored, index);

    if (isActiveInterviewStatus(restored.status)) {
      setActiveSession?.(restored);
    } else {
      clearActiveSession?.(restored.id);
    }

    return restored;
  };

  const persistProgress = async ({
    nextIndex = currentQuestionRef.current,
    answerIndex = currentQuestionRef.current,
    answerValue = answersRef.current[answerIndex] || "",
    resumeStale = false,
  } = {}) => {
    const session = interviewRef.current;
    if (!session || !isActiveInterviewStatus(session.status)) {
      return null;
    }

    const response = await updateInterviewProgress(id, {
      userId,
      currentQuestionIndex: nextIndex,
      questionIndex: answerIndex,
      answer: answerValue,
      questionElapsedSeconds: currentQuestionElapsed(),
      resumeStale,
    });

    const serverSession = normalizeInterviewSession(
      response.interview
    );
    if (serverSession) {
      // Keep the newest local answers; adopt server timer
      // checkpoints/status.
      const merged = {
        ...serverSession,
        currentQuestionIndex: nextIndex,
        questions: serverSession.questions.map(
          (question, index) => ({
            ...question,
            answer:
              answersRef.current[index] ?? question.answer ?? "",
          })
        ),
      };
      interviewRef.current = merged;
      setInterview(merged);
      setActiveSession?.(merged);
      return merged;
    }

    return null;
  };

  const fetchInterview = async () => {
    try {
      const response = await getInterview(id);
      const interviewData =
        response.interview || response.data || response;

      // A draft typed immediately before navigation may exist
      // only in the local mirror; merge it over the server copy.
      const merged = mergeInterviewSession(
        interviewData,
        readInterviewCache(userId)
      );
      const restored = applySession(merged);

      if (
        restored &&
        isActiveInterviewStatus(restored.status) &&
        isStaleInterview(restored)
      ) {
        if (location.state?.resumeConfirmed) {
          // Explicit resume from setup/reminder: checkpoint
          // without counting the >24h away gap in the clock.
          await persistProgress({ resumeStale: true });
        } else {
          setStaleDecisionNeeded(true);
        }
      }
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
          "Unable to load interview."
      );
      toast.error("Failed to load interview.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Restore from the server session document on mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchInterview();
    // Session identity is the route id; auth/context helpers are
    // stable enough for this one-time restore.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Flush the exact resume point when leaving the page/tab.
  // The local mirror is already updated on every keystroke, so
  // even if this request is cut off, the draft survives.
  useEffect(() => {
    const flush = () => {
      const session = interviewRef.current;
      if (
        !session ||
        finishingRef.current ||
        !isActiveInterviewStatus(session.status)
      ) {
        return;
      }

      const index = currentQuestionRef.current;
      updateInterviewProgress(id, {
        userId,
        currentQuestionIndex: index,
        questionIndex: index,
        answer: answersRef.current[index] || "",
        questionElapsedSeconds: currentQuestionElapsed(),
      }).catch(() => {});
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") flush();
    };

    window.addEventListener("beforeunload", flush);
    document.addEventListener(
      "visibilitychange",
      onVisibilityChange
    );

    return () => {
      window.removeEventListener("beforeunload", flush);
      document.removeEventListener(
        "visibilitychange",
        onVisibilityChange
      );
      if (saveTimeout.current) {
        clearTimeout(saveTimeout.current);
      }
      flush();
    };
  }, [id, userId]);

  const questions = useMemo(() => {
    if (!interview) return [];

    return interview.questions || [];
  }, [interview]);

  const totalQuestions = questions.length;

  const current = questions[currentQuestion];

  const autoSaveAnswer = (value, questionIndex) => {
    if (!id) return;

    if (saveTimeout.current) {
      clearTimeout(saveTimeout.current);
    }

    setSaveStatus("Saving...");

    saveTimeout.current = setTimeout(async () => {
      try {
        const response = await saveAnswer(
          id,
          questionIndex,
          value,
          {
            userId,
            currentQuestionIndex: currentQuestionRef.current,
            questionElapsedSeconds: currentQuestionElapsed(),
          }
        );

        const serverSession = normalizeInterviewSession(
          response.interview
        );
        if (serverSession) {
          const merged = {
            ...serverSession,
            currentQuestionIndex: currentQuestionRef.current,
            questions: serverSession.questions.map(
              (question, index) => ({
                ...question,
                answer:
                  answersRef.current[index] ??
                  question.answer ??
                  "",
              })
            ),
          };
          interviewRef.current = merged;
          setInterview(merged);
          setActiveSession?.(merged);
        }

        setSaveStatus("Saved ✓");
      } catch (error) {
        console.error(error);
        setSaveStatus("Failed");
        toast.error("Unable to save answer.");
      }
    }, 800);
  };

  const updateAnswer = (value) => {
    const index = currentQuestionRef.current;
    const nextAnswers = {
      ...answersRef.current,
      [index]: value,
    };
    answersRef.current = nextAnswers;
    setAnswers(nextAnswers);

    // Mirror immediately so navigating away mid-debounce keeps
    // the draft and the floating timer on the right question.
    updateActiveSession?.((current) => {
      if (!current || String(current.id) !== String(id)) {
        return current;
      }
      return {
        ...current,
        currentQuestionIndex: index,
        questions: current.questions.map((question, qIndex) => ({
          ...question,
          answer: nextAnswers[qIndex] ?? question.answer ?? "",
          elapsedSeconds:
            qIndex === index
              ? currentQuestionElapsed()
              : question.elapsedSeconds || 0,
        })),
      };
    });

    autoSaveAnswer(value, index);
  };

  const goToQuestion = async (nextIndex) => {
    const previousIndex = currentQuestionRef.current;

    // Persist old question + new resume point before switching.
    try {
      await persistProgress({
        nextIndex,
        answerIndex: previousIndex,
      });
    } catch {
      // Local mirror already has the draft/index; switching
      // should not trap the user on a network failure.
      updateActiveSession?.((current) =>
        current && String(current.id) === String(id)
          ? { ...current, currentQuestionIndex: nextIndex }
          : current
      );
    }

    currentQuestionRef.current = nextIndex;
    setCurrentQuestion(nextIndex);
    syncQuestionClock(interviewRef.current, nextIndex);
  };

  const nextQuestion = () => {
    const currentAnswer =
      answersRef.current[currentQuestionRef.current]?.trim();

    if (!currentAnswer) {
      toast.error(
        "Please answer this question before continuing."
      );
      return;
    }

    if (currentQuestionRef.current >= totalQuestions - 1) return;
    goToQuestion(currentQuestionRef.current + 1);
  };

  const previousQuestion = () => {
    if (currentQuestionRef.current <= 0) return;
    goToQuestion(currentQuestionRef.current - 1);
  };

  const handleAbandon = async () => {
    if (
      !window.confirm(
        "Abandon this interview? Your answers will stay saved, but it will no longer resume or count as completed."
      )
    ) {
      return;
    }

    try {
      setAbandoning(true);
      finishingRef.current = true;
      if (saveTimeout.current) {
        clearTimeout(saveTimeout.current);
      }
      await abandonInterview(id, userId);
      clearActiveSession?.(id);
      toast.success("Interview abandoned.");
      navigate("/interviews");
    } catch (err) {
      finishingRef.current = false;
      toast.error(
        err.response?.data?.message ||
          "Could not abandon the interview."
      );
    } finally {
      setAbandoning(false);
    }
  };

  const handleResumeStale = async () => {
    try {
      setAbandoning(true);
      await persistProgress({ resumeStale: true });
      setStaleDecisionNeeded(false);
      syncQuestionClock(
        interviewRef.current,
        currentQuestionRef.current
      );
      toast.success("Interview resumed.");
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Could not resume the interview."
      );
    } finally {
      setAbandoning(false);
    }
  };

  const finishInterview = async () => {
    const currentAnswer =
      answersRef.current[currentQuestionRef.current]?.trim();

    if (!currentAnswer) {
      toast.error(
        "Please answer this question before finishing."
      );
      return;
    }

    try {
      setEvaluating(true);
      finishingRef.current = true;

      if (saveTimeout.current) {
        clearTimeout(saveTimeout.current);
      }

      // The final answer must land before evaluation, even if
      // its autosave debounce had not fired yet.
      await persistProgress();

      toast.loading("AI is evaluating your interview...", {
        id: "evaluation",
      });

      const response = await evaluateInterview(id);

      clearActiveSession?.(id);
      toast.success("Interview evaluated successfully!", {
        id: "evaluation",
      });

      navigate(`/interview/result/${id}`, {
        state: {
          evaluation: response.evaluation,
        },
      });
    } catch (err) {
      finishingRef.current = false;
      console.error(err);
      toast.error(
        err.response?.data?.message ||
          "Failed to evaluate interview.",
        {
          id: "evaluation",
        }
      );
    } finally {
      setEvaluating(false);
    }
  };

    if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <div className="text-center">

          <div className="mx-auto mb-6 h-16 w-16 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />

          <h2 className="font-display text-2xl font-bold text-white">
            Preparing Interview...
          </h2>

          <p className="mt-3 text-slate-400">
            AI is loading your interview session.
          </p>

        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-6">

        <div className="rounded-2xl border border-red-500/30 bg-white/[0.03] p-10 text-center">

          <h2 className="mb-4 font-display text-3xl font-bold text-red-400">
            Something went wrong
          </h2>

          <p className="mb-8 text-slate-300">
            {error}
          </p>

          <button
            onClick={() => navigate("/interviews")}
            className="rounded-xl bg-blue-600 px-8 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Back
          </button>

        </div>

      </div>
    );
  }

  if (interview?.status === "abandoned") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-6">
        <div className="glass-card max-w-lg p-10 text-center">
          <h2 className="font-display text-3xl font-bold text-white">
            Interview abandoned
          </h2>
          <p className="mt-3 text-slate-400">
            This session was discarded and will not resume. Start
            a fresh interview whenever you're ready.
          </p>
          <button
            onClick={() => navigate("/interviews")}
            className="mt-8 rounded-xl bg-blue-600 px-8 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Start a new interview
          </button>
        </div>
      </div>
    );
  }

  if (staleDecisionNeeded && interview) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-6">
        <div className="glass-card max-w-lg p-10 text-center">
          <h2 className="font-display text-3xl font-bold text-white">
            Resume this interview?
          </h2>
          <p className="mt-3 leading-7 text-slate-400">
            Your {interview.company} · {interview.role} interview
            has been paused for over 24 hours at question{" "}
            {currentQuestion + 1} of {totalQuestions}. Your saved
            answers are still here. Resume it, or discard it and
            start fresh.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              onClick={handleResumeStale}
              disabled={abandoning}
              className="rounded-xl bg-blue-600 px-8 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
            >
              Resume interview
            </button>
            <button
              onClick={handleAbandon}
              disabled={abandoning}
              className="rounded-xl border border-red-500/40 px-8 py-3 font-semibold text-red-300 transition hover:bg-red-500/10 disabled:opacity-50"
            >
              Discard interview
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 px-5 py-8">

      <div className="mx-auto max-w-6xl">

        {/* Header */}

        <div className="mb-8 glass-card p-6">

          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

            <div>

              <h1 className="font-display text-3xl font-bold text-white">
                {interview.company}
              </h1>

              <p className="mt-2 text-slate-400">
                {interview.role}
              </p>

            </div>

            <div className="flex items-center gap-5">

              <div className="rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2">

                <p className="micro-label">
                  Auto Save
                </p>

                <p
                  className={`font-semibold ${
                    saveStatus === "Saving..."
                      ? "text-yellow-400"
                      : saveStatus === "Failed"
                      ? "text-red-400"
                      : "text-green-400"
                  }`}
                >
                  {saveStatus}
                </p>

              </div>

              <Timer session={interview} />

              {isActiveInterviewStatus(interview.status) && (
                <button
                  type="button"
                  onClick={handleAbandon}
                  disabled={abandoning || evaluating}
                  className="rounded-xl border border-red-500/40 px-4 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {abandoning ? "Abandoning..." : "Abandon"}
                </button>
              )}

            </div>

          </div>

        </div>

        {/* Progress */}

        <div className="mb-8">

          <div className="mb-3 flex items-center justify-between">

            <h2 className="font-display text-lg font-semibold text-white">
              Interview Progress
            </h2>

            <span className="font-mono text-sm text-slate-400">

              {Math.round(
                ((currentQuestion + 1) / totalQuestions) * 100
              )}
              %

            </span>

          </div>

          <ProgressBar
            current={currentQuestion + 1}
            total={totalQuestions}
          />

        </div>

        {/* Question */}

        <div className="mb-8 transition-all duration-300">

          <QuestionCard
            question={current?.question}
          />

        </div>

        {/* Answer */}

        <div className="mb-10 glass-card p-6">

          <div className="mb-5 flex items-center justify-between">

            <h2 className="font-display text-xl font-semibold text-white">
              Your Answer
            </h2>

            <div className="flex items-center gap-3">
              <QuestionElapsed
                baseSeconds={questionBaseElapsed}
                enteredAt={questionEnteredAt}
              />
              <span className="rounded-full bg-blue-600/20 px-3 py-1 text-sm text-blue-400">
                Question {currentQuestion + 1}
              </span>
            </div>

          </div>

          <AnswerBox
            value={answers[currentQuestion] || ""}
            onChange={updateAnswer}
          />

        </div>

        {/* Interview Info */}

        <div className="mb-10 grid gap-5 md:grid-cols-4">

          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">

            <p className="micro-label">
              Company
            </p>

            <h3 className="mt-2 font-display text-lg font-semibold text-white">
              {interview.company}
            </h3>

          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">

            <p className="micro-label">
              Role
            </p>

            <h3 className="mt-2 font-display text-lg font-semibold text-white">
              {interview.role}
            </h3>

          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">

            <p className="micro-label">
              Difficulty
            </p>

            <h3 className="mt-2 font-display text-lg font-semibold text-white">
              {interview.difficulty}
            </h3>

          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">

            <p className="micro-label">
              Questions
            </p>

            <h3 className="mt-2 font-display text-lg font-semibold text-white">
              {totalQuestions}
            </h3>

          </div>

        </div>

        {/* Navigation */}

        <div className="flex flex-col gap-4 sm:flex-row sm:justify-between">

          <button
            onClick={previousQuestion}
            disabled={currentQuestion === 0}
            className="rounded-xl border border-slate-700 px-8 py-4 font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            ← Previous
          </button>

          {currentQuestion === totalQuestions - 1 ? (

            <button
  onClick={finishInterview}
  disabled={evaluating}
  className="rounded-xl bg-green-600 px-10 py-4 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
>
  {evaluating
    ? "Evaluating..."
    : "Finish Interview ✓"}
</button>

          ) : (

            <button
              onClick={nextQuestion}
              className="rounded-xl bg-blue-600 px-10 py-4 font-semibold text-white transition hover:bg-blue-700"
            >
              Next Question →
            </button>

          )}

        </div>

      </div>

          </div>
  );
};

export default InterviewSession;