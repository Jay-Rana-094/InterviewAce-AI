import { useState } from "react";
import toast from "react-hot-toast";
import { Check, Copy, ExternalLink, Globe, Link2 } from "lucide-react";
import {
  claimUsername,
  setProfileVisibility,
} from "@/services/profileService";

// Shareable public profile controls: claim a username, toggle
// visibility (opt-in, off by default), copy or directly view
// the /u/:username link. Only public-safe stats are shown.
const ShareProfileCard = ({ user, onUpdated }) => {
  const userId = user?._id || user?.id;
  const [input, setInput] = useState(user?.username || "");
  const [username, setUsername] = useState(user?.username || "");
  const [profilePublic, setProfilePublic] = useState(
    Boolean(user?.profilePublic)
  );
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareUrl = username
    ? `${window.location.origin}/u/${username}`
    : "";

  const handleClaim = async () => {
    const candidate = input.trim().toLowerCase();
    if (!candidate || candidate === username) return;

    try {
      setBusy(true);
      const data = await claimUsername(userId, candidate);
      setUsername(data.username);
      setInput(data.username);
      setProfilePublic(data.profilePublic);
      onUpdated?.({
        username: data.username,
        profilePublic: data.profilePublic,
      });
      toast.success(`Username claimed: @${data.username}`);
    } catch (err) {
      toast.error(err.message || "Could not claim username.");
    } finally {
      setBusy(false);
    }
  };

  const handleToggle = async () => {
    const next = !profilePublic;

    try {
      setBusy(true);
      const data = await setProfileVisibility(userId, next);
      setProfilePublic(data.profilePublic);
      onUpdated?.({
        username: data.username,
        profilePublic: data.profilePublic,
      });
      toast.success(
        data.profilePublic
          ? "Your profile is now public."
          : "Your profile is now private."
      );
    } catch (err) {
      toast.error(err.message || "Could not update visibility.");
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success("Profile link copied!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy — copy the link manually.");
    }
  };

  return (
    <section className="glass-card p-6">
      <div className="flex items-center gap-3">
        <Globe size={24} className="text-cyan-400" />
        <div>
          <h2 className="font-display text-xl font-bold text-white">
            Shareable Profile
          </h2>
          <p className="text-sm text-slate-400">
            A public page with your level, ATS score, top skills,
            and practice stats. Off until you turn it on — your
            email and resume file are never shown.
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="flex min-w-64 flex-1 items-center rounded-xl border border-white/10 bg-white/[0.03] px-4">
          <span className="font-mono text-sm text-slate-500">
            /u/
          </span>
          <input
            value={input}
            onChange={(e) =>
              setInput(e.target.value.toLowerCase())
            }
            placeholder="your-username"
            maxLength={30}
            className="w-full bg-transparent px-1 py-3 font-mono text-sm text-white outline-none placeholder:text-slate-600"
          />
        </div>
        <button
          type="button"
          onClick={handleClaim}
          disabled={
            busy ||
            !input.trim() ||
            input.trim().toLowerCase() === username
          }
          className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {username ? "Change username" : "Claim username"}
        </button>
      </div>
      <p className="mt-2 text-xs text-slate-500">
        3–30 characters: lowercase letters, numbers, hyphens.
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
        <div>
          <p className="font-semibold text-white">
            Public profile{" "}
            <span
              className={
                profilePublic ? "text-emerald-400" : "text-slate-500"
              }
            >
              {profilePublic ? "ON" : "OFF"}
            </span>
          </p>
          <p className="text-sm text-slate-400">
            {username
              ? profilePublic
                ? "Anyone with the link can view your stats."
                : "Your link returns \"not found\" while this is off."
              : "Claim a username first."}
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={profilePublic}
          onClick={handleToggle}
          disabled={busy || !username}
          className={`relative h-8 w-14 shrink-0 rounded-full transition disabled:cursor-not-allowed disabled:opacity-40 ${
            profilePublic ? "bg-emerald-500" : "bg-slate-700"
          }`}
        >
          <span
            className={`absolute top-1 h-6 w-6 rounded-full bg-white transition-all ${
              profilePublic ? "left-7" : "left-1"
            }`}
          />
        </button>
      </div>

      {username && (
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <div className="flex min-w-64 flex-1 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
            <Link2 size={16} className="shrink-0 text-slate-500" />
            <span className="truncate font-mono text-sm text-slate-300">
              {shareUrl}
            </span>
          </div>
          <a
            href={shareUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            <ExternalLink size={16} />
            View public profile
          </a>
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-2 rounded-xl bg-white/[0.06] px-5 py-3 font-semibold text-white transition hover:bg-white/10"
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? "Copied" : "Copy link"}
          </button>
        </div>
      )}

      {username && !profilePublic && (
        <p className="mt-3 text-xs text-amber-300/90">
          Your profile is private right now — opening it shows
          the same “not found” page visitors see until you turn
          Public profile ON.
        </p>
      )}
    </section>
  );
};

export default ShareProfileCard;
