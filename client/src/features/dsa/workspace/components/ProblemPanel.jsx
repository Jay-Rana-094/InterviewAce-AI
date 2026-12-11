import { useParams } from "react-router-dom";
import sampleProblems from "../data/sampleProblems";

const difficultyColors = {
  Easy: "bg-green-500/20 text-green-400",
  Medium: "bg-yellow-500/20 text-yellow-400",
  Hard: "bg-red-500/20 text-red-400",
};

const ProblemPanel = () => {
  const { id } = useParams();

  const problem = sampleProblems[id];

  if (!problem) {
    return (
      <div className="flex h-full items-center justify-center text-slate-400">
        Problem not found.
      </div>
    );
  }

  return (
    <div className="max-h-screen overflow-y-auto p-8">

      {/* Difficulty */}

      <span
        className={`rounded-full px-3 py-1 ${
          difficultyColors[problem.difficulty]
        }`}
      >
        {problem.difficulty}
      </span>

      {/* Title */}

      <h1 className="mt-5 font-display text-4xl font-bold">
        {problem.title}
      </h1>

      {/* Topic */}

      <p className="mt-2 text-sm text-slate-400">
        {problem.topic}
      </p>

      {/* Companies */}

      {problem.companies && (
        <div className="mt-6 flex flex-wrap gap-2">

          {problem.companies.map((company) => (
            <span
              key={company}
              className="rounded-full bg-blue-600/20 px-3 py-1 text-sm text-blue-400"
            >
              {company}
            </span>
          ))}

        </div>
      )}

      {/* Description */}

      <p className="mt-8 leading-8 text-slate-300">
        {problem.description}
      </p>

      {/* Examples */}

      {problem.examples?.map((example, index) => (
        <div
          key={index}
          className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] p-6"
        >
          <h3 className="font-display font-semibold">
            Example {index + 1}
          </h3>

          <pre className="mt-5 whitespace-pre-wrap font-mono text-slate-300">
{`Input:
${example.input}

Output:
${example.output}

Explanation:
${example.explanation}`}
          </pre>
        </div>
      ))}

      {/* Constraints */}

      {problem.constraints && (
        <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-6">

          <h3 className="font-display font-semibold">
            Constraints
          </h3>

          <ul className="mt-4 space-y-3 text-slate-400">

            {problem.constraints.map((constraint, index) => (
              <li key={index}>
                {constraint}
              </li>
            ))}

          </ul>

        </div>
      )}

      {/* Tags */}

      {problem.tags && (
        <div className="mt-8">

          <h3 className="mb-3 font-display font-semibold">
            Tags
          </h3>

          <div className="flex flex-wrap gap-2">

            {problem.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-white/[0.05] px-3 py-1 text-sm text-slate-300"
              >
                {tag}
              </span>
            ))}

          </div>

        </div>
      )}

    </div>
  );
};

export default ProblemPanel;