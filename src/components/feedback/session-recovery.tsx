"use client";
import { useAuth } from "@/hooks/use-auth";
import { ErrorState } from "./error-state";

export function SessionRecovery() {
  const auth = useAuth();
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <ErrorState
        title="We couldn’t check your session"
        message="Check your connection and try again. A connection problem does not mean you’ve been signed out."
        onRetry={() => void auth.refetchUser()}
      />
    </div>
  );
}
