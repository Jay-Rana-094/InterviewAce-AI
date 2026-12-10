import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, MessageCircle, SendHorizonal, Trash2, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  sendCoachMessage,
  getCoachHistory,
  clearCoachHistory,
} from "@/services/coachService";

const SUGGESTIONS = [
  "What should I focus on this week?",
  "How am I doing in DSA?",
  "Give me a plan for today",
];

// Floating AI Coach: a circle at the bottom-right of every page that
// opens a floating chat panel. The coach answers from the user's
// real stats, which the server loads fresh on every message.
// The conversation is saved in the database, so it survives page
// refreshes and logins.
const CoachChatWidget = () => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const threadRef = useRef(null);

  // Load the saved conversation once the user is known.
  useEffect(() => {
    const userId = user?._id || user?.id;
    if (!userId) return;

    getCoachHistory(userId)
      .then((data) => setMessages(data.messages || []))
      .catch(() => {});
  }, [user?._id, user?.id]);

  useEffect(() => {
    threadRef.current?.scrollTo({
      top: threadRef.current.scrollHeight,
    });
  }, [messages, sending, open]);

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
      // The server loads the saved history itself and saves both
      // messages, so the client only sends the new question.
      const { reply } = await sendCoachMessage(userId, question);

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

  const handleClear = async () => {
    const userId = user?._id || user?.id;
    if (!userId) return;

    // First click arms the button, second click clears.
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }

    try {
      await clearCoachHistory(userId);
      setMessages([]);
    } catch {
      // Keep the messages if clearing failed.
    } finally {
      setConfirmClear(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed bottom-24 right-6 z-50 flex h-[560px] max-h-[calc(100vh-8rem)] w-[380px] max-w-[calc(100vw-3rem)] flex-col overflow-hidden rounded-3xl border border-slate-700 bg-slate-900 shadow-2xl shadow-black/60"
          >
            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-5 py-4">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-600">
                  <Bot size={20} className="text-white" />
                </span>

                <div>
                  <h3 className="font-semibold text-white">AI Coach</h3>

                  <p className="text-xs text-slate-400">
                    Ask anything about your prep
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {messages.length > 0 && (
                  <button
                    onClick={handleClear}
                    aria-label="Clear chat history"
                    title={
                      confirmClear
                        ? "Click again to clear"
                        : "Clear chat history"
                    }
                    className={`rounded-full px-3 py-2 text-xs transition ${
                      confirmClear
                        ? "bg-red-600 text-white"
                        : "text-slate-400 hover:bg-slate-800 hover:text-white"
                    }`}
                  >
                    {confirmClear ? "Sure?" : <Trash2 size={16} />}
                  </button>
                )}

                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close chat"
                  className="rounded-full p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div
              ref={threadRef}
              className="min-h-0 flex-1 space-y-3 overflow-y-auto p-5"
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
              <div className="flex flex-wrap gap-2 px-5 pb-2">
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

            <div className="flex gap-2 border-t border-slate-800 p-4">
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
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Close AI Coach chat" : "Open AI Coach chat"}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-violet-600 text-white shadow-lg shadow-violet-600/40 transition hover:scale-105 hover:bg-violet-500"
      >
        {open ? <X size={24} /> : <MessageCircle size={24} />}
      </button>
    </>
  );
};

export default CoachChatWidget;
