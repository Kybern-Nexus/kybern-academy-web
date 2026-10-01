"use client";

import * as React from "react";
import "@/styles/globals.css";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("Critical root error caught:", error.message);
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-900 text-slate-50 flex items-center justify-center p-4 antialiased">
        <div className="max-w-md w-full rounded-lg border border-slate-700 bg-slate-800 p-8 text-center shadow-2xl">
          <h1 className="text-xl font-bold text-white mb-2">
            System Interruption
          </h1>
          <p className="text-sm text-slate-300 mb-6 leading-relaxed">
            The application experienced an unexpected critical error.
          </p>
          {error.digest && (
            <p className="font-mono text-xs text-slate-400 mb-6">
              Reference: {error.digest}
            </p>
          )}
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-md bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Reload application
          </button>
        </div>
      </body>
    </html>
  );
}
