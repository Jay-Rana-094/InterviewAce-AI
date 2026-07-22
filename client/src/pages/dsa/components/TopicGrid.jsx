import TopicCard from "./TopicCard";

const topics = [
  {
    title: "Arrays",
    problems: 52,
    solved: 24,
    color: "from-blue-500 to-cyan-500",
    icon: "📊",
  },
  {
    title: "Strings",
    problems: 41,
    solved: 18,
    color: "from-pink-500 to-purple-500",
    icon: "🔤",
  },
  {
    title: "Linked List",
    problems: 31,
    solved: 12,
    color: "from-green-500 to-emerald-500",
    icon: "🔗",
  },
  {
    title: "Stack",
    problems: 26,
    solved: 8,
    color: "from-orange-500 to-red-500",
    icon: "📚",
  },
  {
    title: "Queue",
    problems: 18,
    solved: 7,
    color: "from-yellow-500 to-orange-500",
    icon: "🚶",
  },
  {
    title: "Trees",
    problems: 64,
    solved: 20,
    color: "from-emerald-500 to-teal-500",
    icon: "🌳",
  },
  {
    title: "Graphs",
    problems: 47,
    solved: 11,
    color: "from-indigo-500 to-violet-500",
    icon: "🕸️",
  },
  {
    title: "Dynamic Programming",
    problems: 58,
    solved: 6,
    color: "from-fuchsia-500 to-pink-500",
    icon: "⚡",
  },
];

const TopicGrid = () => {
  return (
    <section className="space-y-6">

      <div>

        <h2 className="text-3xl font-bold text-white">
          Explore DSA Topics
        </h2>

        <p className="mt-2 text-slate-400">
          Practice company-focused problems topic by topic.
        </p>

      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

        {topics.map((topic) => (
          <TopicCard
            key={topic.title}
            topic={topic}
          />
        ))}

      </div>

    </section>
  );
};

export default TopicGrid;