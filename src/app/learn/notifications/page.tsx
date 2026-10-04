"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import {
  listNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  type AcademyNotification,
} from "@/lib/api/academy";
import {
  Bell,
  CheckCheck,
  Check,
  FileCheck2,
  Calendar,
  Terminal,
  MessageSquare,
  Award,
  Sparkles,
  BookOpen,
  ArrowRight,
  Search,
  Settings2,
} from "lucide-react";
import { formatDate } from "@/lib/format";

type NotificationCategoryFilter =
  "all" | "coursework" | "discussions" | "course_updates";

export default function LearnerNotificationsPage() {
  const { isLoading: isAuthLoading } = useAuth();
  const queryClient = useQueryClient();

  const [categoryFilter, setCategoryFilter] =
    useState<NotificationCategoryFilter>("all");
  const [search, setSearch] = useState("");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // 1. Fetch notifications
  const {
    data: notifsData,
    isLoading: isNotifsLoading,
    error: notifsError,
    refetch,
  } = useQuery({
    queryKey: ["notifications", "list"],
    queryFn: () => listNotifications({ limit: 50, offset: 0 }),
  });

  const notifications: AcademyNotification[] = notifsData?.data || [];

  // 2. Filter notifications

  const unreadCount = notifications.filter((n) => !n.readAt).length;

  // 3. Mutations
  const markReadMutation = useMutation({
    mutationFn: (notificationId: string) =>
      markNotificationRead(notificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError: (err: unknown) => {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to mark notification as read";
      setActionError(msg);
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => markAllNotificationsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError: (err: unknown) => {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to mark all notifications as read";
      setActionError(msg);
    },
  });

  const getKindDetails = (kind: AcademyNotification["kind"]) => {
    switch (kind) {
      case "assignment_created":
        return {
          title: "New Assignment Available",
          icon: FileCheck2,
          color: "text-action-primary",
          link: "/learn/assignments",
          linkLabel: "View Assignments",
        };
      case "assignment_graded":
        return {
          title: "Assignment Graded & Reviewed",
          icon: FileCheck2,
          color: "text-text-success",
          link: "/learn/assignments",
          linkLabel: "View Grade Feedback",
        };
      case "lab_published":
        return {
          title: "New Break-It Incident Challenge",
          icon: Terminal,
          color: "text-text-warning",
          link: "/labs",
          linkLabel: "Investigate Incident",
        };
      case "lab_reviewed":
        return {
          title: "Break-It Solution Reviewed",
          icon: Terminal,
          color: "text-text-success",
          link: "/labs",
          linkLabel: "Check Solution Review",
        };
      case "session_scheduled":
      case "session_rescheduled":
        return {
          title: "Live Class Session Scheduled",
          icon: Calendar,
          color: "text-action-primary",
          link: "/learn/courses",
          linkLabel: "View Schedule",
        };
      case "session_cancelled":
        return {
          title: "Class Session Cancelled",
          icon: Calendar,
          color: "text-text-danger",
          link: "/learn/courses",
          linkLabel: "View Schedule",
        };
      case "recording_published":
        return {
          title: "Class Recording Published",
          icon: BookOpen,
          color: "text-action-primary",
          link: "/learn/courses",
          linkLabel: "Watch Recording",
        };
      case "discussion_reply":
        return {
          title: "New Reply in Discussion Thread",
          icon: MessageSquare,
          color: "text-action-primary",
          link: "/learn/discussions",
          linkLabel: "Open Discussion",
        };
      case "discussion_endorsement":
        return {
          title: "Instructor Endorsed Your Response",
          icon: Award,
          color: "text-action-primary",
          link: "/learn/discussions",
          linkLabel: "View Endorsement",
        };
      case "enrollment_activated":
        return {
          title: "Enrollment Confirmed & Active",
          icon: Sparkles,
          color: "text-text-success",
          link: "/learn",
          linkLabel: "Go to Workspace",
        };
      default:
        return {
          title: "Academy Notification",
          icon: Bell,
          color: "text-action-primary",
          link: "/learn",
          linkLabel: "Open Workspace",
        };
    }
  };

  const filteredNotifications = notifications.filter((notif) => {
    return (
      (categoryFilter === "all" || notif.category === categoryFilter) &&
      (!unreadOnly || !notif.readAt) &&
      getKindDetails(notif.kind)
        .title.toLowerCase()
        .includes(search.toLowerCase())
    );
  });
  if (isAuthLoading) {
    return (
      <div className="academy-workspace space-y-6">
        <div className="h-8 w-64 bg-surface-raised rounded animate-pulse" />
        <div className="h-12 bg-surface-raised rounded-panel animate-pulse" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 bg-surface-raised rounded-panel animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="academy-workspace max-w-[1240px]">
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-border-default pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-text-muted">
            ACCOUNT <span className="h-1 w-1 rounded-full bg-action-primary" />{" "}
            YOUR ACTIVITY
          </p>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Notifications
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-text-secondary">
            Stay close to your coursework, live sessions, and cohort
            conversations.
          </p>
        </div>
        <button
          className="academy-outline h-9 px-3.5 text-xs font-semibold"
          onClick={() => markAllReadMutation.mutate()}
          disabled={!unreadCount || markAllReadMutation.isPending}
        >
          <CheckCheck className="h-4 w-4" />
          {markAllReadMutation.isPending ? "Updating…" : "Mark All as Read"}
        </button>
      </div>
      {actionError && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-status-danger/30 bg-status-danger/10 p-3 text-xs text-status-danger"
        >
          {actionError}
        </p>
      )}
      <section className="mb-5 grid grid-cols-3 gap-3 sm:max-w-[640px]">
        {[
          {
            label: "Unread updates",
            value: isNotifsLoading || notifsError ? "—" : unreadCount,
            icon: Bell,
          },
          {
            label: "Recent updates",
            value: isNotifsLoading || notifsError ? "—" : notifications.length,
            icon: CheckCheck,
          },
          {
            label: "Last activity",
            value: notifications.length
              ? formatDate(notifications[0].createdAt, "MMM d")
              : "—",
            icon: Calendar,
          },
        ].map(({ label, value, icon: Icon }) => (
          <div className="academy-card px-3.5 py-3" key={label}>
            <div className="flex items-center gap-2.5">
              <span className="academy-icon h-7 w-7 rounded-md">
                <Icon className="h-3.5 w-3.5" />
              </span>
              <b className="font-display text-lg font-bold">{value}</b>
            </div>
            <p className="mt-1.5 text-xs text-text-muted">{label}</p>
          </div>
        ))}
      </section>
      <div className="mb-4 flex flex-col gap-3">
        <div
          className="flex gap-1.5 overflow-x-auto pb-0.5"
          role="group"
          aria-label="Filter notifications by category"
        >
          {(
            [
              { id: "all", label: "All activity" },
              { id: "coursework", label: "Coursework & labs" },
              { id: "discussions", label: "Discussions" },
              { id: "course_updates", label: "Sessions & updates" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              className="academy-filter"
              aria-pressed={categoryFilter === t.id}
              onClick={() => setCategoryFilter(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <label className="flex h-10 items-center gap-2 rounded-lg border border-border-default bg-surface-card px-3 text-text-muted sm:max-w-[380px]">
          <Search className="h-4 w-4" />
          <input
            className="w-full bg-transparent text-sm outline-none"
            type="search"
            aria-label="Search notifications"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search activity"
          />
        </label>
        <div className="flex justify-between">
          <label className="flex items-center gap-2 text-xs font-medium text-text-secondary">
            <input
              type="checkbox"
              checked={unreadOnly}
              onChange={(e) => setUnreadOnly(e.target.checked)}
            />
            Unread only
          </label>
          <p className="text-xs text-text-muted">
            {filteredNotifications.length} updates
          </p>
        </div>
      </div>
      <section className="academy-card overflow-hidden">
        {isNotifsLoading ? (
          <p role="status" className="p-6 text-sm text-text-secondary">
            Loading activity…
          </p>
        ) : notifsError ? (
          <div className="p-6 text-sm text-text-secondary">
            <p>Failed to load notifications.</p>
            <button className="academy-link mt-2" onClick={() => refetch()}>
              Retry
            </button>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <span className="academy-icon mx-auto rounded-full bg-surface-soft">
              <Bell className="h-5 w-5" />
            </span>
            <h2 className="mt-3 text-base font-bold">You’re all caught up</h2>
            <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-text-muted">
              Updates about sessions, coursework, and cohort discussions will
              show up here.
            </p>
            <button
              className="academy-link mt-3 text-xs font-semibold"
              onClick={() => {
                setUnreadOnly(false);
                setSearch("");
                setCategoryFilter("all");
              }}
            >
              Show all activity
            </button>
          </div>
        ) : (
          filteredNotifications.map((notif) => {
            const details = getKindDetails(notif.kind);
            const Icon = details.icon;
            return (
              <article
                key={notif.id}
                className={`flex flex-wrap items-start gap-3 border-b border-border-default px-4 py-4 last:border-0 sm:px-5 ${!notif.readAt ? "bg-surface-gold/30" : "hover:bg-surface-canvas"}`}
              >
                <span className="academy-icon h-9 w-9">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold">{details.title}</h2>
                    {!notif.readAt && (
                      <span className="h-2 w-2 rounded-full bg-action-primary" />
                    )}
                  </div>
                  <p className="mt-1 text-xs text-text-muted">
                    {formatDate(notif.createdAt, "MMM d, yyyy · HH:mm")} ·{" "}
                    {notif.category.replaceAll("_", " ")}
                  </p>
                  <Link
                    href={details.link}
                    className="academy-link mt-2 inline-flex text-xs font-semibold"
                  >
                    {details.linkLabel} →
                  </Link>
                </div>
                {!notif.readAt && (
                  <button
                    className="academy-outline h-8 px-2.5 text-xs font-semibold"
                    disabled={markReadMutation.isPending}
                    onClick={() => markReadMutation.mutate(notif.id)}
                  >
                    <Check className="h-3.5 w-3.5" />
                    Mark Read
                  </button>
                )}
              </article>
            );
          })
        )}
      </section>
      <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-border-default bg-surface-soft p-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <span className="academy-icon h-8 w-8 bg-surface-card">
            <Settings2 className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-bold">Choose what you hear about</p>
            <p className="mt-1 text-xs leading-relaxed text-text-secondary">
              Adjust in-app notification categories and save your email
              preferences.
            </p>
          </div>
        </div>
        <Link
          className="academy-outline h-9 px-3.5 text-xs font-semibold"
          href="/learn/settings?tab=notifications"
        >
          Notification settings <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      <p className="mt-4 text-xs leading-relaxed text-text-muted">
        In-app activity is available here. Email delivery is not currently
        enabled; manage your saved email preference in settings.
      </p>
    </div>
  );
}
