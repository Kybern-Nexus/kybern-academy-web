"use client";
import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  CheckCheck,
  Check,
  SlidersHorizontal,
  Info,
  Timer,
  LayoutDashboard,
} from "lucide-react";
import {
  listNotifications,
  getNotificationUnreadCount,
  markNotificationRead,
  markAllNotificationsRead,
  getNotificationPreferences,
  replaceNotificationPreferences,
  type AcademyNotification,
} from "@/lib/api/academy";
import {
  InstructorHeader,
  InstructorRequestState,
  instructorTime,
} from "@/components/instructor/workspace-parts";
import type { components } from "@/lib/api/schema";
const titles: Record<AcademyNotification["kind"], string> = {
  enrollment_activated: "Enrollment activated",
  instructor_assigned: "Teaching assignment updated",
  curriculum_reviewed: "Curriculum reviewed",
  session_scheduled: "Live session scheduled",
  session_rescheduled: "Live session rescheduled",
  session_cancelled: "Live session cancelled",
  recording_published: "Class replay published",
  assignment_created: "Assignment created",
  assignment_graded: "Assignment graded",
  lab_published: "Break-It Lab published",
  lab_reviewed: "Lab fix reviewed",
  lab_winner: "Showcase winner selected",
  discussion_reply: "New thread reply",
  discussion_mention: "You were mentioned",
  discussion_reaction: "Thread reaction",
  discussion_endorsement: "Answer endorsed",
};
function notificationLink(n: AcademyNotification) {
  const route =
    n.category === "discussions"
      ? "/instructor/discussions"
      : n.kind.startsWith("session") || n.kind === "recording_published"
        ? "/instructor/sessions"
        : n.kind.startsWith("lab")
          ? "/instructor/labs"
          : n.kind.startsWith("assignment")
            ? "/instructor/grading"
            : n.kind === "curriculum_reviewed"
              ? "/instructor/curriculum"
              : "/instructor/courses";
  return `${route}${n.courseId ? `?course=${n.courseId}` : ""}`;
}
function Preferences({
  initial,
}: {
  initial: components["schemas"]["NotificationPreferences"];
}) {
  const qc = useQueryClient();
  const [draft, setDraft] = useState({
    courseUpdates: initial.courseUpdates,
    coursework: initial.coursework,
    discussions: initial.discussions,
  });
  const save = useMutation({
    mutationFn: () =>
      replaceNotificationPreferences({
        ...draft,
        expectedVersion: initial.version,
      }),
    onSuccess: (r) =>
      qc.setQueryData(["instructor", "notification-preferences"], r),
  });
  const dirty =
    JSON.stringify(draft) !==
    JSON.stringify({
      courseUpdates: initial.courseUpdates,
      coursework: initial.coursework,
      discussions: initial.discussions,
    });
  return (
    <>
      <div className="mt-3 divide-y divide-border-default">
        {(
          [
            ["courseUpdates", "Course updates"],
            ["coursework", "Coursework"],
            ["discussions", "Discussions"],
          ] as const
        ).map(([key, label]) => (
          <div
            key={key}
            className="flex items-center justify-between gap-2 py-3"
          >
            <div>
              <b className="text-sm font-semibold">{label}</b>
              <p className="mt-0.5 text-xs leading-normal text-text-muted">
                {key === "courseUpdates"
                  ? "Schedules, curriculum, and course changes"
                  : key === "coursework"
                    ? "Assignments, grades, labs, and feedback"
                    : "Replies, mentions, and endorsements"}
              </p>
            </div>
            <div className="flex shrink-0 gap-3">
              {(["inApp", "email"] as const).map((channel) => (
                <label
                  key={channel}
                  className="flex items-center gap-1.5 text-xs text-text-secondary font-medium cursor-pointer"
                >
                  <input
                    type="checkbox"
                    aria-label={`${label} ${channel === "inApp" ? "in-app" : "email"} notifications`}
                    checked={draft[key][channel]}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        [key]: { ...draft[key], [channel]: e.target.checked },
                      })
                    }
                  />
                  {channel === "inApp" ? "In-app" : "Email"}
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 rounded-lg border border-action-primary/30 bg-surface-gold p-3.5">
        <p className="flex items-center gap-1.5 text-xs font-bold text-text-accent">
          <Info className="h-4 w-4 shrink-0" />
          Email delivery isn’t enabled yet
        </p>
        <p className="mt-1 text-xs leading-relaxed text-text-accent">
          Changing email switches here won’t send emails. Your choice will be
          stored for a future provider.
        </p>
      </div>
      <div className="mt-4 flex items-center justify-between">
        <span className="text-xs text-text-muted">
          Preferences · version {initial.version}
        </span>
        <button
          className="academy-dark-button h-9 text-xs sm:text-sm font-medium"
          disabled={!dirty || save.isPending}
          onClick={() => save.mutate()}
        >
          {save.isPending ? "Saving…" : "Save preferences"}
        </button>
      </div>
      {save.error && (
        <p role="alert" className="mt-2 text-xs text-status-danger">
          {(save.error as Error).message}
        </p>
      )}
    </>
  );
}
export default function NotificationsPage() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState("all"),
    [offset, setOffset] = useState(0);
  const inbox = useQuery({
    queryKey: ["notifications", "instructor", offset],
    queryFn: () => listNotifications({ limit: 50, offset }),
    retry: false,
  });
  const count = useQuery({
    queryKey: ["notifications", "unread"],
    queryFn: getNotificationUnreadCount,
  });
  const prefs = useQuery({
    queryKey: ["instructor", "notification-preferences"],
    queryFn: getNotificationPreferences,
    retry: false,
  });
  const refresh = () =>
    void qc.invalidateQueries({ queryKey: ["notifications"] });
  const read = useMutation({
      mutationFn: markNotificationRead,
      onSuccess: refresh,
    }),
    readAll = useMutation({
      mutationFn: markAllNotificationsRead,
      onSuccess: refresh,
    });
  const visible = (inbox.data?.data || []).filter(
    (n) =>
      filter === "all" ||
      (filter === "unread" ? !n.readAt : n.category === filter),
  );
  const unread = count.data?.data.count;
  return (
    <main className="instructor-workspace max-w-[1200px]">
      <InstructorHeader
        eyebrow="Your Academy inbox"
        title="Notifications"
        description="Important updates from your teaching workspace, in one place."
      >
        <button
          className="academy-outline h-9 text-xs sm:text-sm font-medium"
          disabled={!unread || readAll.isPending}
          onClick={() => readAll.mutate()}
        >
          <CheckCheck className="h-4 w-4" />
          Mark all as read
        </button>
      </InstructorHeader>
      {(read.error || readAll.error) && (
        <p role="alert" className="mb-4 text-xs text-status-danger">
          {(read.error || readAll.error)?.message}
        </p>
      )}
      <section className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="academy-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-default p-4 sm:p-5">
            <div>
              <h2 className="font-display text-base font-bold">
                Recent activity
              </h2>
              <p className="mt-1 text-xs text-text-muted">
                {unread ?? "—"} unread updates
              </p>
            </div>
            <select
              aria-label="Filter notifications"
              className="instructor-input academy-select w-auto text-xs sm:text-sm"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              {[
                ["all", "All activity"],
                ["unread", "Unread only"],
                ["course_updates", "Course updates"],
                ["coursework", "Coursework"],
                ["discussions", "Discussions"],
              ].map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <InstructorRequestState
            loading={inbox.isPending}
            error={inbox.error}
            empty={
              !visible.length
                ? "You’re all caught up. No activity matches this filter."
                : undefined
            }
            retry={() => void inbox.refetch()}
          >
            {visible.map((n) => (
              <article
                key={n.id}
                className={`flex items-start gap-3.5 border-b border-border-default p-4 sm:p-5 last:border-0 transition-colors ${!n.readAt ? "bg-surface-gold/30" : "hover:bg-surface-subtle/30"}`}
              >
                <span className="academy-icon h-9 w-9 shrink-0">
                  <Bell className="h-4 w-4" />
                </span>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-text-primary">{titles[n.kind]}</h3>
                  <p className="mt-0.5 text-xs text-text-muted">
                    {instructorTime(n.createdAt)}
                  </p>
                  <Link
                    className="mt-2 inline-block text-xs font-semibold text-text-accent hover:underline"
                    href={notificationLink(n)}
                  >
                    Open update →
                  </Link>
                </div>
                {!n.readAt && (
                  <button
                    aria-label={`Mark ${titles[n.kind]} as read`}
                    className="instructor-icon-button"
                    disabled={read.isPending}
                    onClick={() => read.mutate(n.id)}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                )}
              </article>
            ))}
          </InstructorRequestState>
          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border-default p-3.5 text-xs text-text-muted">
            <span>
              {inbox.isSuccess
                ? `${visible.length} updates shown`
                : "Your inbox"}{" "}
              · Private to you
            </span>
            <div className="flex gap-2">
              <button
                className="hover:text-text-primary transition-colors disabled:opacity-50"
                disabled={!offset}
                onClick={() => setOffset(Math.max(0, offset - 50))}
              >
                Previous
              </button>
              <button
                className="hover:text-text-primary transition-colors disabled:opacity-50"
                disabled={!inbox.data || offset + 50 >= inbox.data.meta.total}
                onClick={() => setOffset(offset + 50)}
              >
                Next
              </button>
            </div>
          </footer>
        </div>
        <aside className="space-y-4 xl:sticky xl:top-24 self-start">
          <section className="academy-card p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
                  Notification preferences
                </p>
                <h2 className="font-display mt-1 text-base font-bold">
                  Choose what you hear about
                </h2>
              </div>
              <SlidersHorizontal className="h-4 w-4 text-text-accent" />
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-text-muted">
              In-app updates are on by default. Email is saved as a preference
              for future delivery.
            </p>
            <InstructorRequestState
              loading={prefs.isPending}
              error={prefs.error}
              retry={() => void prefs.refetch()}
            >
              {prefs.data && (
                <Preferences
                  key={prefs.data.data.version}
                  initial={prefs.data.data}
                />
              )}
            </InstructorRequestState>
          </section>
          <section className="academy-card p-4 sm:p-5">
            <p className="flex items-center gap-2 text-xs font-bold text-text-secondary">
              <Timer className="h-4 w-4 text-text-accent" />
              Inbox retention
            </p>
            <p className="mt-1 text-xs leading-relaxed text-text-muted">
              Notifications remain available for up to 180 days, then expire
              automatically.
            </p>
          </section>
          <Link
            href="/instructor"
            className="academy-card flex items-center gap-3 p-4 hover:border-action-primary transition-colors"
          >
            <span className="academy-icon h-9 w-9 shrink-0">
              <LayoutDashboard className="h-4 w-4" />
            </span>
            <div>
              <b className="block text-sm font-semibold text-text-primary">Back to your workspace</b>
              <small className="mt-0.5 block text-xs text-text-muted">
                See the latest course activity at a glance.
              </small>
            </div>
          </Link>
        </aside>
      </section>
    </main>
  );
}
