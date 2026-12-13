import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { useAuth } from "@/context/AuthContext";
import {
  abandonInterview,
  createInterview,
} from "@/api/interview.api";
import { useInterviewSession } from "../context/InterviewSessionContext.js";
import {
  formatElapsed,
  interviewElapsedSeconds,
} from "../utils/interviewSession";
import { PlayCircle, RotateCcw, Trash2 } from "lucide-react";

import companies from "../data/companies";
import roles from "../data/roles";
import interviewTypes from "../data/interviewTypes";

import CompanyCard from "../components/CompanyCard";
import AILoader from "../components/AILoader";

const InterviewSetup = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const {
    activeSession,
    isStale,
    setActiveSession,
    clearActiveSession,
    refreshActiveSession,
  } = useInterviewSession() || {};

  const [selectedCompany, setSelectedCompany] = useState(null);
  const [role, setRole] = useState("");
  const [difficulty, setDifficulty] = useState("Easy");
  // The HR question bank links here with a preselected type.
  const [type, setType] = useState(
    interviewTypes.includes(location.state?.type)
      ? location.state.type
      : ""
  );

  const [experience, setExperience] = useState("Fresher");
  const [questionCount, setQuestionCount] = useState(10);

  const [loading, setLoading] = useState(false);
  const [discarding, setDiscarding] = useState(false);

  const handleDiscardActive = async () => {
    if (!activeSession) return;
    if (
      !window.confirm(
        "Discard the unfinished interview? It will no longer resume."
      )
    ) {
      return;
    }

    try {
      setDiscarding(true);
      await abandonInterview(
        activeSession.id,
        user?._id || user?.id
      );
      clearActiveSession?.(activeSession.id);
      toast.success("Unfinished interview discarded.");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Could not discard the interview."
      );
    } finally {
      setDiscarding(false);
    }
  };

  const handleContinue = async () => {
    if (!selectedCompany) {
      toast.error("Please select a company.");
      return;
    }

    if (!role) {
      toast.error("Please select a role.");
      return;
    }

    if (!type) {
      toast.error("Please select an interview type.");
      return;
    }

    if (
      activeSession &&
      !window.confirm(
        "You have an unfinished interview. Starting a new one will abandon it. Continue?"
      )
    ) {
      return;
    }

    try {
      setLoading(true);
      console.log("Logged in user:", user);

      console.log("Sending payload:", {
        userId: user?._id,
        company: selectedCompany,
        role,
        experience,
        difficulty,
        type,
        questionCount,
      });
      const response = await createInterview({
        userId: user._id || user.id,
        company: selectedCompany,
        role,
        experience,
        difficulty,
        type,
        questionCount,
      });

      if (response.interview) {
        setActiveSession?.(response.interview);
      } else {
        refreshActiveSession?.();
      }

      toast.success("Interview Created!");

      navigate(`/interview/${response.interviewId}`);
    } catch (error) {
      console.error(error);

      toast.error(
        error.response?.data?.message ||
        "Failed to create interview."
      );
    } finally {
      setLoading(false);
    }
  };
if (loading) {
  return <AILoader />;
}
  return (
    <div className="min-h-screen bg-slate-950 px-6 py-10">
      <div className="mx-auto max-w-7xl">
        <h1 className="font-display text-4xl font-bold text-white">
          Start AI Interview
        </h1>

        <p className="mt-2 text-slate-400">
          Configure your interview before starting.
        </p>

        {activeSession && (
          <div className="glass-card mt-8 flex flex-wrap items-center gap-4 border-cyan-500/25 px-6 py-5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-cyan-500/10">
              <RotateCcw size={22} className="text-cyan-300" />
            </div>
            <div className="min-w-64 flex-1">
              <h2 className="font-display text-lg font-bold text-white">
                {isStale
                  ? "Unfinished interview waiting"
                  : "Interview in progress"}
              </h2>
              <p className="mt-1 text-sm leading-6 text-slate-400">
                {activeSession.company} · {activeSession.role} —
                question {(activeSession.currentQuestionIndex || 0) + 1}{" "}
                of {activeSession.totalQuestions || "?"} ·{" "}
                {formatElapsed(
                  isStale
                    ? activeSession.elapsedSeconds || 0
                    : interviewElapsedSeconds(activeSession)
                )}{" "}
                elapsed.{" "}
                {isStale
                  ? "It has been paused over 24 hours; resume it or discard it."
                  : "Your answers are saved exactly where you left them."}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                navigate(`/interview/${activeSession.id}`, {
                  state: { resumeConfirmed: true },
                })
              }
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
            >
              <PlayCircle size={18} />
              Resume interview
            </button>
            <button
              type="button"
              onClick={handleDiscardActive}
              disabled={discarding}
              className="flex items-center gap-2 rounded-xl border border-red-500/40 px-5 py-3 font-semibold text-red-300 transition hover:bg-red-500/10 disabled:opacity-50"
            >
              <Trash2 size={17} />
              {discarding ? "Discarding..." : "Discard"}
            </button>
          </div>
        )}

        {/* Companies */}

        <h2 className="mt-10 mb-5 font-display text-xl font-semibold text-white">
          Select Company
        </h2>

        <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
          {companies.map((company) => (
            <CompanyCard
              key={company.id}
              company={company}
              selected={selectedCompany === company.name}
              onClick={() => setSelectedCompany(company.name)}
            />
          ))}
        </div>

        {/* Settings */}

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">

          <div>
            <label className="mb-2 block text-slate-300">
              Role
            </label>

            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/[0.03] p-4 text-white outline-none"
            >
              <option value="">Select Role</option>

              {roles.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-slate-300">
              Experience
            </label>

            <select
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/[0.03] p-4 text-white outline-none"
            >
              <option>Fresher</option>
              <option>0-1 Years</option>
              <option>1-3 Years</option>
              <option>3-5 Years</option>
              <option>5+ Years</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-slate-300">
              Difficulty
            </label>

            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/[0.03] p-4 text-white outline-none"
            >
              <option>Easy</option>
              <option>Medium</option>
              <option>Hard</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-slate-300">
              Interview Type
            </label>

            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/[0.03] p-4 text-white outline-none"
            >
              <option value="">Select Type</option>

              {interviewTypes.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-slate-300">
              Questions
            </label>

            <select
              value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value))}
              className="w-full rounded-xl border border-white/10 bg-white/[0.03] p-4 text-white outline-none"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={15}>15</option>
              <option value={20}>20</option>
            </select>
          </div>

          <div className="flex items-end">
            <div className="w-full rounded-xl border border-blue-600 bg-blue-600/10 p-4">
              <p className="text-sm text-slate-300">
                Estimated Time
              </p>

              <h3 className="mt-1 font-display text-2xl font-bold text-white">
                {questionCount * 2} Minutes
              </h3>
            </div>
          </div>

        </div>

        <div className="mt-10 flex justify-end">

          <button
            onClick={handleContinue}
            disabled={loading}
            className="group relative overflow-hidden rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-10 py-4 text-lg font-semibold text-white shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-blue-500/40 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="relative z-10">
              Start AI Interview →
            </span>

            <span className="absolute inset-0 translate-x-[-100%] bg-white/20 transition-transform duration-700 group-hover:translate-x-[100%]" />
          </button>

        </div>

      </div>
    </div>
  );
};

export default InterviewSetup;