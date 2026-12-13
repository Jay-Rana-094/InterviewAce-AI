import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  ArrowRight,
} from "lucide-react";

const difficultyColor = {
  Easy: "text-green-400",
  Medium: "text-yellow-400",
  Hard: "text-red-400",
};

const CompanyQuestionTable = ({ questions, company }) => {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    return questions.filter((q) =>
      q.title
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [questions, search]);

  return (
    <div className="glass-card">

      {/* Header */}

      <div className="border-b border-white/10 p-6">

        <h2 className="font-display text-2xl font-bold text-white">
          Interview Questions
        </h2>

        <div className="relative mt-5">

          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
          />

          <input
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            placeholder="Search question..."
            className="w-full rounded-xl border border-white/10 bg-white/[0.03] py-3 pl-11 pr-4 text-white outline-none"
          />

        </div>

      </div>

      {/* Table */}

      <table className="w-full">

        <thead>

          <tr className="border-b border-white/10 text-left text-slate-400">

            <th className="p-5">Question</th>

            <th>Difficulty</th>

            <th>Topic</th>

            <th></th>

          </tr>

        </thead>

        <tbody>

          {filtered.map((question) => (

            <tr
              key={question.id}
              className="border-b border-white/10 transition hover:bg-white/[0.03]"
            >

              <td className="p-5 font-medium text-white">

                {question.title}

              </td>

              <td>

                <span
                  className={`font-mono font-semibold ${difficultyColor[question.difficulty]}`}
                >
                  {question.difficulty}
                </span>

              </td>

              <td>

                <span className="rounded-full bg-white/[0.05] px-3 py-1 text-sm text-slate-300">

                  {question.topic}

                </span>

              </td>

              <td className="pr-5 text-right">

                <button
                  onClick={() =>
                    // Carry the company into the workspace so a
                    // solve here is attributed to this company
                    // (Company Packs progress reads that tag).
                    navigate(`/workspace/${question.id}`, {
                      state: { company },
                    })
                  }
                  className="rounded-xl bg-blue-600 px-5 py-2 font-semibold transition hover:bg-blue-700"
                >
                  Solve

                  <ArrowRight
                    size={16}
                    className="ml-2 inline"
                  />

                </button>

              </td>

            </tr>

          ))}

        </tbody>

      </table>

    </div>
  );
};

export default CompanyQuestionTable;