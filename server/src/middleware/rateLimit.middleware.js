/*
 * Small in-memory fixed-window rate limiter (Ponytail audit #4/#5).
 *
 * InterviewAce runs as a single Node process on one EC2 box, so an
 * in-process Map is enough — no Redis, no new dependency. Limits
 * reset on restart, which is fine: the goal is stopping sustained
 * abuse (credential stuffing, free-AI-quota burn), not exact
 * accounting. Entries are pruned lazily so the Map cannot grow
 * unbounded.
 *
 * Env overrides exist so tests (and Jay, if a limit ever bites an
 * honest user) can tune without a code change:
 *   AI_RATE_LIMIT_MAX   (default 30 per 10 min per user)
 *   AUTH_RATE_LIMIT_MAX (default 10 per 15 min per IP)
 */

const envMax = (name, fallback) => {
  const value = Number(process.env[name]);
  return Number.isInteger(value) && value > 0 ? value : fallback;
};

export const rateLimit = ({
  windowMs,
  max,
  keyFn,
  message = "Too many requests. Please wait a bit and try again.",
}) => {
  const hits = new Map(); // key -> { count, resetAt }

  return (req, res, next) => {
    const now = Date.now();
    const key = keyFn(req);

    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }

    entry.count += 1;

    // Lazy prune: expired entries only, and only once the Map is
    // big enough to matter.
    if (hits.size > 10000) {
      for (const [k, v] of hits) {
        if (v.resetAt <= now) hits.delete(k);
      }
    }

    if (entry.count > max) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((entry.resetAt - now) / 1000)
      );
      res.set("Retry-After", String(retryAfterSeconds));
      return res.status(429).json({
        success: false,
        message,
      });
    }

    return next();
  };
};

/*
 * AI-calling routes, keyed by the authenticated user (requireAuth
 * runs first and sets req.userId). 30 AI calls per 10 minutes is
 * far above honest use — a coach conversation plus a mock
 * interview plus rewrites in one sitting is well under that — but
 * caps one account at 180 calls/hour against the free OpenRouter
 * quota instead of unbounded.
 */
export const aiRateLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: envMax("AI_RATE_LIMIT_MAX", 30),
  keyFn: (req) => `ai:${req.userId || req.ip}`,
  message:
    "AI request limit reached. Please wait a few minutes and try again.",
});

/*
 * Login/register/Google, keyed by client IP (req.ip honours
 * `trust proxy` in app.js, so this is the real client behind
 * nginx, not the proxy). 10 attempts per 15 minutes leaves room
 * for honest typos and makes credential stuffing pointless.
 * One shared bucket across all three auth routes.
 */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: envMax("AUTH_RATE_LIMIT_MAX", 10),
  keyFn: (req) => `auth:${req.ip || req.socket?.remoteAddress || "unknown"}`,
  message:
    "Too many sign-in attempts. Please wait a few minutes and try again.",
});
