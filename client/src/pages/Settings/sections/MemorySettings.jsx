import { useEffect, useState } from "react";
import SettingsCard from "@/components/settings/SettingsCard";
import {
  getMemories,
  updateMemory,
  deleteMemory,
} from "@/services/memoryService";
import {
  Brain,
  ChevronDown,
  ChevronUp,
  Pencil,
  Save,
  Trash2,
  X,
} from "lucide-react";

const TYPE_LABELS = {
  "weak-topic": "Weak area",
  "resume-gap": "Resume gap",
  "skill-gap": "Missing skill",
  strength: "Strength",
  "target-role": "Target",
  preference: "Preference",
};

const getUserId = () => {
  try {
    const localUser = JSON.parse(localStorage.getItem("user"));
    return localUser?._id || localUser?.id || null;
  } catch {
    return null;
  }
};

/*
 * SaliMory memory: the facts InterviewAce remembers about the
 * user across sessions (weak topics, resume gaps, strengths,
 * target role). Fully user-controlled — edit or delete any of
 * them and the next session's personalization follows.
 */
const MemorySettings = () => {
  const [loading, setLoading] = useState(true);
  const [memories, setMemories] = useState([]);
  const [summary, setSummary] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMemories();
  }, []);

  const fetchMemories = async () => {
    const userId = getUserId();
    if (!userId) {
      setLoading(false);
      return;
    }

    try {
      const profile = await getMemories(userId);
      setMemories(profile.memories);
      setSummary(profile.summary);
    } catch (err) {
      console.error(err);
      setError("Could not load your memories.");
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (memory) => {
    setEditingId(memory.id);
    setDraft(memory.text);
    setError("");
  };

  const saveEdit = async (memory) => {
    const text = draft.trim();
    if (!text) return;

    try {
      setBusyId(memory.id);
      const updated = await updateMemory(
        memory.id,
        getUserId(),
        text
      );
      setMemories((prev) =>
        prev.map((item) =>
          item.id === memory.id ? updated : item
        )
      );
      setEditingId(null);
      fetchMemories();
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to update memory.");
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (memory) => {
    try {
      setBusyId(memory.id);
      await deleteMemory(memory.id, getUserId());
      setMemories((prev) =>
        prev.filter((item) => item.id !== memory.id)
      );
      if (editingId === memory.id) setEditingId(null);
      fetchMemories();
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to delete memory.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <SettingsCard
      title="What InterviewAce remembers"
      description="Facts from your mocks and resume analyses that personalize your next session. Edit or delete anything — you're in control."
    >
      {loading ? (
        <div className="text-center text-slate-400">
          Loading...
        </div>
      ) : memories.length === 0 ? (
        <div className="flex items-start gap-3 rounded-xl bg-slate-900 px-4 py-4 text-slate-400">
          <Brain size={20} className="mt-0.5 shrink-0" />
          <p>
            Nothing remembered yet. Finish a mock interview or
            analyze your resume and the key facts — weak areas,
            strengths, recurring gaps — will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {summary && (
            <div className="flex items-start gap-3 rounded-xl bg-slate-900 px-4 py-4">
              <Brain
                size={20}
                className="mt-0.5 shrink-0 text-blue-400"
              />
              <p className="leading-relaxed text-slate-200">
                {summary}
              </p>
            </div>
          )}

          <button
            onClick={() => setExpanded((prev) => !prev)}
            className="flex items-center gap-1 text-sm font-medium text-slate-400 hover:text-white"
          >
            {expanded ? (
              <ChevronUp size={16} />
            ) : (
              <ChevronDown size={16} />
            )}
            See/edit individual memories ({memories.length})
          </button>

          {expanded && (
            <div className="space-y-3">
              {memories.map((memory) => (
            <div
              key={memory.id}
              className="rounded-xl bg-slate-900 px-4 py-3"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <span className="mb-1 inline-block rounded-full border border-slate-700 px-2 py-0.5 text-xs text-slate-400">
                    {TYPE_LABELS[memory.type] || memory.type}
                    {memory.occurrences > 1
                      ? ` · seen ${memory.occurrences}x`
                      : ""}
                  </span>

                  {editingId === memory.id ? (
                    <textarea
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      rows={2}
                      className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                    />
                  ) : (
                    <p className="text-white">{memory.text}</p>
                  )}
                </div>

                <div className="flex shrink-0 gap-2">
                  {editingId === memory.id ? (
                    <>
                      <button
                        onClick={() => saveEdit(memory)}
                        disabled={busyId === memory.id}
                        className="flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        <Save size={16} />
                        Save
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="flex items-center gap-1 rounded-xl border border-slate-700 px-3 py-2 text-sm text-white hover:bg-slate-800"
                      >
                        <X size={16} />
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => startEdit(memory)}
                        className="flex items-center gap-1 rounded-xl border border-slate-700 px-3 py-2 text-sm text-white hover:bg-slate-800"
                      >
                        <Pencil size={16} />
                        Edit
                      </button>
                      <button
                        onClick={() => remove(memory)}
                        disabled={busyId === memory.id}
                        className="flex items-center gap-1 rounded-xl border border-slate-700 px-3 py-2 text-sm text-red-400 hover:bg-slate-800 disabled:opacity-50"
                      >
                        <Trash2 size={16} />
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
              ))}
            </div>
          )}
        </div>
      )}

      {error && (
        <p className="mt-4 text-sm text-red-400">{error}</p>
      )}
    </SettingsCard>
  );
};

export default MemorySettings;
