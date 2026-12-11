import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { getDashboardStats } from "@/services/analyticsService";

// Shareable progress card: renders the user's real stats onto a
// 1080x1080 canvas (dark navy + aurora blobs, same look as the app)
// and downloads it as a PNG. No new dependency — plain canvas API.

const SIZE = 1080;
const SANS = "system-ui, -apple-system, 'Segoe UI', sans-serif";

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCard(canvas, stats, name) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = SIZE;
  const H = SIZE;
  const cx = W / 2;

  // Background
  ctx.fillStyle = "#020617";
  ctx.fillRect(0, 0, W, H);

  // Aurora blobs: blue top-left, violet bottom-right
  let blob = ctx.createRadialGradient(180, 140, 0, 180, 140, 560);
  blob.addColorStop(0, "rgba(37, 99, 235, 0.38)");
  blob.addColorStop(1, "rgba(37, 99, 235, 0)");
  ctx.fillStyle = blob;
  ctx.fillRect(0, 0, W, H);

  blob = ctx.createRadialGradient(920, 940, 0, 920, 940, 580);
  blob.addColorStop(0, "rgba(124, 58, 237, 0.34)");
  blob.addColorStop(1, "rgba(124, 58, 237, 0)");
  ctx.fillStyle = blob;
  ctx.fillRect(0, 0, W, H);

  // Wordmark
  ctx.textAlign = "center";
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `700 56px ${SANS}`;
  ctx.fillText("InterviewAce AI", cx, 118);

  // Gradient accent bar under the wordmark
  const bar = ctx.createLinearGradient(cx - 90, 0, cx + 90, 0);
  bar.addColorStop(0, "#2563EB");
  bar.addColorStop(0.5, "#7C3AED");
  bar.addColorStop(1, "#22D3EE");
  ctx.fillStyle = bar;
  roundRectPath(ctx, cx - 90, 148, 180, 8, 4);
  ctx.fill();

  // User name
  ctx.fillStyle = "#94A3B8";
  ctx.font = `500 40px ${SANS}`;
  ctx.fillText(name || "InterviewAce User", cx, 238);

  // Level
  const level = stats?.level?.level ?? 0;
  const points = stats?.level?.points ?? 0;
  ctx.fillStyle = "#64748B";
  ctx.font = `700 34px ${SANS}`;
  ctx.fillText("L E V E L", cx, 348);

  const levelGrad = ctx.createLinearGradient(300, 0, 780, 0);
  levelGrad.addColorStop(0, "#2563EB");
  levelGrad.addColorStop(0.5, "#7C3AED");
  levelGrad.addColorStop(1, "#22D3EE");
  ctx.fillStyle = levelGrad;
  ctx.font = `800 128px ${SANS}`;
  ctx.fillText(`LEVEL ${level}`, cx, 478);

  ctx.fillStyle = "#CBD5E1";
  ctx.font = `500 38px ${SANS}`;
  ctx.fillText(
    `${points} point${points === 1 ? "" : "s"}`,
    cx,
    540
  );

  // 2x2 stat tiles
  const tiles = [
    { label: "DSA SOLVED", value: String(stats?.dsaSolved ?? 0) },
    { label: "INTERVIEWS", value: String(stats?.interviews ?? 0) },
    {
      label: "AVERAGE SCORE",
      value: `${stats?.averageScore ?? 0}%`,
    },
    {
      label: "CURRENT STREAK",
      value: `${stats?.streak ?? 0} day${stats?.streak === 1 ? "" : "s"}`,
    },
  ];
  const tileW = 440;
  const tileH = 180;
  const gap = 40;
  const startX = 80;
  const startY = 600;

  tiles.forEach((tile, i) => {
    const x = startX + (i % 2) * (tileW + gap);
    const y = startY + Math.floor(i / 2) * (tileH + gap);

    ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
    roundRectPath(ctx, x, y, tileW, tileH, 28);
    ctx.fill();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#94A3B8";
    ctx.font = `600 28px ${SANS}`;
    ctx.fillText(tile.label, x + tileW / 2, y + 62);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `800 76px ${SANS}`;
    ctx.fillText(tile.value, x + tileW / 2, y + 142);
  });

  // Footer
  ctx.fillStyle = "#64748B";
  ctx.font = `500 30px ${SANS}`;
  ctx.fillText("interviewace-ai.duckdns.org", cx, 1032);
}

const ShareProgressCard = () => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [stats, setStats] = useState(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const userId = user?._id || user?.id;
    if (!userId) return;
    getDashboardStats(userId)
      .then(setStats)
      .catch(() => {});
  }, [user?._id, user?.id]);

  const draw = useCallback(() => {
    if (canvasRef.current && stats) {
      drawCard(canvasRef.current, stats, user?.name);
    }
  }, [stats, user?.name]);

  // Draw (or redraw) whenever the modal opens or the stats arrive.
  useEffect(() => {
    if (open) draw();
  }, [open, draw]);

  // Esc closes the modal.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const download = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "interviewace-progress.png";
      a.click();
      URL.revokeObjectURL(url);
    }, "image/png");
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="glass-card glass-card-hover flex items-center gap-2 px-4 py-2.5 font-display text-sm font-semibold text-white"
      >
        <span aria-hidden>↗</span>
        Share my progress
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => setOpen(false)}
          >
            <motion.div
              className="glass-card w-full max-w-md p-6"
              initial={{ opacity: 0, scale: 0.97, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: -8 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-start justify-between">
                <div>
                  <h2 className="font-display text-xl font-semibold text-white">
                    Your progress card
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Share it anywhere — LinkedIn, WhatsApp, your resume.
                  </p>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                  className="rounded-lg px-2 py-1 text-xl text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
                >
                  ×
                </button>
              </div>

              {stats ? (
                <canvas
                  ref={canvasRef}
                  width={SIZE}
                  height={SIZE}
                  className="h-auto w-full rounded-2xl border border-white/10"
                />
              ) : (
                <div className="flex aspect-square items-center justify-center rounded-2xl border border-white/10">
                  <p className="text-slate-400">Loading your stats…</p>
                </div>
              )}

              <button
                onClick={download}
                disabled={!stats}
                className="mt-5 w-full rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 py-3 font-display text-sm font-semibold text-white shadow-[0_0_20px_rgba(59,130,246,0.45)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Download PNG
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ShareProgressCard;
