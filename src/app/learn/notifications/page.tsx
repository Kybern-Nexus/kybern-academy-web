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
import { Button } from "@/components/ui/button";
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
  Clock,
  AlertCircle,
} from "lucide-react";
import { formatDate } from "@/lib/format";

type NotificationCategoryFilter = "all" | "coursework" | "discussions" | "course_updates";

export default function LearnerNotificationsPage() {
  const { isLoading: isAuthLoading } = useAuth();
  const queryClient = useQueryClient();

  const [categoryFilter, setCategoryFilter] =
    useState<NotificationCategoryFilter>("all");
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
  const filteredNotifications = notifications.filter((notif) => {
    if (categoryFilter === "all") return true;
    return notif.category === categoryFilter;
  });

  const unreadCount = notifications.filter((n) => !n.readAt).length;

  // 3. Mutations
  const markReadMutation = useMutation({
    mutationFn: (notificationId: string) => markNotificationRead(notificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError: (err: unknown) => {
      const msg =
        err instanceof Error ? err.message : "Failed to mark notification as read";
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
          link: "/learn/labs",
          linkLabel: "Investigate Incident",
        };
      case "lab_reviewed":
        return {
          title: "Break-It Solution Reviewed",
          icon: Terminal,
          color: "text-text-success",
          link: "/learn/labs",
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

  if (isAuthLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 bg-surface-raised rounded animate-pulse" />
        <div className="h-12 bg-surface-raised rounded-panel animate-pulse" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-surface-raised rounded-panel animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-default pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono text-text-muted">
            <Link href="/learn" className="hover:text-text-primary transition-colors">
              Learner Workspace
            </Link>
            <span>/</span>
            <span className="text-text-primary">Notifications</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            Activity & Notifications
          </h1>
          <p className="text-sm text-text-secondary max-w-2xl">
            Stay updated with coursework releases, instructor grades, live class changes, and discussion replies.
          </p>
        </div>

        {unreadCount > 0 && (
          <Button
            variant="secondary"
            size="sm"
            className="gap-2 self-start md:self-auto text-xs"
            onClick={() => markAllReadMutation.mutate()}
            disabled={markAllReadMutation.isPending}
          >
            <CheckCheck className="h-4 w-4" />
            {markAllReadMutation.isPending ? "Updating..." : "Mark All as Read"}
          </Button>
        )}
      </div>

      {/* Action Error Banner */}
      {actionError && (
        <div
          role="alert"
          className="rounded-panel border border-border-danger/30 bg-surface-danger/10 p-4 text-xs text-text-danger flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{actionError}</span>
          </div>
          <button
            onClick={() => setActionError(null)}
            className="text-text-muted hover:text-text-danger underline font-medium ml-4"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border-default/60 pb-4 text-xs">
        {(
          [
            { id: "all", label: "All Activity" },
            { id: "coursework", label: "Coursework & Labs" },
            { id: "discussions", label: "Discussions & Q&A" },
            { id: "course_updates", label: "Sessions & Cohort Updates" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setCategoryFilter(tab.id)}
            className={`px-3 py-1.5 rounded-full transition-colors ${
              categoryFilter === tab.id
                ? "bg-action-primary text-text-inverse font-semibold shadow-xs"
                : "bg-surface-raised border border-border-default text-text-secondary hover:text-text-primary hover:border-action-primary/30"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Notifications Stream */}
      {isNotifsLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 bg-surface-raised rounded-panel animate-pulse" />
          ))}
        </div>
      ) : notifsError ? (
        <div className="rounded-panel border border-border-default bg-surface-raised p-6 text-center space-y-3">
          <AlertCircle className="h-6 w-6 text-text-warning mx-auto" />
          <p className="text-sm text-text-secondary">
            Failed to load notifications.
          </p>
          <Button variant="secondary" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      ) : filteredNotifications.length === 0 ? (
        <div className="rounded-panel border border-dashed border-border-default bg-surface-raised/50 p-12 text-center space-y-3 max-w-lg mx-auto">
          <Bell className="h-8 w-8 text-text-muted mx-auto opacity-70" />
          <h3 className="text-sm font-bold text-text-primary">
            No notifications in this view
          </h3>
          <p className="text-xs text-text-muted leading-relaxed">
            You are all caught up! Updates regarding live classes, assignments, and discussions will appear here in real time.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredNotifications.map((notif) => {
            const isUnread = !notif.readAt;
            const details = getKindDetails(notif.kind);
            const Icon = details.icon;

            return (
              <div
                key={notif.id}
                className={`rounded-panel border p-4 sm:p-5 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs ${
                  isUnread
                    ? "border-action-primary/50 bg-action-primary/5 ring-1 ring-action-primary/20"
                    : "border-border-default bg-surface-raised hover:border-border-default/80"
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div className={`p-2.5 rounded-full bg-surface-subtle shrink-0 ${details.color}`}>
                    <Icon className="h-4 w-4" />
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-text-primary">
                        {details.title}
                      </h4>
                      {isUnread && (
                        <span className="h-2 w-2 rounded-full bg-action-primary shrink-0" />
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-text-muted">
                      <Clock className="h-3 w-3" />
                      <span>{formatDate(notif.createdAt, "MMM d, yyyy 'at' p")}</span>
                      <span>•</span>
                      <span className="capitalize">{notif.category.replace("_", " ")}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 sm:self-center pt-2 sm:pt-0 border-t sm:border-t-0 border-border-default/60">
                  {isUnread && (
                    <Button
                      variant="secondary"
                      size="sm"
                      className="text-xs gap-1"
                      onClick={() => markReadMutation.mutate(notif.id)}
                      disabled={markReadMutation.isPending}
                    >
                      <Check className="h-3.5 w-3.5" />
                      Mark Read
                    </Button>
                  )}

                  <Link href={details.link}>
                    <Button variant="primary" size="sm" className="text-xs gap-1.5">
                      <span>{details.linkLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
