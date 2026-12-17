import React from "react";
import { captureError } from "@/lib/errorTracking";

// Catches render crashes anywhere below it so users see a friendly
// fallback instead of a blank page, and reports the error to Sentry
// (when configured) with the page it happened on.
export default class ErrorBoundary extends React.Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    captureError(error, {
      page: window.location.pathname,
      componentStack: info?.componentStack,
    });
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-semibold">Something went wrong</h1>
          <p className="mt-2 text-sm opacity-70">
            This page hit an unexpected error. It has been reported — please
            reload to continue.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-5 rounded-full px-5 py-2 text-sm font-medium"
            style={{ background: "var(--accent, #6366f1)", color: "#fff" }}
          >
            Reload page
          </button>
        </div>
      </div>
    );
  }
}
