"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, LogOut } from "lucide-react";

export function HeaderAuth() {
  const { isAuthenticated, user, logout } = useAuth();

  if (isAuthenticated && user) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/learn">
          <Button variant="secondary" size="sm" className="hidden sm:inline-flex gap-1.5 font-medium">
            <LayoutDashboard className="h-3.5 w-3.5 text-action-primary" aria-hidden="true" />
            <span>Workspace</span>
          </Button>
        </Link>
        <Button
          variant="quiet"
          size="sm"
          onClick={() => logout()}
          className="text-text-muted hover:text-text-primary px-2"
          title="Sign out"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only">Sign out</span>
        </Button>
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
