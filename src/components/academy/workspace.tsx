"use client";
import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { listMyEnrollments } from "@/lib/api/academy";
import { useAuth } from "@/hooks/use-auth";
import { LoadingState } from "@/components/feedback/loading-state";
import { ErrorState } from "@/components/feedback/error-state";
import { EmptyState } from "@/components/feedback/empty-state";
import { isForbiddenError, isAuthError } from "@/lib/errors";
import Link from "next/link";

export function useEnrollments() {
  const { isAuthenticated, mustChangePassword } = useAuth();
  return useQuery({
    queryKey: ["enrollments", "me"],
    queryFn: listMyEnrollments,
    enabled: isAuthenticated && !mustChangePassword,
    staleTime: 60000,
  });
}
export function QueryState({
  pending,
  error,
  retry,
  children,
}: {
  pending: boolean;
  error?: unknown;
  retry?: () => void;
  children: ReactNode;
}) {
  if (pending) return <LoadingState />;
  if (error) {
    if (isAuthError(error)) {
      return (
        <ErrorState
          title="Session expired"
          message="Your session has expired. Please sign in again to access your learning portal."
          action={
            <Link className="academy-button" href="/login">
              Sign In Again →
            </Link>
          }
        />
      );
    }
    return (
      <ErrorState
        title={
          isForbiddenError(error)
            ? "Access unavailable"
            : "Unable to load this section"
        }
        message={
          isForbiddenError(error)
            ? "Your account does not currently have access to this content."
            : "Please try again. Your saved work is still available when the connection returns."
        }
        onRetry={retry}
      />
    );
  }
  return <>{children}</>;
}
export function NoEnrollments() {
  return (
    <EmptyState
      title="No course enrollments yet"
      description="You’re signed in to your Kybern account. Your courses appear here once you’re enrolled in an Academy programme."
      action={
        <Link className="academy-link" href="/academy">
          Explore Open Cohorts →
        </Link>
      }
    />
  );
}
export function Panel({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="academy-panel">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-base font-bold tracking-tight">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}
