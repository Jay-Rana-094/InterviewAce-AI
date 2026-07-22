import StatCard from "./StatCard";

const StatsGrid = () => {
  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
      <StatCard
        title="Interviews"
        value="27"
        color="blue"
      />

      <StatCard
        title="DSA Solved"
        value="143"
        color="green"
      />

      <StatCard
        title="Average Score"
        value="86%"
        color="purple"
      />

      <StatCard
        title="Current Streak"
        value="18 Days"
        color="orange"
      />
    </div>
  );
};

export default StatsGrid;