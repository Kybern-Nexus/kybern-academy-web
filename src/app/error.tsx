"use client";
import Link from "next/link";
import { ErrorState } from "@/components/feedback/error-state";
export default function PageError({
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <ErrorState
        title="This page couldn’t load"
        message="Try opening it again. Your saved work has not been removed."
        onRetry={retry}
        action={
          <Link href="/" className="academy-outline">
            Back to Academy
          </Link>
        }
      />
    </div>
  );
}
