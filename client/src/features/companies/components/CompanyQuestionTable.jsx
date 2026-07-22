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

const CompanyQuestionTable = ({ questions }) => {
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
    <div className="rounded-3xl border border-slate-800 bg-slate-900">

      {/* Header */}

      <div className="border-b border-slate-800 p-6">

        <h2 className="text-2xl font-bold text-white">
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
            className="w-full rounded-xl border border-slate-700 bg-slate-950 py-3 pl-11 pr-4 text-white outline-none"
          />

        </div>

      </div>

      {/* Table */}

      <table className="w-full">

        <thead>

          <tr className="border-b border-slate-800 text-left text-slate-400">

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
              className="border-b border-slate-800 transition hover:bg-slate-800/40"
            >

              <td className="p-5 font-medium text-white">

                {question.title}

              </td>

              <td>

                <span
                  className={`font-semibold ${difficultyColor[question.difficulty]}`}
                >
                  {question.difficulty}
                </span>

              </td>

              <td>

                <span className="rounded-full bg-slate-800 px-3 py-1 text-sm text-slate-300">

                  {question.topic}

                </span>

              </td>

              <td className="pr-5 text-right">

                <button
                  onClick={() =>
                    navigate(`/workspace/${question.id}`)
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