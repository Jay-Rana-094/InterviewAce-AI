import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts";

const ATSRadarChart = ({ analysis }) => {
  const data = [
    {
      subject: "Skills",
      score: analysis.skillsScore,
    },
    {
      subject: "Keywords",
      score: analysis.keywordScore,
    },
    {
      subject: "Format",
      score: analysis.formatScore,
    },
    {
      subject: "Experience",
      score: analysis.experienceScore,
    },
    /* Own-NLP analyses add a Projects axis; older stored AI analyses
       don't have one, so it is omitted when absent. */
    ...(analysis.projectsScore != null
      ? [
          {
            subject: "Projects",
            score: analysis.projectsScore,
          },
        ]
      : []),
    {
      subject: "ATS",
      score: analysis.atsScore,
    },
  ];

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-xl">
      <h2 className="mb-8 text-center text-2xl font-bold text-white">
        ATS Performance Overview
      </h2>

      <div className="h-96">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data}>
            <PolarGrid stroke="#334155" />

            <PolarAngleAxis
              dataKey="subject"
              tick={{
                fill: "#CBD5E1",
                fontSize: 14,
              }}
            />

            <PolarRadiusAxis
              domain={[0, 100]}
              tick={{
                fill: "#64748B",
              }}
            />

            <Radar
              dataKey="score"
              stroke="#3B82F6"
              fill="#3B82F6"
              fillOpacity={0.5}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ATSRadarChart;