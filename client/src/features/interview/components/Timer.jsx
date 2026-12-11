import { useEffect, useState } from "react";

const Timer = () => {
  const [seconds, setSeconds] = useState(120);

  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds((prev) => {
        if (prev === 0) return 0;

        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const mins = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");

  return (
    <div className="rounded-xl bg-red-500/10 px-5 py-3 font-mono text-lg font-bold text-red-400">
      ⏱ {mins}:{secs}
    </div>
  );
};

export default Timer;