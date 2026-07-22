import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  CircularProgressbar,
  buildStyles,
} from "react-circular-progressbar";

import "react-circular-progressbar/dist/styles.css";

const getGrade = (score) => {
  if (score >= 95)
    return {
      grade: "A+",
      color: "#22c55e",
      text: "Outstanding Resume",
    };

  if (score >= 90)
    return {
      grade: "A",
      color: "#22c55e",
      text: "Excellent Resume",
    };

  if (score >= 80)
    return {
      grade: "B",
      color: "#3b82f6",
      text: "Very Good Resume",
    };

  if (score >= 70)
    return {
      grade: "C",
      color: "#f59e0b",
      text: "Needs Improvement",
    };

  return {
    grade: "D",
    color: "#ef4444",
    text: "Poor ATS Compatibility",
  };
};

const ATSScoreGauge = ({ score = 0 }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let current = 0;

    const interval = setInterval(() => {
      current++;

      setProgress(current);

      if (current >= score) {
        clearInterval(interval);
      }
    }, 18);

    return () => clearInterval(interval);
  }, [score]);

  const result = getGrade(score);

  return (
    <motion.div
      initial={{
        opacity: 0,
        scale: 0.9,
      }}
      animate={{
        opacity: 1,
        scale: 1,
      }}
      transition={{
        duration: 0.5,
      }}
      className="rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-xl"
    >
      <h2 className="mb-8 text-center text-2xl font-bold text-white">
        ATS Resume Score
      </h2>

      <div className="mx-auto h-56 w-56">
        <CircularProgressbar
          value={progress}
          text={`${progress}%`}
          styles={buildStyles({
            pathColor: result.color,
            trailColor: "#1e293b",
            textColor: "#ffffff",
            strokeLinecap: "round",
            textSize: "18px",
          })}
        />
      </div>

      <div className="mt-8 text-center">

        <h3
          className="text-5xl font-bold"
          style={{
            color: result.color,
          }}
        >
          {result.grade}
        </h3>

        <p className="mt-3 text-lg text-slate-300">
          {result.text}
        </p>

      </div>
    </motion.div>
  );
};

export default ATSScoreGauge;