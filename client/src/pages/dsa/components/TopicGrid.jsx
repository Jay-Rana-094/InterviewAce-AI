import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getTopicMastery } from "@/services/analyticsService";
import TopicCard from "./TopicCard";

const TOPIC_STYLE = {
  Arrays: { color: "from-blue-500 to-cyan-500", icon: "📊" },
  Strings: { color: "from-pink-500 to-purple-500", icon: "🔤" },
  "Linked List": { color: "from-green-500 to-emerald-500", icon: "🔗" },
  Stack: { color: "from-orange-500 to-red-500", icon: "📚" },
  Queue: { color: "from-yellow-500 to-orange-500", icon: "🚶" },
  Trees: { color: "from-emerald-500 to-teal-500", icon: "🌳" },
  Graphs: { color: "from-indigo-500 to-violet-500", icon: "🕸️" },
  DP: { color: "from-fuchsia-500 to-pink-500", icon: "⚡" },
};

const DEFAULT_STYLE = {
  color: "from-slate-500 to-slate-700",
  icon: "📘",
};

const TopicGrid = () => {
  const { user } = useAuth();
  const [mastery, setMastery] = useState(null);

  useEffect(() => {
    const userId = user?._id || user?.id;
    if (!userId) return;

    getTopicMastery(userId)
      .then(setMastery)
      .catch(() => {});
  }, [user?._id, user?.id]);

  // Real per-topic progress from the backend: solved counts against
  // the curriculum totals — the same numbers the Analytics page shows.
  const topics = (mastery || []).map((entry) => {
    const style = TOPIC_STYLE[entry.topic] || DEFAULT_STYLE;

    return {
      title: entry.topic,
      problems: entry.total,
      solved: entry.solved,
      color: style.color,
      icon: style.icon,
    };
  });

  return (
    <section className="space-y-6">

      <div>

        <h2 className="font-display text-3xl font-bold text-white">
          Explore DSA Topics
        </h2>

        <p className="mt-2 text-slate-400">
          Practice company-focused problems topic by topic.
        </p>

      </div>

      {!mastery ? (
        <p className="text-slate-400">
          Loading topics...
        </p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

          {topics.map((topic) => (
            <TopicCard
              key={topic.title}
              topic={topic}
            />
          ))}

        </div>
      )}

    </section>
  );
};

export default TopicGrid;
