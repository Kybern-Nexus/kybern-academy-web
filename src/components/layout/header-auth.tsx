"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { getWorkspaceAccess } from "@/lib/api/auth";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, LogOut } from "lucide-react";

export function HeaderAuth() {
  const { isAuthenticated, user, logout, sessionId, mustChangePassword } =
    useAuth();
  const { data } = useQuery({
    queryKey: ["academy-workspaces", user?.id, sessionId],
    queryFn: getWorkspaceAccess,
    enabled: isAuthenticated && !mustChangePassword,
  });
  const [signingOut, setSigningOut] = useState(false);
  const [logoutFailed, setLogoutFailed] = useState(false);
  async function signOut() {
    setSigningOut(true);
    setLogoutFailed(false);
    try {
      await logout();
    } catch {
      setLogoutFailed(true);
    } finally {
      setSigningOut(false);
    }
  }

  if (isAuthenticated && user) {
    return (
      <div className="flex items-center gap-2">
        {mustChangePassword && (
          <Link
            href="/first-login-password"
            className="academy-outline text-xs"
          >
            Update password
          </Link>
        )}
        {!mustChangePassword && data?.learner && (
          <Link href="/learn" className="academy-outline text-xs">
            <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
            Learner workspace
          </Link>
        )}
        {!mustChangePassword && data?.instructor && (
          <Link href="/instructor" className="academy-outline text-xs">
            <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
            Instructor workspace
          </Link>
        )}
        <Button
          variant="quiet"
          size="sm"
          onClick={() => void signOut()}
          disabled={signingOut}
          className="text-text-muted hover:text-text-primary px-2"
          title="Sign out"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only">Sign out</span>
        </Button>
        {logoutFailed && (
          <p role="alert" className="text-xs text-status-danger">
            Couldn’t sign out. Please try again.
          </p>
        )}
      </div>
    );
  }

  return (
    <Link href="/login" className="hidden sm:inline-flex">
      <Button variant="quiet" size="sm">
        Sign in
      </Button>
    </Link>
  );
}
