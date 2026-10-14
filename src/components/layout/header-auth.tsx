"use client";
import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import {
  useWorkspaceAccess,
  workspaceHref,
} from "@/components/auth/workspace-access";
import type { WorkspaceAccess } from "@/lib/api/auth";

export function HeaderAuth() {
  const { isAuthenticated, user, logout } = useAuth();
  const access = useWorkspaceAccess();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const labels = {
    learner: "Student portal",
    instructor: "Instructor workspace",
    admin: "Admin portal",
  };
  const allowed = (Object.keys(labels) as (keyof WorkspaceAccess)[]).filter(
    (key) => access.data?.[key],
  );
  async function signOut() {
    setBusy(true);
    setError("");
    try {
      await logout();
    } catch {
      setError("Couldn’t sign out. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  if (isAuthenticated && user)
    return (
      <div className="flex flex-wrap items-center gap-2">
        {allowed.length === 1 ? (
          <Link
            href={workspaceHref(allowed[0])}
            className="academy-outline text-xs"
          >
            {labels[allowed[0]]}
          </Link>
        ) : allowed.length > 1 ? (
          <details className="relative">
            <summary className="academy-outline cursor-pointer text-xs">
              Workspaces
            </summary>
            <nav
              aria-label="Choose workspace"
              className="absolute right-0 top-full z-50 mt-2 w-56 space-y-1 rounded-xl border border-border-default bg-surface-raised p-2 shadow-lg"
            >
              {allowed.map((key) => (
                <Link
                  key={key}
                  href={workspaceHref(key)}
                  className="block rounded-lg px-3 py-2 text-sm hover:bg-surface-subtle"
                >
                  {labels[key]}
                </Link>
              ))}
            </nav>
          </details>
        ) : access.isPending ? (
          <span className="text-xs text-text-muted">Checking access…</span>
        ) : (
          <Link href="/learn" className="academy-outline text-xs">
            Check workspace access
          </Link>
        )}
        <Button
          disabled={busy}
          variant="quiet"
          size="sm"
          onClick={() => void signOut()}
          className="px-2 text-text-muted hover:text-text-primary"
          title="Sign out of Kybern"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only">{busy ? "Signing out…" : "Sign out"}</span>
        </Button>
        {error && (
          <p role="alert" className="w-full text-xs text-status-danger">
            {error}
          </p>
        )}
      </div>
    );
  return (
    <Link href="/login" className="hidden sm:inline-flex">
      <Button variant="quiet" size="sm">
        Sign in
      </Button>
    </Link>
  );
}
