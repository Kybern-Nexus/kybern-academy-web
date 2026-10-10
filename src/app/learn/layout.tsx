"use client";
import { useMobileNavigation } from "@/hooks/use-mobile-navigation";
import { SessionRecovery } from "@/components/feedback/session-recovery";
import { useRef } from "react";
import { AccountName } from "@/components/account/account-name";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import {
  getNotificationUnreadCount,
  getPublishedCourseCurriculum,
} from "@/lib/api/academy";
import { useEnrollments } from "@/components/academy/workspace";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { LoadingState } from "@/components/feedback/loading-state";
import {
  LayoutDashboard,
  BookOpen,
  FileCheck2,
  Terminal,
  MessageSquare,
  Receipt,
  Bell,
  Menu,
  X,
  ChartNoAxesColumn,
  GraduationCap,
  Settings,
  LogOut,
  Search,
} from "lucide-react";
const workspace = [
  { name: "Overview", href: "/learn", icon: LayoutDashboard },
  { name: "Courses & Sessions", href: "/learn/courses", icon: BookOpen },
  { name: "Assignments", href: "/learn/assignments", icon: FileCheck2 },
  {
    name: "Progress & results",
    href: "/learn/progress",
    icon: ChartNoAxesColumn,
  },
  {
    name: "Capstone & graduation",
    href: "/learn/graduation",
    icon: GraduationCap,
  },
  { name: "Break-It Labs", href: "/labs", icon: Terminal },
  { name: "Discussions", href: "/learn/discussions", icon: MessageSquare },
];
const account = [
  { name: "Tuition & Billing", href: "/learn/billing", icon: Receipt },
  { name: "Profile & settings", href: "/learn/settings", icon: Settings },
  { name: "Notifications", href: "/learn/notifications", icon: Bell },
];
export default function Layout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth();
  const [open, setOpen] = useState(false);
  const sidebarRef = useRef<HTMLElement>(null);
  const backgroundRef = useRef<HTMLDivElement>(null);
  useMobileNavigation(
    open,
    () => setOpen(false),
    sidebarRef,
    backgroundRef,
    1023,
    `${pathname}:${auth.isAuthenticated}`,
  );
  const [logoutError, setLogoutError] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const enrollments = useEnrollments();
  const enrollment =
    enrollments.data?.data.enrollments.find((e) =>
      pathname.startsWith(`/learn/courses/${e.courseId}`),
    ) ??
    enrollments.data?.data.enrollments.find((e) => e.status === "active") ??
    enrollments.data?.data.enrollments[0];
  const unread = useQuery({
    queryKey: ["notifications", "unread-count"],
    queryFn: getNotificationUnreadCount,
    enabled: auth.isAuthenticated && !auth.mustChangePassword,
    staleTime: 30000,
  });
  const curriculum = useQuery({
    queryKey: ["course", enrollment?.courseId, "curriculum"],
    queryFn: () => getPublishedCourseCurriculum(enrollment!.courseId),
    enabled: !!enrollment && auth.isAuthenticated && !auth.mustChangePassword,
    staleTime: 300000,
  });
  useEffect(() => {
    if (!auth.isLoading && !auth.sessionError && !auth.isAuthenticated)
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    if (!auth.isLoading && auth.isAuthenticated && auth.mustChangePassword)
      router.replace(
        `/first-login-password?redirect=${encodeURIComponent(pathname)}`,
      );
  }, [
    auth.isLoading,
    auth.sessionError,
    auth.isAuthenticated,
    auth.mustChangePassword,
    router,
    pathname,
  ]);
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((value) => !value);
      }
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, []);
  const title =
    [...workspace, ...account].find((item) =>
      item.href === "/learn"
        ? pathname === item.href
        : pathname.startsWith(item.href),
    )?.name ?? "Get set up";
  if (auth.isLoading) return <LoadingState />;
  if (auth.sessionError && !auth.isAuthenticated) return <SessionRecovery />;
  if (!auth.isAuthenticated) return null;
  if (auth.mustChangePassword) return null;
  const email = auth.user?.email ?? "";
  const renderNav = (items: typeof workspace) => (
    <>
      {items.map((item) => {
        const active =
          item.href === "/learn"
            ? pathname === item.href
            : pathname.startsWith(item.href);
        return (
          <Link
            aria-current={active ? "page" : undefined}
            className={`flex min-h-10 items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${active ? "nav-active font-semibold" : "text-text-secondary hover:bg-surface-subtle"}`}
            onClick={() => setOpen(false)}
            key={item.href}
            href={item.href}
          >
            <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="flex-1">{item.name}</span>
            {item.href === "/learn/notifications" &&
              !!unread.data?.data.count && (
                <span className="rounded bg-action-primary/15 px-1.5 text-xs font-semibold">
                  {unread.data.data.count}
                </span>
              )}
          </Link>
        );
      })}
    </>
  );
  return (
    <div className="academy-portal min-h-screen bg-surface-canvas">
      {open && (
        <button
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setOpen(false)}
          aria-label="Close navigation"
        />
      )}
      <aside
        ref={sidebarRef}
        id="learner-navigation"
        tabIndex={-1}
        aria-label="Learner navigation"
        className={`fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col border-r border-border-default bg-surface-card transition-transform ${open ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}
      >
        <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-border-default px-5">
          <Link href="/" className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-text-primary text-surface-canvas font-bold text-sm">
              K
            </span>
            <span>
              <b className="font-display block text-base tracking-[-.04em]">
                kybern
              </b>
              <span className="text-xs uppercase tracking-wider text-text-muted font-bold">
                Academy
              </span>
            </span>
          </Link>
          <button
            className="p-2 lg:hidden"
            aria-label="Close navigation"
            onClick={() => setOpen(false)}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-5">
          <p className="academy-eyebrow mb-2 px-3 text-text-muted">Workspace</p>
          <nav className="space-y-1">{renderNav(workspace)}</nav>
          <div className="mt-7">
            <div className="flex justify-between items-center px-3">
              <p className="academy-eyebrow text-text-muted">Your learning</p>
              <Link
                href="/learn/courses"
                className="text-xs font-medium text-text-accent hover:underline"
              >
                All weeks
              </Link>
            </div>
            {(curriculum.data?.data?.weeks ?? [])
              .slice()
              .sort((a, b) => a.position - b.position)
              .map((week) => (
                <Link
                  className="mt-2 flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-text-secondary hover:bg-surface-subtle"
                  href={`/learn/courses/${enrollment?.courseId}?week=${week.position}`}
                  onClick={() => setOpen(false)}
                  key={week.id}
                >
                  <span className="rounded bg-surface-subtle px-1.5 py-0.5 text-xs font-semibold">
                    {String(week.position).padStart(2, "0")}
                  </span>
                  <span className="truncate">{week.title}</span>
                </Link>
              ))}
          </div>
          <p className="academy-eyebrow mb-2 mt-7 px-3 text-text-muted">
            Account
          </p>
          <nav className="space-y-1">{renderNav(account)}</nav>
        </div>
        <div className="border-t border-border-default p-4">
          <Link
            href="/learn/settings"
            className="flex items-center gap-3 rounded-xl border border-border-default p-3"
          >
            <span className="academy-avatar h-9 w-9 text-xs font-semibold">
              {email.slice(0, 2).toUpperCase()}
            </span>
            <span className="min-w-0">
              <b className="block truncate text-sm font-semibold">
                <AccountName fallback={email} />
              </b>
              <span className="text-xs text-text-muted">
                {enrollment?.cohort.code ?? "Learner account"}
              </span>
            </span>
          </Link>
          <button
            className="mt-3 flex items-center gap-2 text-xs font-medium text-text-secondary hover:text-text-primary"
            onClick={async () => {
              try {
                await auth.logout();
                router.replace("/login");
              } catch {
                setLogoutError(true);
              }
            }}
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
          {logoutError && (
            <p role="alert" className="mt-2 text-xs text-status-danger">
              Unable to sign out. Please try again.
            </p>
          )}
        </div>
      </aside>
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent>
          <DialogTitle>Search your workspace</DialogTitle>
          <input
            aria-label="Search workspace"
            className="academy-input mt-4"
            placeholder="Find a page or published week…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <nav className="mt-3 max-h-80 overflow-y-auto">
            {[
              ...workspace,
              ...account,
              ...(curriculum.data?.data?.weeks ?? []).map((w) => ({
                name: `Week ${w.position} · ${w.title}`,
                href: `/learn/courses/${enrollment?.courseId}?week=${w.position}`,
              })),
            ]
              .filter((item) =>
                item.name.toLowerCase().includes(search.toLowerCase()),
              )
              .map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => {
                    setSearchOpen(false);
                    setSearch("");
                  }}
                  className="block rounded-lg p-3 text-xs hover:bg-surface-soft"
                >
                  {item.name}
                </Link>
              ))}
          </nav>
        </DialogContent>
      </Dialog>
      <div ref={backgroundRef} className="lg:pl-[260px]">
        <header
          className={`sticky top-0 z-20 flex ${pathname === "/learn" ? "h-[72px]" : "h-[64px]"} items-center justify-between gap-3 border-b border-border-default bg-surface-canvas/95 px-4 backdrop-blur sm:px-7`}
        >
          <div className="flex items-center gap-3">
            <button
              className="p-2 lg:hidden"
              aria-label="Open navigation"
              aria-expanded={open}
              aria-controls="learner-navigation"
              onClick={() => setOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="hidden text-xs text-text-muted sm:inline">
              Academy ›
            </span>
            <span className="text-sm font-semibold">{title}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSearchOpen(true)}
              className="hidden h-9 items-center gap-2 rounded-lg border border-border-default bg-surface-card px-3 text-xs text-text-muted sm:flex"
            >
              <Search className="h-3.5 w-3.5" />
              Search{" "}
              <kbd className="ml-5 rounded border border-border-default px-1.5 py-0.5 text-xs">
                ⌘ K
              </kbd>
            </button>
            <ThemeSwitcher />
            <Link
              href="/learn/notifications"
              className="relative rounded-lg p-2 text-text-secondary"
              aria-label={`Notifications${unread.data ? `, ${unread.data.data.count} unread` : ""}`}
            >
              <Bell className="h-4 w-4" />
              {!!unread.data?.data.count && (
                <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-action-primary" />
              )}
            </Link>
          </div>
        </header>
        <div>{children}</div>
        <footer className="mx-4 mt-9 border-t border-border-default py-4 text-xs text-text-muted sm:mx-7">
          Kybern Academy · Learn with purpose.
        </footer>
      </div>
    </div>
  );
}
