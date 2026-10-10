"use client";
import { useMobileNavigation } from "@/hooks/use-mobile-navigation";
import { SessionRecovery } from "@/components/feedback/session-recovery";
import { useRef } from "react";
import { AccountName } from "@/components/account/account-name";
import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { InstructorNav } from "@/components/instructor/instructor-nav";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";
import {
  Bell,
  Menu,
  X,
  ShieldCheck,
  LogOut,
  Layers,
  Settings2,
  ExternalLink,
} from "lucide-react";
export default function Layout({ children }: { children: React.ReactNode }) {
  const auth = useAuth(),
    router = useRouter(),
    path = usePathname();
  const [open, setOpen] = useState(false);
  const sidebarRef = useRef<HTMLElement>(null);
  const backgroundRef = useRef<HTMLDivElement>(null);
  useMobileNavigation(
    open,
    () => setOpen(false),
    sidebarRef,
    backgroundRef,
    1023,
    `${path}:${auth.isAuthenticated}`,
  );
  const [error, setError] = useState(false);
  useEffect(() => {
    if (!auth.isLoading && !auth.sessionError && !auth.isAuthenticated) {
      router.replace(`/login?redirect=${encodeURIComponent(path)}`);
    } else if (
      !auth.isLoading &&
      auth.isAuthenticated &&
      auth.mustChangePassword
    ) {
      router.replace(
        `/first-login-password?redirect=${encodeURIComponent(path)}`,
      );
    }
  }, [
    auth.isLoading,
    auth.sessionError,
    auth.isAuthenticated,
    auth.mustChangePassword,
    router,
    path,
  ]);
  if (auth.isLoading) return <p className="p-8">Loading workspace…</p>;
  if (auth.sessionError && !auth.isAuthenticated) return <SessionRecovery />;
  if (!auth.isAuthenticated) return null;
  if (auth.mustChangePassword) return null;
  return (
    <div className="academy-instructor min-h-screen">
      {open && (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-black/35 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        ref={sidebarRef}
        id="instructor-navigation"
        aria-label="Instructor navigation"
        tabIndex={-1}
        className={`fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col border-r border-border-default bg-surface-paper ${open ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}
      >
        <div className="flex h-[72px] items-center gap-3 border-b border-border-default px-5">
          <Link href="/" className="flex items-center gap-2.5">
            <b className="grid h-9 w-9 place-items-center rounded-[11px] bg-surface-inverse text-text-inverse text-sm">
              K
            </b>
            <span>
              <b className="font-display block text-base tracking-[-.04em]">
                kybern
              </b>
              <small className="text-xs uppercase tracking-wider text-text-muted font-bold">
                Academy
              </small>
            </span>
          </Link>
          <button
            aria-label="Close navigation"
            className="ml-auto lg:hidden"
            onClick={() => setOpen(false)}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="border-b border-border-default p-3">
          <Link
            href="/instructor"
            className="flex items-center gap-2.5 rounded-lg border border-border-default bg-surface-card px-3 py-2.5"
          >
            <Layers className="h-4 w-4 text-text-accent" />
            <span>
              <b className="block text-xs font-semibold">Teaching courses</b>
              <small className="text-xs text-text-muted">
                Open your course workspace
              </small>
            </span>
          </Link>
        </div>
        <div
          className="flex-1 overflow-y-auto px-3.5 py-5"
          onClick={() => setOpen(false)}
        >
          <p className="academy-eyebrow mb-2 px-3 text-text-muted">
            Teaching workspace
          </p>
          <div className="instructor-sidebar">
            <InstructorNav />
          </div>
          <p className="academy-eyebrow mb-2 mt-7 px-3 text-text-muted">
            Your account
          </p>
          <nav className="space-y-1">
            <Link
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${path === "/instructor/settings" ? "bg-surface-gold text-text-accent font-semibold" : "text-text-muted hover:text-text-primary hover:bg-surface-soft"}`}
              aria-current={
                path === "/instructor/settings" ? "page" : undefined
              }
              href="/instructor/settings"
            >
              <Settings2 className="h-4 w-4" />
              Profile & settings
            </Link>
            <Link
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${path === "/instructor/notifications" ? "bg-surface-gold text-text-accent font-semibold" : "text-text-muted hover:text-text-primary hover:bg-surface-soft"}`}
              aria-current={
                path === "/instructor/notifications" ? "page" : undefined
              }
              href="/instructor/notifications"
            >
              <Bell className="h-4 w-4" />
              Notifications
            </Link>
          </nav>
          <div className="mt-7 rounded-xl border border-border-default bg-surface-card p-3.5">
            <p className="flex items-center gap-2 text-xs font-semibold">
              <ShieldCheck className="h-4 w-4 text-text-sage" />
              Teaching access
            </p>
            <p className="mt-2 text-xs leading-relaxed text-text-muted">
              Course access and teaching actions are checked by the Academy
              service.
            </p>
          </div>
        </div>
        <div className="border-t border-border-default p-4">
          <p className="truncate text-sm font-semibold">
            <AccountName fallback={auth.user?.email ?? ""} />
          </p>
          <p className="mt-1 text-xs text-text-muted">Signed-in account</p>
          <button
            className="mt-3 flex items-center gap-2 text-xs font-medium text-text-secondary hover:text-text-primary"
            onClick={async () => {
              try {
                await auth.logout();
                router.replace("/login");
              } catch {
                setError(true);
              }
            }}
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
          {error && (
            <p role="alert" className="mt-2 text-xs text-status-danger">
              Unable to sign out.
            </p>
          )}
        </div>
      </aside>
      <div ref={backgroundRef} className="lg:pl-[260px]">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border-default bg-surface-paper/95 px-4 backdrop-blur sm:px-7">
          <div className="flex items-center gap-3">
            <button
              aria-label="Open navigation"
              aria-expanded={open}
              aria-controls="instructor-navigation"
              onClick={() => setOpen(true)}
              className="lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-xs text-text-muted">
              Instructor workspace ›
            </span>
            <b className="text-sm font-semibold">
              {(
                {
                  "/instructor": "Overview",
                  "/instructor/curriculum": "Curriculum studio",
                  "/instructor/assignments": "Assignments",
                  "/instructor/grading": "Grading queue",
                  "/instructor/sessions": "Live sessions",
                  "/instructor/labs": "Break-It Labs",
                  "/instructor/courses": "My courses",
                  "/instructor/discussions": "Threads",
                  "/instructor/notifications": "Notifications",
                  "/instructor/settings": "Account & security",
                } as Record<string, string>
              )[path] || "Workspace"}
            </b>
          </div>
          <div className="flex items-center gap-2">
            <ThemeSwitcher />
            {path === "/instructor/labs" ? (
              <Link href="/labs" className="academy-outline text-xs">
                <ExternalLink className="h-3 w-3" />
                Public showcase
              </Link>
            ) : (
              <Link href="/instructor/notifications" aria-label="Notifications">
                <Bell className="h-4 w-4" />
              </Link>
            )}
          </div>
        </header>
        <Suspense
          fallback={
            <p className="p-8 text-sm" role="status">
              Loading workspace…
            </p>
          }
        >
          {children}
        </Suspense>
      </div>
    </div>
  );
}
