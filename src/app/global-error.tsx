"use client";

import "@/styles/globals.css";

export default function GlobalError({
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-surface-canvas text-text-primary flex items-center justify-center p-4 antialiased">
        <div className="max-w-md w-full rounded-lg border border-border-default bg-surface-raised p-8 text-center shadow-2xl">
          <h1 className="text-xl font-bold text-text-primary mb-2">
            We couldn’t open Academy
          </h1>
          <p className="text-sm text-text-secondary mb-6 leading-relaxed">
            Please try opening the application again.
          </p>
          <button type="button" onClick={retry} className="academy-button">
            Reload application
          </button>
        </div>
      </body>
    </html>
  );
}
