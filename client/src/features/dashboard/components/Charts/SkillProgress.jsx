const skills = [
  {
    title: "DSA",
    value: 86,
  },
  {
    title: "System Design",
    value: 52,
  },
  {
    title: "Communication",
    value: 91,
  },
  {
    title: "Problem Solving",
    value: 81,
  },
];

const SkillProgress = () => {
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
    </div>
  );
};

export default SkillProgress;