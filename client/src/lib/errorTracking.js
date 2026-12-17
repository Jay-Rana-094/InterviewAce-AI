// Error tracking (Sentry) — catches frontend errors that happen on the
// user's device and would otherwise never reach the server.
//
// Enabled only when VITE_SENTRY_DSN is set at build time. Without a DSN
// this is a no-op and Sentry is not even downloaded (dynamic import),
// so local dev and unconfigured builds are completely unaffected.
//
// Setup: create a free project at sentry.io (platform: React), copy the
// DSN, and set VITE_SENTRY_DSN in client/.env before `npm run build`.

const DSN = import.meta.env.VITE_SENTRY_DSN;

let sentry = null;

export async function initErrorTracking() {
  if (!DSN || sentry) return;
  try {
    const Sentry = await import("@sentry/react");
    Sentry.init({
      dsn: DSN,
      environment: import.meta.env.MODE,
      // Errors only — no performance tracing, keeps us well inside
      // Sentry's free tier (5k errors/month).
      tracesSampleRate: 0,
      // Don't send errors from local development.
      enabled: import.meta.env.PROD,
    });
    sentry = Sentry;
  } catch {
    // Tracking must never break the app.
  }
}

export function captureError(error, context) {
  if (!sentry) return;
  try {
    sentry.captureException(error, context ? { extra: context } : undefined);
  } catch {
    // ignore
  }
}
