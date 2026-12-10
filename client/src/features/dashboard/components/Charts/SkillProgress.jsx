import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getDashboardStats } from "@/services/analyticsService";

const SkillProgress = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const userId = user?._id || user?.id;
    if (!userId) return;

    getDashboardStats(userId)
      .then(setStats)
      .catch(() => {});
  }, [user?._id, user?.id]);

  // Only skills with a real data source are shown. DSA progress comes
  // from solved problems against the curriculum total; Communication
  // and Problem Solving are average interview skill scores, so they
  // appear only after at least one interview. System Design is not
  // shown — nothing in the app measures it.
  const progress = stats?.skillProgress;
  const skills = [];

  if (progress) {
    skills.push({ title: "DSA", value: progress.dsa });

    if (progress.communication !== null) {
      skills.push({
        title: "Communication",
        value: progress.communication,
      });
    }

    if (progress.problemSolving !== null) {
      skills.push({
        title: "Problem Solving",
        value: progress.problemSolving,
      });
    }
  }

  const showInterviewHint =
    progress &&
    progress.communication === null &&
    progress.problemSolving === null;

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <h2 className="mb-6 text-xl font-semibold">
        Skill Progress
      </h2>

      <div className="space-y-6">
        {skills.map((skill) => (
          <div key={skill.title}>
            <div className="mb-2 flex justify-between">
              <span>{skill.title}</span>

              <span>{skill.value}%</span>
            </div>

            <div className="h-3 rounded-full bg-slate-800">
              <div
                style={{
                  width: `${skill.value}%`,
                }}
                className="h-full rounded-full bg-blue-600"
              />
            </div>
          </div>
        ))}
      </div>

      {showInterviewHint && (
        <p className="mt-6 text-sm text-slate-400">
          Interview skills appear here after your first mock interview.
        </p>
      )}
    </div>
  );
};

export default SkillProgress;
