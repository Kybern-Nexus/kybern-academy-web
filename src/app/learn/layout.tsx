"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { listMyEnrollments, getNotificationUnreadCount } from "@/lib/api/academy";
import { useTheme } from "@/providers/theme-provider";
import {
  LayoutDashboard,
  BookOpen,
  FileCheck2,
  Terminal,
  MessageSquare,
  Receipt,
  Bell,
  Search,
  Moon,
  Sun,
  Menu,
  X,
  ChevronRight,
  ChevronsUpDown,
  CalendarClock,
  ArrowUpRight,
  Check,
} from "lucide-react";

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
  badge?: number | string;
  dot?: boolean;
}

const workspaceNavItems: NavItem[] = [
  { name: "Overview", href: "/learn", icon: LayoutDashboard, exact: true },
  { name: "Courses & Sessions", href: "/learn/courses", icon: BookOpen },
  { name: "Assignments", href: "/learn/assignments", icon: FileCheck2, badge: 2 },
  { name: "Break-It Labs", href: "/learn/labs", icon: Terminal },
  { name: "Discussions", href: "/learn/discussions", icon: MessageSquare, dot: true },
];

const accountNavItems: NavItem[] = [
  { name: "Tuition & Billing", href: "/learn/billing", icon: Receipt },
  { name: "Notifications", href: "/learn/notifications", icon: Bell },
];

import { COURSE_WEEKS } from "@/lib/academy-weeks";

export default function LearnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [searchToast, setSearchToast] = useState<string | null>(null);

  const showFeedback = (msg: string) => {
    setSearchToast(msg);
    setTimeout(() => setSearchToast(null), 2500);
  };

  const { data: enrollmentsData } = useQuery({
    queryKey: ["enrollments", "me"],
    queryFn: () => listMyEnrollments(),
    enabled: isAuthenticated,
    staleTime: 60 * 1000,
  });

  const { data: unreadData } = useQuery({
    queryKey: ["notifications", "unread-count"],
    queryFn: getNotificationUnreadCount,
    enabled: isAuthenticated,
    staleTime: 30 * 1000,
  });

  const unreadCount = unreadData?.data?.count || 3;
  const enrollments = enrollmentsData?.data?.enrollments || [];
  const activeEnrollment = enrollments.find((e) => e.status === "active") || enrollments[0];

  // Helper to determine active route
  const isNavActive = (item: NavItem) => {
    if (item.exact) {
      return pathname === item.href;
    }
    return pathname.startsWith(item.href);
  };

  // Keyboard shortcut for Cmd/Ctrl + K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        showFeedback("Quick search: Filter courses, assignments, and discussions");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Derive page crumb
  const getCrumbTitle = () => {
    if (pathname === "/learn") return "Overview";
    if (pathname.startsWith("/learn/courses")) return "Courses & Sessions";
    if (pathname.startsWith("/learn/assignments")) return "Assignments";
    if (pathname.startsWith("/learn/labs")) return "Break-It Labs";
    if (pathname.startsWith("/learn/discussions")) return "Discussions";
    if (pathname.startsWith("/learn/billing")) return "Tuition & Billing";
    if (pathname.startsWith("/learn/notifications")) return "Notifications";
    return "Learner Workspace";
  };

  // User initials
  const initials = user?.email
    ? user.email.slice(0, 2).toUpperCase()
    : "AM";

  const displayName = user?.email
    ? user.email.split("@")[0].replace(/[._-]/g, " ")
    : "Adaeze Mensah";

  const cohortLabel = activeEnrollment
    ? `Cohort ${activeEnrollment.cohort.code}`
    : "Cohort 09 · Active";

  return (
    <div className="min-h-screen bg-[#f8f7f4] dark:bg-[#141612] text-[#20231f] dark:text-[#f1efe8]">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-[2px] lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* Fixed Left Sidebar */}
      <aside
        id="sidebar"
        className={`fixed inset-y-0 left-0 z-40 flex w-[252px] flex-col border-r border-[#e8e5de] bg-[#fffefa] transition-transform duration-200 dark:border-[#34362f] dark:bg-[#1a1d18] ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* Brand Header */}
        <div className="flex h-[72px] items-center justify-between border-b border-[#efede7] px-5 dark:border-[#34362f]">
          <Link href="/" className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-[11px] bg-[#20231f] text-white dark:bg-white dark:text-[#20231f] transition-colors">
              <span className="font-display text-sm font-extrabold">K</span>
            </span>
            <span className="leading-tight">
              <span className="font-display block text-[15px] font-extrabold tracking-[-.06em] text-[#20231f] dark:text-[#f1efe8]">
                kybern
              </span>
              <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[.17em] text-[#85847b] dark:text-[#aaa99f]">
                Academy
              </span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-zinc-500 hover:bg-[#f0eee8] dark:hover:bg-[#252822] lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Nav Content */}
        <div className="scroll-hide flex-1 overflow-y-auto px-3.5 py-5">
          {/* Section: Workspace */}
          <p className="mb-2 px-3 text-[9px] font-bold uppercase tracking-[.15em] text-[#96958d] dark:text-[#7d7c75]">
            Workspace
          </p>
          <nav className="space-y-1" aria-label="Student portal navigation">
            {workspaceNavItems.map((item) => {
              const active = isNavActive(item);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex h-10 items-center gap-3 rounded-lg px-3 text-[11px] font-medium transition-all ${
                    active
                      ? "nav-active font-semibold"
                      : "text-[#696a62] hover:bg-[#f0eee8] dark:text-[#b5b4aa] dark:hover:bg-[#23251f]"
                  }`}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1 truncate">{item.name}</span>
                  {item.badge !== undefined && (
                    <span className="rounded-full bg-[#f1ead7] dark:bg-[#302b1d] px-1.5 py-0.5 text-[9px] font-bold text-[#7c6328] dark:text-[#e4c676]">
                      {item.badge}
                    </span>
                  )}
                  {item.dot && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#c39a3b]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Section: Your Learning */}
          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between px-3">
              <p className="text-[9px] font-bold uppercase tracking-[.15em] text-[#96958d] dark:text-[#7d7c75]">
                Your learning
              </p>
              <Link
                href="/learn/courses"
                className="text-[8px] font-bold text-[#80672d] dark:text-[#d0a94e] hover:underline"
              >
                All weeks
              </Link>
            </div>
            <nav className="space-y-0.5" aria-label="Weekly modules">
              <Link
                href="/learn/courses"
                className="week-nav-link flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[10px] font-medium text-[#696a62] hover:bg-[#f0eee8] dark:text-[#b5b4aa] dark:hover:bg-[#23251f]"
              >
                <span className="grid h-4 w-4 place-items-center rounded bg-[#f0eee8] dark:bg-[#292b24] text-[8px] font-bold text-[#77776f] dark:text-[#aaa99f]">
                  ✦
                </span>
                <span className="flex-1 truncate">All weeks (12)</span>
                <ArrowUpRight className="h-3 w-3 opacity-60" />
              </Link>
              {COURSE_WEEKS.map((w) => {
                const weekNum = String(w.weekNumber).padStart(2, "0");
                const targetCourseId = activeEnrollment?.courseId || "course-123";
                return (
                  <Link
                    key={w.weekNumber}
                    href={`/learn/courses/${targetCourseId}?week=${w.weekNumber}`}
                    onClick={() => setSidebarOpen(false)}
                    className="week-nav-link flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[10px] font-medium text-[#696a62] hover:bg-[#f0eee8] dark:text-[#b5b4aa] dark:hover:bg-[#23251f]"
                  >
                    <span className="grid h-4 w-4 place-items-center rounded bg-[#f0eee8] dark:bg-[#292b24] text-[8px] font-bold text-[#77776f] dark:text-[#aaa99f]">
                      {weekNum}
                    </span>
                    <span className="flex-1 truncate">{w.title}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Section: Account */}
          <p className="mb-2 mt-7 px-3 text-[9px] font-bold uppercase tracking-[.15em] text-[#96958d] dark:text-[#7d7c75]">
            Account
          </p>
          <nav className="space-y-1" aria-label="Account navigation">
            {accountNavItems.map((item) => {
              const active = isNavActive(item);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex h-10 items-center gap-3 rounded-lg px-3 text-[11px] font-medium transition-all ${
                    active
                      ? "nav-active font-semibold"
                      : "text-[#696a62] hover:bg-[#f0eee8] dark:text-[#b5b4aa] dark:hover:bg-[#23251f]"
                  }`}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1 truncate">{item.name}</span>
                  {item.href === "/learn/notifications" && unreadCount > 0 && (
                    <span className="rounded-full bg-[#f4eee0] dark:bg-[#302b1d] px-1.5 py-0.5 text-[9px] font-bold text-[#80672d] dark:text-[#e4c676]">
                      {unreadCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* This Week Highlight Card */}
          <div className="mt-7 rounded-xl border border-[#e8e5de] bg-[#f8f7f4] p-3.5 dark:border-[#34362f] dark:bg-[#20231f]">
            <div className="flex items-center gap-2">
              <CalendarClock className="h-3.5 w-3.5 text-[#8e712d] dark:text-[#d0a94e]" />
              <p className="text-[9px] font-bold uppercase tracking-wider text-[#85847b] dark:text-[#aaa99f]">
                This week
              </p>
            </div>
            <p className="font-display mt-2 text-[13px] font-bold text-[#20231f] dark:text-[#f1efe8]">
              3 live touchpoints
            </p>
            <p className="mt-1 text-[9px] leading-4 text-[#77776f] dark:text-[#aaa99f]">
              Lecture, lab review, and peer code review.
            </p>
            <Link
              href="/learn/courses"
              className="mt-3 block text-[9px] font-bold text-[#80672d] dark:text-[#d0a94e] hover:underline"
            >
              View weekly cadence →
            </Link>
          </div>
        </div>

        {/* Profile Footer */}
        <div className="relative border-t border-[#efede7] p-3.5 dark:border-[#34362f]">
          {profileMenuOpen && (
            <div className="absolute bottom-16 left-3.5 right-3.5 rounded-xl border border-[#e8e5de] bg-white p-1.5 shadow-xl dark:border-[#383a32] dark:bg-[#1d201b]">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(false);
                  showFeedback("Profile & account settings opened");
                }}
                className="w-full rounded-lg px-3 py-2 text-left text-[11px] text-[#20231f] hover:bg-[#f0eee8] dark:text-[#f1efe8] dark:hover:bg-[#252822] transition-colors"
              >
                Account settings
              </button>
              <button
                type="button"
                onClick={async () => {
                  setProfileMenuOpen(false);
                  await logout();
                  router.push("/login");
                }}
                className="w-full rounded-lg px-3 py-2 text-left text-[11px] font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
              >
                Sign out
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setProfileMenuOpen(!profileMenuOpen)}
            className="flex w-full items-center gap-3 rounded-xl border border-[#e8e5de] bg-white p-2.5 text-left hover:bg-[#f8f7f4] dark:border-[#383a32] dark:bg-[#20231f] dark:hover:bg-[#252822] transition-colors"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#e6e1d4] dark:bg-[#343026] text-[9px] font-bold text-[#655735] dark:text-[#e4c676]">
              {initials}
            </span>
            <span className="min-w-0 flex-1">
              <b className="block truncate text-[10px] font-semibold text-[#20231f] dark:text-[#f1efe8]">
                {displayName}
              </b>
              <small className="mt-0.5 block truncate text-[9px] text-[#85847b] dark:text-[#aaa99f]">
                {cohortLabel}
              </small>
            </span>
            <ChevronsUpDown className="h-3.5 w-3.5 text-[#85847b] dark:text-[#aaa99f]" />
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="min-h-screen lg:pl-[252px]">
        {/* Sticky Header */}
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-[#e9e6df] bg-[#f8f7f4]/95 px-4 backdrop-blur-xl dark:border-[#34362f] dark:bg-[#141612]/95 sm:px-7 transition-colors">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="-ml-1 rounded-lg p-2 text-[#696a62] hover:bg-[#ebe9e2] dark:text-[#b5b4aa] dark:hover:bg-[#23251f] lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="hidden items-center gap-2 text-[10px] text-[#96958d] dark:text-[#88877e] sm:flex">
              <Link href="/" className="hover:text-[#505148] dark:hover:text-[#f1efe8]">
                Academy
              </Link>
              <ChevronRight className="h-3 w-3" />
              <span className="font-semibold text-[#505148] dark:text-[#f1efe8]">
                {getCrumbTitle()}
              </span>
            </div>

            <span className="text-[11px] font-semibold text-[#505148] dark:text-[#f1efe8] sm:hidden">
              {getCrumbTitle()}
            </span>

            <span className="ml-1 rounded-md border border-[#e5e2da] bg-white px-2 py-0.5 text-[8px] font-semibold uppercase tracking-wide text-[#85847b] dark:border-[#383a32] dark:bg-[#20231f] dark:text-[#aaa99f]">
              {activeEnrollment ? activeEnrollment.cohort.code : "Preview workspace"}
            </span>
          </div>

          {/* Right Header Utilities */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Search Button */}
            <button
              type="button"
              onClick={() => showFeedback("Search courses, assignments, and discussions (⌘ K)")}
              className="hidden h-9 items-center gap-2 rounded-lg border border-[#e5e2da] bg-white px-3 text-[10px] text-[#85847b] hover:border-[#cfc9bb] dark:border-[#383a32] dark:bg-[#1d201b] dark:text-[#aaa99f] dark:hover:border-[#52554a] sm:flex transition-colors"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Search</span>
              <span className="ml-6 rounded border border-[#e5e2da] bg-[#f8f7f4] px-1.5 py-0.5 text-[8px] font-mono dark:border-[#383a32] dark:bg-[#252822]">
                ⌘ K
              </span>
            </button>

            {/* Dark / Light Mode Toggle */}
            <button
              type="button"
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              className="grid h-9 w-9 place-items-center rounded-lg text-[#696a62] hover:bg-[#ebe9e2] dark:text-[#b5b4aa] dark:hover:bg-[#23251f] transition-colors"
              aria-label={resolvedTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
              {resolvedTheme === "dark" ? (
                <Sun className="h-4 w-4 text-[#e4c676]" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="relative grid h-9 w-9 place-items-center rounded-lg text-[#696a62] hover:bg-[#ebe9e2] dark:text-[#b5b4aa] dark:hover:bg-[#23251f] transition-colors"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#c39a3b] ring-2 ring-[#f8f7f4] dark:ring-[#141612]" />
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 top-11 z-50 w-[310px] rounded-xl border border-[#e8e5de] bg-[#fffefa] p-4 shadow-xl dark:border-[#383a32] dark:bg-[#1a1d18]">
                  <div className="flex items-center justify-between">
                    <b className="text-[11px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                      Notifications
                    </b>
                    <Link
                      href="/learn/notifications"
                      onClick={() => setNotificationsOpen(false)}
                      className="text-[9px] font-bold text-[#866b2c] dark:text-[#d0a94e] hover:underline"
                    >
                      See all
                    </Link>
                  </div>
                  <div className="mt-3 space-y-3">
                    <div className="flex gap-2.5">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#c39a3b]" />
                      <div>
                        <p className="text-[9px] font-semibold text-[#20231f] dark:text-[#f1efe8]">
                          Lab checkpoint feedback is ready
                        </p>
                        <p className="mt-0.5 text-[8px] text-[#85847b] dark:text-[#aaa99f]">
                          Your instructor left notes · 2 hours ago
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2.5">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#c39a3b]" />
                      <div>
                        <p className="text-[9px] font-semibold text-[#20231f] dark:text-[#f1efe8]">
                          Architecture lecture tomorrow
                        </p>
                        <p className="mt-0.5 text-[8px] text-[#85847b] dark:text-[#aaa99f]">
                          Cohort 09 · 18:00 UTC
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2.5">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                      <div>
                        <p className="text-[9px] font-semibold text-[#20231f] dark:text-[#f1efe8]">
                          New reply in your cohort discussion
                        </p>
                        <p className="mt-0.5 text-[8px] text-[#85847b] dark:text-[#aaa99f]">
                          Tracing retries without losing context · Yesterday
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Learner Avatar */}
            <span className="ml-1 grid h-8 w-8 place-items-center rounded-full bg-[#e6e1d4] dark:bg-[#343026] text-[9px] font-bold text-[#655735] dark:text-[#e4c676] sm:hidden">
              {initials}
            </span>
          </div>
        </header>

        {/* Page Children Content */}
        <main className="min-h-[calc(100vh-72px)] flex flex-col justify-between">
          <div className="flex-1">{children}</div>

          {/* Student Portal Clean Footer */}
          <footer className="mx-auto w-full max-w-[1440px] px-4 sm:px-7 mt-9 flex flex-col gap-2 border-t border-[#e8e5de] dark:border-[#34362f] py-4 text-[8px] text-[#96958d] dark:text-[#85847b] sm:flex-row sm:items-center sm:justify-between">
            <span>Kybern Academy · Learn with purpose.</span>
            <span className="flex items-center gap-3">
              <a href="mailto:academy@kybern.io" className="hover:text-[#505148] dark:hover:text-[#eeeDE7] transition-colors">
                Support
              </a>
              <a href="/privacy" className="hover:text-[#505148] dark:hover:text-[#eeeDE7] transition-colors">
                Privacy
              </a>
              <span>Sample data for preview</span>
            </span>
          </footer>
        </main>
      </div>

      {/* Floating Feedback Toast */}
      {searchToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 rounded-xl bg-[#20231f] px-4 py-3 text-[10px] font-medium text-white shadow-xl dark:bg-[#1a1d18] dark:border dark:border-[#383a32] flex items-center gap-2"
        >
          <Check className="h-3.5 w-3.5 text-[#c39a3b]" />
          <span>{searchToast}</span>
        </div>
      )}
    </div>
  );
}
