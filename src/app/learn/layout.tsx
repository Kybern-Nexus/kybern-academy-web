"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { listMyEnrollments, getNotificationUnreadCount } from "@/lib/api/academy";
import {
  LayoutDashboard,
  BookOpen,
  FileCheck2,
  Terminal,
  MessageSquare,
  CreditCard,
  Bell,
  ChevronRight,
  Sparkles,
  Menu,
  X,
  GraduationCap,
  ExternalLink,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
}

const navItems: NavItem[] = [
  { name: "Overview", href: "/learn", icon: LayoutDashboard, exact: true },
  { name: "Courses & Sessions", href: "/learn/courses", icon: BookOpen },
  { name: "Assignments", href: "/learn/assignments", icon: FileCheck2 },
  { name: "Break-It Labs", href: "/learn/labs", icon: Terminal },
  { name: "Discussions", href: "/learn/discussions", icon: MessageSquare },
  { name: "Tuition & Billing", href: "/learn/billing", icon: CreditCard },
  { name: "Notifications", href: "/learn/notifications", icon: Bell },
];

export default function LearnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  const unreadCount = unreadData?.data?.count || 0;

  const enrollments = enrollmentsData?.data?.enrollments || [];
  const activeEnrollment = enrollments.find((e) => e.status === "active") || enrollments[0];

  const isCurrentActive = (item: NavItem) => {
    if (item.exact) {
      return pathname === item.href;
    }
    return pathname.startsWith(item.href);
  };

  return (
    <div className="min-h-screen bg-surface-canvas">
      {/* Mobile Top Bar */}
      <div className="lg:hidden border-b border-border-default bg-surface-raised px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-control bg-action-primary text-text-inverse font-mono font-bold text-xs">
              K
            </span>
            <div className="text-xs">
              <span className="font-semibold text-text-primary block">Learner Workspace</span>
              {activeEnrollment && (
                <span className="text-text-muted truncate max-w-[180px] block">
                  {activeEnrollment.course.name}
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-control p-1.5 text-text-secondary hover:bg-surface-subtle hover:text-text-primary"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <nav className="mt-3 pt-3 border-t border-border-subtle space-y-1">
            {navItems.map((item) => {
              const active = isCurrentActive(item);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3 py-2 text-sm font-medium rounded-control transition-colors ${
                    active
                      ? "bg-action-primary/10 text-action-primary"
                      : "text-text-secondary hover:bg-surface-subtle hover:text-text-primary"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-4 w-4" />
                    <span>{item.name}</span>
                  </div>
                  {item.href === "/learn/notifications" && unreadCount > 0 && (
                    <span className="rounded-full bg-action-primary px-1.5 py-0.5 text-[10px] font-mono font-bold text-text-inverse">
                      {unreadCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        )}
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Desktop Left Sidebar */}
          <aside className="hidden lg:block w-64 shrink-0">
            <div className="sticky top-24 space-y-6">
              {/* Cohort Card */}
              {activeEnrollment ? (
                <div className="rounded-panel border border-border-default bg-surface-raised p-4 shadow-2xs">
                  <div className="flex items-center gap-2 mb-2">
                    <StatusBadge status="brand" size="sm">
                      <Sparkles className="h-3 w-3 mr-1" aria-hidden="true" />
                      {activeEnrollment.cohort.code}
                    </StatusBadge>
                  </div>
                  <h3 className="font-semibold text-sm text-text-primary line-clamp-1">
                    {activeEnrollment.course.name}
                  </h3>
                  <p className="mt-1 text-xs text-text-secondary line-clamp-2">
                    {activeEnrollment.cohort.name}
                  </p>
                  <div className="mt-3 pt-3 border-t border-border-subtle flex items-center justify-between text-xs text-text-muted">
                    <span>Status</span>
                    <span className="font-medium text-status-success uppercase text-[10px] tracking-wider">
                      {activeEnrollment.status}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="rounded-panel border border-border-dashed border-border-default bg-surface-raised p-4 text-center">
                  <GraduationCap className="h-6 w-6 text-text-muted mx-auto mb-2" />
                  <p className="text-xs text-text-secondary">
                    Kybern Engineering Workspace
                  </p>
                </div>
              )}

              {/* Navigation Menu */}
              <nav aria-label="Learner Workspace Navigation" className="space-y-1">
                {navItems.map((item) => {
                  const active = isCurrentActive(item);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center justify-between px-3.5 py-2.5 text-sm font-medium rounded-control transition-all ${
                        active
                          ? "bg-action-primary text-text-inverse shadow-xs"
                          : "text-text-secondary hover:bg-surface-raised hover:text-text-primary"
                      }`}
                      aria-current={active ? "page" : undefined}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="h-4 w-4" />
                        <span>{item.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {item.href === "/learn/notifications" && unreadCount > 0 && (
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[10px] font-mono font-bold ${
                              active
                                ? "bg-surface-canvas text-action-primary"
                                : "bg-action-primary text-text-inverse"
                            }`}
                          >
                            {unreadCount}
                          </span>
                        )}
                        {active && <ChevronRight className="h-3.5 w-3.5 opacity-80" />}
                      </div>
                    </Link>
                  );
                })}
              </nav>

              {/* External Resources */}
              <div className="rounded-card border border-border-subtle bg-surface-subtle p-3.5 text-xs space-y-2">
                <span className="font-semibold text-text-primary block">
                  Learner Resources
                </span>
                <div className="space-y-1">
                  <a
                    href="https://discord.gg/kybern"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between text-text-secondary hover:text-text-primary py-1"
                  >
                    <span>Discord Community</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <Link
                    href="/academy"
                    className="flex items-center justify-between text-text-secondary hover:text-text-primary py-1"
                  >
                    <span>Curriculum Catalogue</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Content Area */}
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </div>
    </div>
  );
}
