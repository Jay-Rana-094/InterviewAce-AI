const interviews = [
  {
    company: "Google",
    role: "SDE Intern",
    score: "91%",
  },
  {
    company: "Amazon",
    role: "SDE-1",
    score: "87%",
  },
  {
    company: "Microsoft",
    role: "Software Engineer",
    score: "84%",
  },
];

const RecentInterviews = () => {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <h2 className="mb-6 text-2xl font-bold">
        Recent Interviews
      </h2>

      <div className="space-y-4">
        {interviews.map((item) => (
          <div
            key={item.company}
            className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-5"
          >
            <div>
              <h3 className="font-semibold">
                {item.company}
              </h3>

              <p className="text-sm text-slate-400">
                {item.role}
              </p>
            </div>

            <span className="rounded-full bg-blue-600 px-4 py-2">
              {item.score}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentInterviews;