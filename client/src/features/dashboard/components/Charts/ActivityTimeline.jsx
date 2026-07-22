const timeline = [
  "Completed Google Interview",
  "Solved LeetCode #128",
  "Finished AI Mock Interview",
  "Reached 18 Day Streak",
];

const ActivityTimeline = () => {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <h2 className="mb-6 text-xl font-semibold">
        Recent Activity
      </h2>

      <div className="space-y-5">
        {timeline.map((item, index) => (
          <div
            key={index}
            className="flex gap-4"
          >
            <div className="mt-2 h-3 w-3 rounded-full bg-blue-600" />

            <p className="text-slate-300">
              {item}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ActivityTimeline;