import { useEffect, useMemo, useState } from "react";
import {
    Search,
    CheckCircle2,
    Circle,
    ArrowRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { getDashboardStats } from "@/services/analyticsService";
import problems from "../data/problems";

const filters = [
    "All",
    "Easy",
    "Medium",
    "Hard",
];

const badgeColor = (difficulty) => {
    switch (difficulty) {
        case "Easy":
            return "bg-emerald-500/15 text-emerald-400";

        case "Medium":
            return "bg-amber-500/15 text-amber-400";

        case "Hard":
            return "bg-red-500/15 text-red-400";

        default:
            return "bg-slate-700 text-slate-300";
    }
};

const ProblemTable = ({
    
    topic = "Arrays",
}) => {
            const navigate = useNavigate();
    const { user } = useAuth();

    const [search, setSearch] = useState("");

    const [filter, setFilter] = useState("All");

    // Real solved ticks: problem ids the user has actually solved.
    // The static bank file marks everything unsolved, so it is never
    // used for solved state.
    const [solvedIds, setSolvedIds] = useState([]);

    useEffect(() => {
        const userId = user?._id || user?.id;
        if (!userId) return;

        getDashboardStats(userId)
            .then((stats) => setSolvedIds(stats.solvedProblemIds || []))
            .catch(() => {});
    }, [user?._id, user?.id]);

    const list = useMemo(() => {
        return (problems[topic] || []).filter((problem) => {

            const matchesSearch =
                problem.title
                    .toLowerCase()
                    .includes(search.toLowerCase());

            const matchesDifficulty =
                filter === "All"
                    ? true
                    : problem.difficulty === filter;

            return (
                matchesSearch &&
                matchesDifficulty
            );
        });
    }, [topic, search, filter]);

    return (
        <section className="rounded-3xl border border-slate-800 bg-slate-900">

            {/* Header */}

            <div className="border-b border-slate-800 p-6">

                <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

                    <div>

                        <h2 className="text-3xl font-bold text-white">
                            {topic} Problems
                        </h2>

                        <p className="mt-1 text-slate-400">
                            Curated interview questions
                        </p>

                    </div>

                    {/* Search */}

                    <div className="relative w-full max-w-sm">

                        <Search
                            className="absolute left-4 top-3.5 text-slate-500"
                            size={18}
                        />

                        <input
                            value={search}
                            onChange={(e) =>
                                setSearch(e.target.value)
                            }
                            placeholder="Search problems..."
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 py-3 pl-11 pr-4 text-white outline-none focus:border-violet-500"
                        />

                    </div>

                </div>

                {/* Filters */}

                <div className="mt-6 flex flex-wrap gap-3">

                    {filters.map((item) => (

                        <button
                            key={item}
                            onClick={() => setFilter(item)}
                            className={`rounded-xl px-5 py-2 transition

              ${filter === item
                                    ? "bg-violet-600 text-white"
                                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                                }`}
                        >
                            {item}
                        </button>

                    ))}

                </div>

            </div>

            {/* Table */}

            <div className="divide-y divide-slate-800">

                {list.map((problem) => (

                    <div
                        key={problem.id}
                        className="flex flex-col gap-5 p-6 transition hover:bg-slate-800/40 lg:flex-row lg:items-center lg:justify-between"
                    >

                        <div className="flex items-start gap-4">

                            {solvedIds.includes(String(problem.id)) ? (

                                <CheckCircle2
                                    className="mt-1 text-emerald-400"
                                    size={22}
                                />

                            ) : (

                                <Circle
                                    className="mt-1 text-slate-500"
                                    size={22}
                                />

                            )}

                            <div>

                                <h3 className="text-lg font-semibold text-white">
                                    {problem.title}
                                </h3>

                                <div className="mt-2 flex flex-wrap gap-2">

                                    {problem.companies.map((company) => (

                                        <span
                                            key={company}
                                            className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300"
                                        >
                                            {company}
                                        </span>

                                    ))}

                                </div>

                            </div>

                        </div>

                        <div className="flex items-center gap-5">

                            <span
                                className={`rounded-full px-4 py-2 text-sm font-semibold ${badgeColor(
                                    problem.difficulty
                                )}`}
                            >
                                {problem.difficulty}
                            </span>

                            <button
                                onClick={() => {
                                    console.log("Solve clicked", problem.id);
                                    navigate(`/workspace/${problem.id}`);
                                }}
                                className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white transition hover:bg-violet-700"
                            >
                                Solve
                                <ArrowRight size={18} />
                            </button>

                        </div>

                    </div>

                ))}

            </div>

        </section>
    );
};

export default ProblemTable;