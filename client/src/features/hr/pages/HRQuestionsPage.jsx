import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  ChevronDown,
  MessageSquare,
  Target,
  Lightbulb,
  Quote,
  PlayCircle,
} from "lucide-react";
import hrQuestions, { HR_CATEGORIES } from "../data/hrQuestions";

const HRQuestionsPage = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [openId, setOpenId] = useState(null);

  const filtered = useMemo(() => {
    return hrQuestions.filter((item) => {
      const matchesSearch =
        item.question.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All" ? true : item.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [search, category]);

  // Opens interview setup with the HR type already selected, so the
  // user can practice this kind of question in a real mock interview.
  const practiceHR = () => {
    navigate("/interviews", { state: { type: "HR" } });
  };

  return (
    <div className="space-y-10">
      {/* Hero */}

      <div className="rounded-3xl bg-linear-to-r from-blue-600 via-indigo-600 to-purple-700 p-10">
        <h1 className="font-display text-4xl font-bold text-white">
          HR & Behavioral Questions
        </h1>

        <p className="mt-3 max-w-2xl text-slate-200">
          The non-technical half of placements. Every question explains
          what the interviewer is really checking, how to structure
          your answer, and a sample you can adapt to your own story.
        </p>
      </div>

      {/* Search */}

      <div className="relative w-full max-w-xl">
        <Search
          className="absolute left-4 top-3.5 text-slate-500"
          size={18}
        />

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search questions..."
          className="w-full rounded-xl border border-slate-700 bg-slate-900 py-3 pl-11 pr-4 text-white outline-none focus:border-violet-500"
        />
      </div>

      {/* Categories */}

      <div className="flex flex-wrap gap-3">
        {HR_CATEGORIES.map((item) => (
          <button
            key={item}
            onClick={() => setCategory(item)}
            className={`rounded-xl px-5 py-2 transition ${
              category === item
                ? "bg-violet-600 text-white"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <p className="text-slate-400">
        {filtered.length} question{filtered.length === 1 ? "" : "s"}
      </p>

      {/* Questions */}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 py-20 text-center">
          <h3 className="text-xl font-semibold text-white">
            No questions found
          </h3>

          <p className="mt-2 text-slate-400">
            Try a different search or category.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const open = openId === item.id;

            return (
              <div
                key={item.id}
                className="rounded-3xl border border-slate-800 bg-slate-900"
              >
                <button
                  onClick={() => setOpenId(open ? null : item.id)}
                  className="flex w-full items-center justify-between gap-4 p-6 text-left"
                >
                  <div>
                    <span className="rounded-full bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-400">
                      {item.category}
                    </span>

                    <h3 className="mt-3 text-xl font-bold text-white">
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

                {open && (
                  <div className="space-y-6 border-t border-slate-800 p-6">
                    <div className="flex gap-4">
                      <Target
                        size={20}
                        className="mt-1 shrink-0 text-blue-400"
                      />

                      <div>
                        <h4 className="font-semibold text-white">
                          What they&apos;re really checking
                        </h4>

                        <p className="mt-1 leading-7 text-slate-300">
                          {item.intent}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <Lightbulb
                        size={20}
                        className="mt-1 shrink-0 text-yellow-400"
                      />

                      <div>
                        <h4 className="font-semibold text-white">
                          How to structure it
                        </h4>

                        <p className="mt-1 leading-7 text-slate-300">
                          {item.framework}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <Quote
                        size={20}
                        className="mt-1 shrink-0 text-emerald-400"
                      />

                      <div>
                        <h4 className="font-semibold text-white">
                          Sample answer
                        </h4>

                        <p className="mt-1 leading-7 text-slate-300">
                          {item.sampleAnswer}
                        </p>

                        <p className="mt-3 text-sm text-slate-500">
                          Adapt the details to your own story — don&apos;t
                          memorize it word for word.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-4 rounded-2xl bg-slate-950 p-5">
                      <MessageSquare
                        size={20}
                        className="mt-0.5 shrink-0 text-violet-400"
                      />

                      <p className="leading-7 text-slate-300">
                        <span className="font-semibold text-white">
                          Tip:{" "}
                        </span>
                        {item.tip}
                      </p>
                    </div>

                    <button
                      onClick={practiceHR}
                      className="flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white transition hover:bg-violet-700"
                    >
                      <PlayCircle size={20} />
                      Practice in a mock interview
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default HRQuestionsPage;
