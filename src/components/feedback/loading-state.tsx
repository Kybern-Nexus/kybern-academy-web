import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LoadingStateProps {
  label?: string;
  className?: string;
}

export function LoadingState({
  label = "Loading content...",
  className,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex min-h-[220px] flex-col items-center justify-center p-8 text-center",
        className
      )}
    >
      <Loader2 className="h-7 w-7 animate-spin text-action-primary" aria-hidden="true" />
      <p className="mt-3 text-sm text-text-secondary">{label}</p>
      <span className="sr-only">{label}</span>
    </div>
  );
}
