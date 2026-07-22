const colors = {
  blue: "border-blue-500 bg-blue-500/10",
  green: "border-green-500 bg-green-500/10",
  purple: "border-purple-500 bg-purple-500/10",
  orange: "border-orange-500 bg-orange-500/10",
};

const StatCard = ({ title, value, color }) => {
  return (
    <div
      className={`rounded-xl border p-6 transition hover:scale-[1.02] ${colors[color]}`}
    >
      <p className="text-slate-400">{title}</p>

      <h2 className="mt-3 text-4xl font-bold">
        {value}
      </h2>
    </div>
  );
};

export default StatCard;