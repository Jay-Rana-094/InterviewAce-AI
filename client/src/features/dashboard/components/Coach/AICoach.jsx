import { useEffect, useRef, useState } from "react";
import { Bot, Target, Flame, SendHorizonal } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getDashboardStats } from "@/services/analyticsService";
import { sendCoachMessage } from "@/services/coachService";
import { dailyTips } from "./dailyTips";

const SUGGESTIONS = [
  "What should I focus on this week?",
  "How am I doing in DSA?",
  "Give me a plan for today",
];

const getTodayTip = () => {
  const now = new Date();
  const dayOfYear = Math.floor(
    (now - new Date(now.getFullYear(), 0, 0)) / 86400000
  );

  return dailyTips[dayOfYear % dailyTips.length];
};

const AICoach = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  // Chat state. History lives in the session only — it resets when
  // the page reloads. The coach answers from the user's real stats,
  // which the server loads fresh on every message.
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const threadRef = useRef(null);

  useEffect(() => {
    const userId = user?._id || user?.id;
    if (!userId) return;

    getDashboardStats(userId)
      .then(setStats)
      .catch(() => {});
  }, [user?._id, user?.id]);

  useEffect(() => {
    threadRef.current?.scrollTo({
      top: threadRef.current.scrollHeight,
    });
  }, [messages, sending]);

  const dailyGoal = stats?.dailyGoal ?? 2;
  const todayInterviews = stats?.todayInterviews ?? 0;
  const goalDone = todayInterviews >= dailyGoal;
  const streak = stats?.streak ?? 0;

  const sendMessage = async (text) => {
    const question = (text ?? input).trim();
    const userId = user?._id || user?.id;

    if (!question || sending || !userId) return;

    const nextMessages = [
      ...messages,
      { role: "user", content: question },
    ];

    setMessages(nextMessages);
    setInput("");
    setSending(true);

    try {
      // Send only the recent conversation so the prompt stays small.
      const { reply } = await sendCoachMessage(
        userId,
        question,
        nextMessages.slice(-10)
      );

      setMessages([
        ...nextMessages,
        { role: "assistant", content: reply },
      ]);
    } catch {
      setMessages([
        ...nextMessages,
        {
          role: "assistant",
          content:
            "I couldn't reach the coach just now — please try again in a moment.",
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-full flex-col bg-slate-950 p-6">
      <h2 className="mb-8 flex items-center gap-2 text-2xl font-bold">
        <Bot className="text-blue-500" />
        AI Coach
      </h2>

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
        <h3 className="font-semibold">Today's Tip</h3>

        <p className="mt-3 text-sm text-slate-400">
          {getTodayTip()}
        </p>
      </div>

      <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-5">
        <div className="flex items-center gap-2">
          <Target className="text-green-400" />
          <h3>Daily Goal</h3>
        </div>

        <p className="mt-3 text-slate-400">
          {stats
            ? goalDone
              ? `Daily goal complete — ${todayInterviews} of ${dailyGoal} interviews done today.`
              : `${todayInterviews} of ${dailyGoal} interviews done today.`
            : `Complete ${dailyGoal} interviews today.`}
        </p>
      </div>

      <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-5">
        <div className="flex items-center gap-2">
          <Flame className="text-orange-400" />
          <h3>Current Streak</h3>
        </div>

        <h1 className="mt-4 text-5xl font-bold">
          🔥 {stats ? streak : "–"}
        </h1>

        <p className="text-slate-400">
          {streak === 0 ? "Start your streak today!" : "Keep it going!"}
        </p>
      </div>

      {/* Coach chat */}

      <div className="mt-6 flex min-h-0 flex-1 flex-col rounded-xl border border-slate-800 bg-slate-900 p-5">
        <h3 className="font-semibold">Chat with your Coach</h3>

        <div
          ref={threadRef}
          className="mt-4 min-h-0 flex-1 space-y-3 overflow-y-auto pr-1"
        >
          {messages.length === 0 && (
            <p className="text-sm leading-6 text-slate-400">
              Ask anything about your prep — I know your interviews,
              scores, and DSA progress.
            </p>
          )}

          {messages.map((message, index) => (
            <div
              key={index}
              className={`max-w-[90%] rounded-xl px-4 py-2.5 text-sm leading-6 ${
                message.role === "user"
                  ? "ml-auto bg-violet-600 text-white"
                  : "bg-slate-800 text-slate-200"
              }`}
            >
              {message.content}
            </div>
          ))}

          {sending && (
            <div className="max-w-[90%] rounded-xl bg-slate-800 px-4 py-2.5 text-sm text-slate-400">
              Coach is thinking…
            </div>
          )}
        </div>

        {messages.length === 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => sendMessage(suggestion)}
                disabled={sending}
                className="rounded-full border border-slate-700 px-3 py-1.5 text-xs text-slate-300 transition hover:border-violet-500 hover:text-white disabled:opacity-50"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        <div className="mt-4 flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") sendMessage();
            }}
            placeholder="Ask your coach..."
            disabled={sending}
            className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none focus:border-violet-500 disabled:opacity-50"
          />

          <button
            onClick={() => sendMessage()}
            disabled={sending || !input.trim()}
            aria-label="Send message"
            className="shrink-0 rounded-xl bg-violet-600 px-4 text-white transition hover:bg-violet-700 disabled:opacity-50"
          >
            <SendHorizonal size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AICoach;
