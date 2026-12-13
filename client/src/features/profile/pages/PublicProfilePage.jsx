import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BrainCircuit,
  Code2,
  Flame,
  Gauge,
  Sparkles,
  Trophy,
  UserX,
} from "lucide-react";
import { getPublicProfile } from "@/services/profileService";

// Public shareable profile (/u/:username). No auth required —
// renders only what GET /api/profile/public/:username returns
// (public-safe stats the user opted into sharing).

const StatCard = ({ icon: Icon, label, value, accent }) => (
  <div className="glass-card p-5 text-center">
    <Icon size={22} className={`mx-auto ${accent}`} />
    <p className="mt-3 font-display text-3xl font-bold text-white">
      {value}
    </p>
    <p className="micro-label mt-1">{label}</p>
  </div>
);

const PublicProfilePage = () => {
  const { username } = useParams();
  const [profile, setProfile] = useState(null);
  const [state, setState] = useState("loading"); // loading | ready | missing | error
  const [failedAvatarUrl, setFailedAvatarUrl] = useState(null);
  const avatarFailed =
    Boolean(profile?.avatar) && failedAvatarUrl === profile.avatar;

  const initials = (profile?.name || "?")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("") || "?";

  useEffect(() => {
    let cancelled = false;

    getPublicProfile(username)
      .then((data) => {
        if (cancelled) return;
        if (!data) {
          setState("missing");
        } else {
          setProfile(data);
          setState("ready");
        }
      })
      .catch(() => {
        if (!cancelled) setState("error");
      });

    return () => {
      cancelled = true;
    };
  }, [username]);

  return (
    <div className="bg-grid-faint min-h-screen bg-slate-950 px-4 py-14 text-white">
      <div className="mx-auto w-full max-w-2xl">
        {state === "loading" && (
          <div className="glass-card py-20 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-white border-t-transparent" />
            <p className="mt-4 text-slate-400">Loading profile…</p>
          </div>
        )}

        {(state === "missing" || state === "error") && (
          <div className="glass-card px-8 py-20 text-center">
            <UserX size={40} className="mx-auto text-slate-500" />
            <h1 className="mt-5 font-display text-2xl font-bold">
              Profile not found
            </h1>
            <p className="mx-auto mt-2 max-w-sm text-slate-400">
              This profile doesn't exist or isn't public. Check the
              link, or start building your own interview readiness.
            </p>
            <Link
              to="/login"
              className="mt-7 inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold transition hover:bg-blue-700"
            >
              Try InterviewAce AI
            </Link>
          </div>
        )}

        {state === "ready" && profile && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="space-y-6"
          >
            {/* Hero */}
            <div className="glass-card overflow-hidden">
              <div className="bg-linear-to-r from-blue-600 via-indigo-600 to-purple-700 px-8 py-10 text-center">
                {profile.avatar && !avatarFailed ? (
                  <img
                    src={profile.avatar}
                    alt={`${profile.name}'s profile picture`}
                    onError={() => setFailedAvatarUrl(profile.avatar)}
                    className="mx-auto h-24 w-24 rounded-full border-4 border-white/25 object-cover shadow-xl"
                  />
                ) : (
                  <div
                    aria-label={`${profile.name}'s initials`}
                    className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border-4 border-white/25 bg-linear-to-br from-cyan-400/70 to-violet-600/80 font-display text-3xl font-bold shadow-xl"
                  >
                    {initials}
                  </div>
                )}
                <h1 className="mt-4 font-display text-3xl font-bold">
                  {profile.name}
                </h1>
                <p className="mt-1 font-mono text-sm text-white/80">
                  @{profile.username}
                </p>
                {profile.bestFitRole && (
                  <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-sm font-semibold">
                    <Sparkles size={15} />
                    Best-fit role: {profile.bestFitRole}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 p-6 sm:grid-cols-4">
                <StatCard
                  icon={Trophy}
                  label={`Level · ${profile.points} pts`}
                  value={profile.level}
                  accent="text-amber-400"
                />
                <StatCard
                  icon={Gauge}
                  label="Resume ATS"
                  value={profile.atsScore ?? "—"}
                  accent="text-cyan-400"
                />
                <StatCard
                  icon={Code2}
                  label="Problems solved"
                  value={profile.problemsSolved}
                  accent="text-emerald-400"
                />
                <StatCard
                  icon={BrainCircuit}
                  label="Mock interviews"
                  value={profile.interviewsCompleted}
                  accent="text-violet-400"
                />
              </div>

              {profile.streak > 0 && (
                <p className="flex items-center justify-center gap-2 pb-6 font-semibold text-orange-400">
                  <Flame size={18} />
                  {profile.streak}-day practice streak
                </p>
              )}
            </div>

            {/* Top skills */}
            {profile.topSkills?.length > 0 && (
              <div className="glass-card p-6">
                <p className="micro-label">Top skills</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {profile.topSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-sm font-semibold text-violet-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        <p className="mt-10 text-center text-sm text-slate-500">
          Powered by{" "}
          <Link to="/login" className="font-semibold text-slate-300 hover:text-white">
            InterviewAce AI
          </Link>{" "}
          — AI mock interviews, DSA practice, and an explainable
          resume analyzer.
        </p>
      </div>
    </div>
  );
};

export default PublicProfilePage;
