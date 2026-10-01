"use client";

import * as React from "react";
import { ErrorState } from "@/components/feedback/error-state";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    // Log sanitized error without leaking sensitive credentials
    console.error("Application error boundary triggered:", error.message);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-xl items-center justify-center px-4 py-12">
      <ErrorState
        title="We encountered an issue loading this page"
        message="An unexpected error occurred. Your form inputs and drafts remain protected."
        requestId={error.digest}
        onRetry={reset}
      />
    </div>
  );
}
