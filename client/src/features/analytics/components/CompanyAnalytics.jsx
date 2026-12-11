import { useEffect, useState } from "react";
import { Building2, Trophy } from "lucide-react";

import { getCompanyAnalytics } from "@/services/companyAnalyticsService";

const CompanyAnalytics = () => {
  const [companies, setCompanies] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("user"));

        const data = await getCompanyAnalytics(user.id);

        setCompanies(data);
      } catch (err) {
        console.error(err);
      }
    };

    fetchData();
  }, []);

  const topCompany = companies.length
    ? companies.reduce((a, b) =>
        a.solved > b.solved ? a : b
      )
    : null;

  return (
    <div className="glass-card p-8">

      {/* Header */}

      <div className="mb-8 flex items-center justify-between">

        <div>

          <h2 className="font-display text-2xl font-bold text-white">
            Company Progress
          </h2>

          <p className="mt-1 text-slate-400">
            Track your interview preparation company-wise.
          </p>

        </div>

        <Building2
          size={32}
          className="text-blue-400"
        />

      </div>

      {/* Top Company */}

      {topCompany && (

        <div className="mb-8 rounded-2xl border border-yellow-500/20 bg-yellow-500/10 p-5">

          <div className="flex items-center gap-3">

            <Trophy
              className="text-yellow-400"
              size={24}
            />

            <div>

              <p className="text-sm text-slate-400">
                Most Practiced Company
              </p>

              <h3 className="text-xl font-bold text-white">
                {topCompany.company}
              </h3>

            </div>

          </div>

        </div>

      )}

      {/* Companies */}

      <div className="space-y-6">

        {companies.map((company) => (

          <div
            key={company.company}
            className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-blue-500"
          >

            <div className="mb-3 flex items-center justify-between">

              <div>

                <h3 className="text-lg font-semibold text-white">
                  {company.company}
                </h3>

                <p className="text-sm text-slate-400">
                  <span className="font-mono text-white">{company.solved}</span> of <span className="font-mono text-white">{company.total}</span> solved
                </p>

              </div>

              <span className="rounded-full bg-blue-600/20 px-3 py-1 font-mono text-sm font-semibold text-blue-400">
                {company.percentage}%
              </span>

            </div>

            <div className="h-3 overflow-hidden rounded-full bg-slate-800">

              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 transition-all duration-700"
                style={{
                  width: `${company.percentage}%`,
                }}
              />

            </div>

          </div>

        ))}

      </div>

    </div>
  );
};

export default CompanyAnalytics;