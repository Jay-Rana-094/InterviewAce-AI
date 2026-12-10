import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getDashboardStats } from "@/services/analyticsService";
import companies from "../data/companies";
import problems from "@/pages/dsa/data/problems";

// Real counts from the actual catalogue and problem bank —
// not marketing numbers.
const totalQuestions = companies.reduce(
  (sum, company) => sum + (company.questions || 0),
  0
);

const totalTopics = Object.keys(problems).length;

const StatsBanner = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const userId = user?._id || user?.id;
    if (!userId) return;

    getDashboardStats(userId)
      .then(setStats)
      .catch(() => {});
  }, [user?._id, user?.id]);

  const tiles = [
    [String(companies.length), "Companies"],
    [String(totalQuestions), "Questions"],
    [String(totalTopics), "Topics"],
    [String(stats?.dsaSolved ?? 0), "Problems Solved"],
  ];

  return (
    <div className="grid grid-cols-4 gap-5">

      {tiles.map(([value, label]) => (

        <div
          key={label}
          className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
        >
          <h2 className="text-3xl font-bold text-white">

            {value}

          </h2>

          <p className="mt-2 text-slate-400">

            {label}

          </p>

        </div>

      ))}

    </div>
  );
};

export default StatsBanner;
