import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";

import {
  getInterview,
  saveAnswer,
  evaluateInterview,
} from "@/api/interview.api";

import ProgressBar from "../components/ProgressBar";
import QuestionCard from "../components/QuestionCard";
import AnswerBox from "../components/AnswerBox";
import Timer from "../components/Timer";

const InterviewSession = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const saveTimeout = useRef(null);

  const [loading, setLoading] = useState(true);

  const [interview, setInterview] = useState(null);

  const [currentQuestion, setCurrentQuestion] = useState(0);

  const [answers, setAnswers] = useState({});

  const [error, setError] = useState("");

  const [saveStatus, setSaveStatus] = useState("Saved");

  const [evaluating, setEvaluating] = useState(false);

  useEffect(() => {
    fetchInterview();
  }, []);

useEffect(() => {
  return () => {
    if (saveTimeout.current) {
      clearTimeout(saveTimeout.current);
    }
  };
}, []);
  const fetchInterview = async () => {
    try {
      setLoading(true);

      const response = await getInterview(id);

      const interviewData =
        response.interview ||
        response.data ||
        response;

      setInterview(interviewData);

      if (interviewData.questions) {
        const storedAnswers = {};

        interviewData.questions.forEach((question, index) => {
          storedAnswers[index] = question.answer || "";
        });

        setAnswers(storedAnswers);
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

  const questions = useMemo(() => {
    if (!interview) return [];

    return interview.questions || [];
  }, [interview]);

  const totalQuestions = questions.length;

  const current = questions[currentQuestion];

  const autoSaveAnswer = (value) => {
    if (!id) return;

    if (saveTimeout.current) {
      clearTimeout(saveTimeout.current);
    }

    setSaveStatus("Saving...");

    saveTimeout.current = setTimeout(async () => {
      try {
        await saveAnswer(
          id,
          currentQuestion,
          value
        );

        setSaveStatus("Saved ✓");
      } catch (error) {
        console.error(error);

        setSaveStatus("Failed");

        toast.error("Unable to save answer.");
      }
    }, 1500);
  };

  const updateAnswer = (value) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion]: value,
    }));

    autoSaveAnswer(value);
  };

const nextQuestion = () => {
  const currentAnswer = answers[currentQuestion]?.trim();

  if (!currentAnswer) {
    toast.error("Please answer this question before continuing.");
    return;
  }

  if (currentQuestion >= totalQuestions - 1) return;

  setCurrentQuestion((prev) => prev + 1);
};

const previousQuestion = () => {
  if (currentQuestion <= 0) return;

  setCurrentQuestion((prev) => prev - 1);
};

const finishInterview = async () => {
  const currentAnswer = answers[currentQuestion]?.trim();

  if (!currentAnswer) {
    toast.error("Please answer this question before finishing.");
    return;
  }

  try {
    setEvaluating(true);

    toast.loading("AI is evaluating your interview...", {
      id: "evaluation",
    });

    const response = await evaluateInterview(id);

    toast.success("Interview evaluated successfully!", {
      id: "evaluation",
    });

    navigate(`/interview/result/${id}`, {
      state: {
        evaluation: response.evaluation,
      },
    });
  } catch (err) {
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
            onClick={() => navigate("/interview/setup")}
            className="rounded-xl bg-blue-600 px-8 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Back
          </button>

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

              <Timer />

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

            <span className="rounded-full bg-blue-600/20 px-3 py-1 text-sm text-blue-400">

              Question {currentQuestion + 1}

            </span>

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