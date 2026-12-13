import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ChevronDown,
  FileText,
  AlertTriangle,
  PlayCircle,
  Lightbulb,
  Briefcase,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { generateResumePrep } from "@/services/resumeInterviewService";
import { createInterview } from "@/api/interview.api";
import AILoader from "@/features/interview/components/AILoader";
import { useInterviewSession } from "@/features/interview/context/InterviewSessionContext.js";

const CATEGORIES = ["Project", "Technical", "HR"];

const ResumeInterviewPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { activeSession, setActiveSession } =
    useInterviewSession() || {};
  const [prep, setPrep] = useState(null);
  const [resumeName, setResumeName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState(null);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    const userId = user?._id || user?.id;
    if (!userId) return;

    generateResumePrep(userId)
      .then((data) => {
        setPrep(data.prep);
        setResumeName(data.resumeName || "");
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [user?._id, user?.id]);

  // Starts a real mock interview using exactly the questions the
  // AI built from the resume. The session and evaluation work
  // exactly like a normal interview.
  const startMockInterview = async () => {
    const userId = user?._id || user?.id;
    if (!userId || !prep?.questions?.length || starting) return;

    if (
      activeSession &&
      !window.confirm(
        "You have an unfinished interview. Starting this one will abandon it. Continue?"
      )
    ) {
      return;
    }

    setStarting(true);

    try {
      const response = await createInterview({
        userId,
        company: "Resume-Based",
        role: "Software Developer",
        experience: "Fresher",
        difficulty: "Medium",
        type: "Mixed",
        questions: prep.questions.map((item) => item.question),
      });

      if (response.interview) {
        setActiveSession?.(response.interview);
      }
      toast.success("Interview created!");
      navigate(`/interview/${response.interviewId}`);
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Failed to create interview."
      );
    } finally {
      setStarting(false);
    }
  };

  if (loading) {
    return <AILoader />;
  }

  if (error || !prep) {
    return (
      <div className="space-y-10">
        <div className="rounded-3xl bg-linear-to-r from-blue-600 via-indigo-600 to-purple-700 p-10">
          <h1 className="font-display text-4xl font-bold text-white">
            Resume-Based Interview Questions
          </h1>

          <p className="mt-3 max-w-2xl text-slate-200">
            Questions built from your own resume — your projects,
            your skills, your experience.
          </p>
        </div>

        <div className="glass-card py-20 text-center">
          <FileText size={40} className="mx-auto text-slate-500" />

          <h3 className="mt-4 text-xl font-semibold text-white">
            No resume found
          </h3>

          <p className="mx-auto mt-2 max-w-md text-slate-400">
            {error ||
              "Upload your resume first, then come back here and the AI will build your questions from it."}
          </p>

          <button
            onClick={() => navigate("/dashboard")}
            className="mt-6 rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white transition hover:bg-violet-700"
          >
            Go to Dashboard to upload
          </button>
        </div>
      </div>
    );
  }

  const questionsByCategory = (category) =>
    (prep.questions || []).filter((item) => item.category === category);

  return (
    <div className="space-y-10">
      {/* Hero */}

      <div className="rounded-3xl bg-linear-to-r from-blue-600 via-indigo-600 to-purple-700 p-10">
        <h1 className="font-display text-4xl font-bold text-white">
          Resume-Based Interview Questions
        </h1>

        <p className="mt-3 max-w-2xl text-slate-200">
          Built from {resumeName ? `your resume (${resumeName})` : "your resume"} — your projects, your skills, your experience.
        </p>

        <button
          onClick={startMockInterview}
          disabled={starting}
          className="mt-6 flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-indigo-700 transition hover:bg-slate-100 disabled:opacity-50"
        >
          <PlayCircle size={20} />
          {starting ? "Creating interview..." : "Start mock interview with these questions"}
        </button>
      </div>

      {/* Skills */}

      {prep.skills?.length > 0 && (
        <div className="glass-card p-6">
          <h2 className="font-display text-xl font-bold text-white">
            Skills found in your resume
          </h2>

          <div className="mt-4 flex flex-wrap gap-2">
            {prep.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-full bg-emerald-500/10 px-4 py-1.5 text-sm font-medium text-emerald-400"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Projects */}

      {prep.projects?.length > 0 && (
        <div>
          <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
            <Briefcase className="text-blue-400" />
            Your projects
          </h2>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {prep.projects.map((project, index) => (
              <div
                key={index}
                className="glass-card glass-card-hover p-6"
              >
                <h3 className="font-display text-lg font-bold text-white">
                  {project.name}
                </h3>

                <p className="mt-2 leading-7 text-slate-300">
                  {project.description}
                </p>

                {project.technologies?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-400"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Weak areas */}

      {prep.weakAreas?.length > 0 && (
        <div className="rounded-3xl border border-amber-500/30 bg-amber-500/5 p-6">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-white">
            <AlertTriangle className="text-amber-400" />
            Weak areas to work on
          </h2>

          <ul className="mt-4 space-y-2">
            {prep.weakAreas.map((area, index) => (
              <li key={index} className="leading-7 text-slate-300">
                • {area}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Questions by category */}

      {CATEGORIES.map((category) => {
        const questions = questionsByCategory(category);
        if (questions.length === 0) return null;

        return (
          <div key={category}>
            <h2 className="font-display text-2xl font-bold text-white">
              {category === "Project" && "Project questions"}
              {category === "Technical" && "Technical questions"}
              {category === "HR" && "HR questions"}
            </h2>

            <div className="mt-4 space-y-4">
              {questions.map((item, index) => {
                const id = `${category}-${index}`;
                const open = openId === id;

                return (
                  <div
                    key={id}
                    className="glass-card glass-card-hover"
                  >
                    <button
                      onClick={() => setOpenId(open ? null : id)}
                      className="flex w-full items-center justify-between gap-4 p-6 text-left"
                    >
                      <div>
                        <span className="rounded-full bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-400">
                          Based on: {item.basedOn}
                        </span>

                        <h3 className="mt-3 font-display text-xl font-bold text-white">
                          {item.question}
                        </h3>
                      </div>

                      <ChevronDown
                        size={22}
                        className={`shrink-0 text-slate-400 transition-transform ${
                          open ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {open && item.tip && (
                      <div className="flex items-start gap-4 border-t border-slate-800 p-6">
                        <Lightbulb
                          size={20}
                          className="mt-1 shrink-0 text-yellow-400"
                        />

                        <p className="leading-7 text-slate-300">
                          <span className="font-semibold text-white">
                            Tip:{" "}
                          </span>
                          {item.tip}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Practice CTA */}

      <div className="glass-card p-8 text-center">
        <h2 className="font-display text-2xl font-bold text-white">
          Ready to practice?
        </h2>

        <p className="mx-auto mt-2 max-w-lg text-slate-400">
          Take a mock interview with exactly these questions and get
          scored on your answers, like a real interview.
        </p>

        <button
          onClick={startMockInterview}
          disabled={starting}
          className="mx-auto mt-6 flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white transition hover:bg-violet-700 disabled:opacity-50"
        >
          <PlayCircle size={20} />
          {starting ? "Creating interview..." : "Start mock interview"}
        </button>
      </div>
    </div>
  );
};

export default ResumeInterviewPage;
