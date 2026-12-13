import { ArrowLeft, Play, Send, Sparkles } from "lucide-react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import sampleProblems from "../data/sampleProblems";
import { runCode } from "@/services/codeRunner";
import { saveProgress } from "@/services/progressService";

const WorkspaceNavbar = () => {
  const { id } = useParams();

  const navigate = useNavigate();
  const location = useLocation();

  const problem = sampleProblems[id];
  const handleRun = async () => {
    try {
      window.dispatchEvent(
        new CustomEvent("console-output", {
          detail: "Running...",
        })
      );

      const result = await runCode(
        window.editorState.getLanguage(),
        window.editorState.getCode()
      );

      window.dispatchEvent(
        new CustomEvent("console-output", {
          detail: result.output,
        })
      );

    } catch (err) {
      window.dispatchEvent(
        new CustomEvent("console-output", {
          detail: err.message,
        })
      );
    }
  };
  const handleSubmit = async () => {
    try {
      window.dispatchEvent(
        new CustomEvent("console-output", {
          detail: "Submitting...",
        })
      );

      // Run the user's code first
      const result = await runCode(
        window.editorState.getLanguage(),
        window.editorState.getCode()
      );

      // Save progress
      await saveProgress({
        problemId: problem.id,
        title: problem.title,
        topic: problem.topic,
        difficulty: problem.difficulty,
        // Company attribution: the company page the user came
        // from (Company Packs progress), else the problem's
        // first tagged company, else General.
        company:
          location.state?.company ||
          problem.companies?.[0] ||
          problem.company ||
          "General",
        language: window.editorState.getLanguage(),
      });

      window.dispatchEvent(
        new CustomEvent("console-output", {
          detail:
            result.output +
            "\n\n✅ Problem Submitted Successfully!",
        })
      );
    } catch (err) {
      window.dispatchEvent(
        new CustomEvent("console-output", {
          detail: err.message,
        })
      );
    }
  };
  return (
    <div className="flex h-18 items-center justify-between border-b border-white/10 bg-slate-950 px-8">

      <div className="flex items-center gap-4">

        <button
          onClick={() => navigate(-1)}
          className="rounded-lg bg-white/[0.06] p-2 hover:bg-white/10"
        >
          <ArrowLeft size={20} />
        </button>

        <div>

          <h1 className="font-display text-xl font-bold">

            {problem?.title}

          </h1>

          <p className="text-sm text-slate-400">

            {problem?.topic} • {problem?.difficulty}
          </p>

        </div>

      </div>

      <div className="flex gap-3">

        {/* <button className="rounded-xl border border-slate-700 px-5 py-2">

          <Sparkles size={18} className="inline mr-2" />

          AI Hint

        </button> */}

        <button
          onClick={handleRun}
          className="rounded-xl bg-blue-600 px-5 py-2"
        >
          <Play size={18} className="inline mr-2" />
          Run
        </button>

        <button
          onClick={handleSubmit}
          className="rounded-xl bg-emerald-600 px-5 py-2"
        >
          <Send size={18} className="inline mr-2" />

          Submit

        </button>

      </div>

    </div>
  );
};

export default WorkspaceNavbar;