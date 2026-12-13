import { useEffect, useState } from "react";
import {
  formatElapsed,
  interviewElapsedSeconds,
} from "../utils/interviewSession";

// Live total interview clock. Derived from the persisted
// session (checkpointed elapsedSeconds + timerAnchorAt), so it
// keeps counting while the user is on another page and resumes
// at the right value on return — no local reset.
const Timer = ({ session }) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="rounded-xl bg-red-500/10 px-5 py-3 font-mono text-lg font-bold tabular-nums text-red-400"
      title="Total interview time (keeps running on other pages)"
    >
      ⏱ {formatElapsed(interviewElapsedSeconds(session, now))}
    </div>
  );
};

export default Timer;
