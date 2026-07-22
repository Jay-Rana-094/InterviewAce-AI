import UserProgress from "../models/userProgress.model.js";

export const saveSolvedProblem = async (req, res) => {
      console.log("Incoming Body:", req.body);

  try {
    const {
      userId,
      problemId,
      title,
      topic,
      difficulty,
      company,
      language,
    } = req.body;

    let progress = await UserProgress.findOne({ userId });

    if (!progress) {
      progress = await UserProgress.create({
        userId,
        solvedProblems: [],
      });
    }

    const alreadySolved = progress.solvedProblems.find(
      (p) => p.problemId === problemId
    );

    if (!alreadySolved) {
      progress.solvedProblems.push({
        problemId,
        title,
        topic,
        difficulty,
        company,
        language,
      });

      await progress.save();
    }

    res.json({
      success: true,
    });

  } catch (err) {
    console.error(err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};