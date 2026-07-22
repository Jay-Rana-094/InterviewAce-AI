import UserProgress from "../models/userProgress.model.js";

const TOPIC_TOTALS = {
  Arrays: 20,
  Strings: 18,
  "Linked List": 15,
  Trees: 22,
  Graphs: 18,
  DP: 25,
  Heap: 10,
  Stack: 10,
  Queue: 8,
  Greedy: 12,
  BinarySearch: 10,
};

export const getTopicMastery = async (req, res) => {
  try {
    const { userId } = req.params;

    const progress = await UserProgress.findOne({ userId });

    if (!progress) {
      return res.json([]);
    }

    const topicSolved = {};

    progress.solvedProblems.forEach((problem) => {
      topicSolved[problem.topic] =
        (topicSolved[problem.topic] || 0) + 1;
    });

    const mastery = Object.keys(TOPIC_TOTALS).map((topic) => {
      const solved = topicSolved[topic] || 0;

      const total = TOPIC_TOTALS[topic];

      return {
        topic,
        solved,
        total,
        percentage: Math.round((solved / total) * 100),
      };
    });

    res.json(mastery);

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: err.message,
    });

  }
};