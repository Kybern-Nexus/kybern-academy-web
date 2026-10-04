"use client";
import { isForbiddenError } from "@/lib/errors";
export function InstructorHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-text-accent">
          {eyebrow}
        </p>
        <h1 className="font-display mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1 text-sm leading-relaxed text-text-secondary">{description}</p>
      </div>
      {children}
    </header>
  );
}
export function InstructorRequestState({
  error,
  loading,
  empty,
  retry,
  children,
}: {
  error?: unknown;
  loading?: boolean;
  empty?: string;
  retry?: () => void;
  children?: React.ReactNode;
}) {
  if (error)
    return (
      <div className="p-6 text-sm" role="alert">
        <b className="font-semibold">
          {isForbiddenError(error)
            ? "Teaching access required"
            : "Unable to load this course"}
        </b>
        <p className="mt-2 text-sm leading-relaxed text-text-secondary">
          {isForbiddenError(error)
            ? "Ask an administrator to confirm your teaching permissions and active assignment for this exact course."
            : "The request failed. Please try again."}
        </p>
        {retry && (
          <button className="academy-outline mt-3 text-xs sm:text-sm font-semibold" onClick={retry}>
            Try again
          </button>
        )}
      </div>
    );
  if (loading)
    return (
      <p role="status" className="p-6 text-sm text-text-secondary">
        Loading…
      </p>
    );
  if (empty)
    return (
      <p className="p-10 text-center text-sm text-text-secondary">{empty}</p>
    );
  return children;
}
export function InstructorMetric({
  label,
  value,
  detail,
}: {
  label: string;
  value: React.ReactNode;
  detail?: string;
}) {
  return (
    <article className="academy-card p-4 sm:p-5">
      <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
        {label}
      </p>
      <p className="font-display mt-2 text-2xl sm:text-3xl font-bold">{value}</p>
      {detail && <p className="mt-1.5 text-xs text-text-muted">{detail}</p>}
    </article>
  );
}
export const instructorTime = (date: string) =>
  new Date(date).toLocaleString("en-GB", {
    timeZone: "Africa/Lagos",
    dateStyle: "medium",
    timeStyle: "short",
  });
