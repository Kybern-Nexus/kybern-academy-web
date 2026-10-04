"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import {
  listTeachingCohorts,
  listTeachingCourses,
  listCourseClassSessions,
  createClassSession,
  rescheduleClassSession,
  cancelClassSession,
  publishSessionRecording,
  listClassSessionAttendance,
  getCurriculumContent,
  type ClassSession,
  type CreateClassSessionRequest,
  type CurriculumContent,
} from "@/lib/api/academy";
import { dateTimeLocal } from "@/lib/date-time";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Calendar,
  Video,
  Users,
  Clock,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Edit3,
  XCircle,
  Film,
} from "lucide-react";
import { isKybernApiError, isForbiddenError } from "@/lib/errors";

export default function InstructorSessionsPage() {
  const router = useRouter();
  const routeParams = useSearchParams();
  const queryClient = useQueryClient();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const [selectedCohortId, setSelectedCohortId] = React.useState<string>(
    routeParams.get("cohort") || "",
  );
  const [selectedCourseId, setSelectedCourseId] = React.useState<string>(
    routeParams.get("course") || "",
  );
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [scheduleView, setScheduleView] = React.useState("list");

  // Modals state
  const [scheduleModalOpen, setScheduleModalOpen] = React.useState(false);
  const [rescheduleModalSession, setRescheduleModalSession] =
    React.useState<ClassSession | null>(null);
  const [cancelModalSession, setCancelModalSession] =
    React.useState<ClassSession | null>(null);
  const [recordingModalSession, setRecordingModalSession] =
    React.useState<ClassSession | null>(null);
  const [attendanceModalSession, setAttendanceModalSession] =
    React.useState<ClassSession | null>(null);

  // Form inputs
  const [newTitle, setNewTitle] = React.useState("");
  const [newMeetingUrl, setNewMeetingUrl] = React.useState("");
  const [newWeekId, setNewWeekId] = React.useState("");
  const [newStartsAt, setNewStartsAt] = React.useState(() =>
    dateTimeLocal(new Date(Date.now() + 86400000)),
  );
  const [newEndsAt, setNewEndsAt] = React.useState(() =>
    dateTimeLocal(new Date(Date.now() + 86400000 + 7200000)),
  );

  const [rescheduleReason, setRescheduleReason] = React.useState("");
  const [cancelReason, setCancelReason] = React.useState("");
  const [recordingTitle, setRecordingTitle] = React.useState("");
  const [recordingUrl, setRecordingUrl] = React.useState("");

  const [feedbackSuccess, setFeedbackSuccess] = React.useState<string | null>(
    null,
  );
  const [feedbackError, setFeedbackError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login?redirect=/instructor/sessions");
    }
  }, [authLoading, isAuthenticated, router]);

  // Query cohorts
  const {
    data: cohorts,
    error: cohortsError,
    refetch: refetchCohorts,
  } = useQuery({
    queryKey: ["academy", "cohorts"],
    queryFn: async () => {
      const res = await listTeachingCohorts();
      return res.data || [];
    },
    enabled: isAuthenticated,
  });

  const effectiveCohortId = selectedCohortId || cohorts?.[0]?.id || "";

  // Query courses
  const {
    data: courses,
    error: coursesError,
    refetch: refetchCourses,
  } = useQuery({
    queryKey: ["academy", "cohort", effectiveCohortId, "courses"],
    queryFn: async () => {
      const res = await listTeachingCourses(effectiveCohortId);
      return res.data || [];
    },
    enabled: isAuthenticated && Boolean(effectiveCohortId),
  });

  const effectiveCourseId = selectedCourseId || courses?.[0]?.id || "";

  // Query sessions for selected course
  const {
    data: sessions,
    isLoading: sessionsLoading,
    error: sessionsError,
    refetch: refetchSessions,
  } = useQuery({
    queryKey: ["academy", "course", effectiveCourseId, "sessions"],
    queryFn: async () => {
      const res = await listCourseClassSessions(effectiveCourseId);
      return res.data || [];
    },
    enabled: isAuthenticated && Boolean(effectiveCourseId),
  });

  // Instructors read version content, rather than the learner-only endpoint.
  const publishedVersionId = courses?.find(
    (c) => c.id === effectiveCourseId,
  )?.publishedCurriculumVersionId;
  const { data: publishedCurriculum, error: curriculumError } = useQuery({
    queryKey: ["teaching", "curriculum", publishedVersionId],
    queryFn: () => getCurriculumContent(publishedVersionId!),
    enabled: isAuthenticated && !!publishedVersionId,
    retry: false,
  });

  const curriculumContent = (
    publishedCurriculum && "data" in publishedCurriculum
      ? (publishedCurriculum as { data: CurriculumContent }).data
      : publishedCurriculum
  ) as CurriculumContent | undefined;
  const publishedWeeks = curriculumContent?.weeks ?? [];

  // Attendance roster query
  const {
    data: attendanceRoster,
    isLoading: rosterLoading,
    error: attendanceError,
    refetch: refetchAttendance,
  } = useQuery({
    queryKey: ["academy", "session", attendanceModalSession?.id, "attendance"],
    queryFn: async () => {
      if (!attendanceModalSession) return [];
      const res = await listClassSessionAttendance(attendanceModalSession.id);
      return res.data || [];
    },
    enabled: isAuthenticated && Boolean(attendanceModalSession?.id),
  });

  // Create Session Mutation
  const createSessionMutation = useMutation({
    mutationFn: async (payload: CreateClassSessionRequest) => {
      return await createClassSession(effectiveCourseId, payload);
    },
    onSuccess: () => {
      setFeedbackSuccess("Class session scheduled successfully.");
      setScheduleModalOpen(false);
      resetScheduleForm();
      queryClient.invalidateQueries({
        queryKey: ["academy", "course", effectiveCourseId, "sessions"],
      });
    },
    onError: (err) => {
      setFeedbackError(
        isKybernApiError(err)
          ? err.message
          : "Failed to schedule class session.",
      );
    },
  });

  // Reschedule Session Mutation
  const rescheduleMutation = useMutation({
    mutationFn: async ({
      sessionId,
      expectedUpdatedAt,
      startsAt,
      endsAt,
      reason,
    }: {
      sessionId: string;
      expectedUpdatedAt: string;
      startsAt: string;
      endsAt: string;
      reason: string;
    }) => {
      return await rescheduleClassSession(sessionId, {
        expectedUpdatedAt,
        startsAt,
        endsAt,
        reason,
      });
    },
    onSuccess: () => {
      setFeedbackSuccess("Class session rescheduled.");
      setRescheduleModalSession(null);
      queryClient.invalidateQueries({
        queryKey: ["academy", "course", effectiveCourseId, "sessions"],
      });
    },
    onError: (err) => {
      setFeedbackError(
        isKybernApiError(err) ? err.message : "Failed to reschedule session.",
      );
    },
  });

  // Cancel Session Mutation
  const cancelMutation = useMutation({
    mutationFn: async ({
      sessionId,
      expectedUpdatedAt,
      reason,
    }: {
      sessionId: string;
      expectedUpdatedAt: string;
      reason: string;
    }) => {
      return await cancelClassSession(sessionId, {
        expectedUpdatedAt,
        reason,
      });
    },
    onSuccess: () => {
      setFeedbackSuccess("Class session cancelled.");
      setCancelModalSession(null);
      queryClient.invalidateQueries({
        queryKey: ["academy", "course", effectiveCourseId, "sessions"],
      });
    },
    onError: (err) => {
      setFeedbackError(
        isKybernApiError(err) ? err.message : "Failed to cancel session.",
      );
    },
  });

  // Publish Recording Mutation
  const publishRecordingMutation = useMutation({
    mutationFn: async ({
      sessionId,
      expectedUpdatedAt,
      title,
      url,
    }: {
      sessionId: string;
      expectedUpdatedAt: string;
      title: string;
      url: string;
    }) => {
      return await publishSessionRecording(sessionId, {
        expectedUpdatedAt,
        title,
        url,
      });
    },
    onSuccess: () => {
      setFeedbackSuccess("Session recording published for learners.");
      setRecordingModalSession(null);
      queryClient.invalidateQueries({
        queryKey: ["academy", "course", effectiveCourseId, "sessions"],
      });
    },
    onError: (err) => {
      setFeedbackError(
        isKybernApiError(err) ? err.message : "Failed to publish recording.",
      );
    },
  });

  function resetScheduleForm() {
    setNewTitle("");
    setNewMeetingUrl("");
    setNewWeekId("");
    setNewStartsAt(dateTimeLocal(new Date(Date.now() + 86400000)));
    setNewEndsAt(
      dateTimeLocal(new Date(Date.now() + 86400000 + 7200000)),
    );
  }

  return (
    <div className="academy-workspace academy-instructor-sessions space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="academy-eyebrow">Your teaching schedule</p>
          <h1 className="font-display mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Live sessions
          </h1>
          <p className="mt-1.5 text-sm text-text-secondary">
            Plan cohort classes, track recorded join evidence, and share replays
            after class.
          </p>
        </div>
        <button
          className="academy-dark-button h-9 text-xs sm:text-sm font-medium"
          disabled={!effectiveCourseId || !!sessionsError || !!curriculumError}
          onClick={() => setScheduleModalOpen(true)}
        >
          Schedule live class
        </button>
      </header>
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          [
            "Scheduled",
            sessions?.filter((s) => s.status === "scheduled").length,
          ],
          [
            "Completed",
            sessions?.filter((s) => s.status === "completed").length,
          ],
          [
            "Cancelled",
            sessions?.filter((s) => s.status === "cancelled").length,
          ],
          [
            "Published replays",
            sessions?.reduce((n, s) => n + s.recordings.length, 0),
          ],
        ].map(([title, value]) => (
          <article className="academy-card p-4 sm:p-5" key={title}>
            <p className="text-xs font-bold uppercase tracking-wide text-text-muted">
              {title}
            </p>
            <p className="font-display mt-2 text-2xl font-bold">
              {value ?? "—"}
            </p>
          </article>
        ))}
      </section>
      {feedbackSuccess && (
        <div
          role="status"
          className="flex items-center justify-between p-4 rounded-card border border-status-success/30 bg-status-success/10 text-xs text-status-success"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedbackSuccess}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackSuccess(null)}
            className="text-status-success hover:opacity-75"
          >
            ✕
          </button>
        </div>
      )}

      {feedbackError && (
        <div
          role="alert"
          className="flex items-center justify-between p-4 rounded-card border border-status-danger/30 bg-status-danger/10 text-xs text-status-danger"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{feedbackError}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackError(null)}
            className="text-status-danger hover:opacity-75"
          >
            ✕
          </button>
        </div>
      )}

      {(cohortsError || coursesError) && (
        <p
          role="alert"
          className="academy-card p-4 text-xs text-status-danger"
        >
          Unable to load available courses. Your account may not have teaching
          access.{" "}
          <button
            className="underline"
            onClick={() => {
              void refetchCohorts();
              void refetchCourses();
            }}
          >
            Retry
          </button>
        </p>
      )}
      {/* Cohort & Course Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-card border border-border-default bg-surface-raised text-xs">
        <div>
          <label className="block font-semibold text-text-muted uppercase tracking-wider mb-1.5">
            Active Cohort
          </label>
          <select
            className="w-full rounded-control border border-border-default bg-surface-card px-3 py-2 text-sm text-text-primary academy-select focus:outline-none focus:ring-2 focus:ring-action-primary/20"
            value={effectiveCohortId}
            onChange={(e) => {
              setSelectedCohortId(e.target.value);
              setSelectedCourseId("");
            }}
          >
            {cohorts?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} — {c.name} ({c.status})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-semibold text-text-muted uppercase tracking-wider mb-1.5">
            Course
          </label>
          <select
            className="w-full rounded-control border border-border-default bg-surface-card px-3 py-2 text-sm text-text-primary academy-select focus:outline-none focus:ring-2 focus:ring-action-primary/20"
            value={effectiveCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            disabled={!courses || courses.length === 0}
          >
            {courses && courses.length > 0 ? (
              courses.map((cr) => (
                <option key={cr.id} value={cr.id}>
                  {cr.code} — {cr.name} ({cr.status})
                </option>
              ))
            ) : (
              <option value="">No courses available</option>
            )}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="Session status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="academy-outline academy-select"
        >
          {["all", "scheduled", "completed", "cancelled"].map((status) => (
            <option key={status} value={status}>
              {status === "all" ? "Every status" : status}
            </option>
          ))}
        </select>
        <button
          className="academy-outline"
          onClick={() => {
            void refetchSessions();
          }}
        >
          Refresh
        </button>
      </div>
      <div className="grid items-start gap-5 xl:grid-cols-[1.35fr_.75fr]">
        <section className="academy-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-border-default p-4 sm:p-5">
            <div>
              <h2 className="font-display text-base font-bold">Schedule</h2>
              <p className="mt-1 text-xs text-text-muted">
                {sessions?.length ?? "—"} live classes in the selected course.
              </p>
            </div>
            <div className="flex gap-1 rounded-lg bg-surface-soft p-1">
              {["list", "week"].map((view) => (
                <button
                  className="academy-filter text-xs sm:text-sm"
                  aria-pressed={scheduleView === view}
                  key={view}
                  onClick={() => setScheduleView(view)}
                >
                  {view === "list" ? "List" : "Week"}
                </button>
              ))}
            </div>
          </div>
          {sessionsError ? (
            <div role="alert" className="p-5 text-xs text-status-danger">
              {isForbiddenError(sessionsError)
                ? "Teaching access required. Ask an administrator to activate your assignment for this course."
                : "Unable to load sessions."}{" "}
              <button
                className="underline"
                onClick={() => {
                  void refetchSessions();
                }}
              >
                Retry
              </button>
            </div>
          ) : sessionsLoading ? (
            <div className="p-12 text-center text-sm text-text-muted">
              Loading scheduled sessions...
            </div>
          ) : !sessions || sessions.length === 0 ? (
            <div className="p-16 text-center space-y-3">
              <Calendar className="h-10 w-10 text-text-muted mx-auto opacity-50" />
              <p className="text-sm text-text-muted">
                No sessions scheduled for this course yet.
              </p>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setScheduleModalOpen(true)}
              >
                Schedule First Session
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-border-default">
              {sessions
                .filter(
                  (s) => statusFilter === "all" || s.status === statusFilter,
                )
                .slice()
                .sort(
                  (a, b) =>
                    new Date(a.startsAt).getTime() -
                    new Date(b.startsAt).getTime(),
                )
                .map((sess) => {
                  const isCancelled = sess.status === "cancelled";
                  return (
                    <div
                      key={sess.id}
                      className="p-4 sm:p-5 hover:bg-surface-subtle/30 transition-colors flex flex-col md:flex-row md:items-start justify-between gap-3.5"
                    >
                      <div className="space-y-2 max-w-2xl">
                        <div className="flex items-center gap-2.5">
                          {scheduleView === "week" && (
                            <span className="text-xs text-text-accent font-semibold font-mono">
                              {publishedWeeks.find(
                                (w) => w.id === sess.curriculumWeekId,
                              )?.title ?? "Published week"}
                            </span>
                          )}
                          <h3 className="text-base font-bold text-text-primary">
                            {sess.title}
                          </h3>
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${
                              sess.status === "scheduled"
                                ? "bg-status-success/15 text-status-success border border-status-success/30"
                                : isCancelled
                                  ? "bg-status-danger/15 text-status-danger border border-status-danger/30"
                                  : "bg-surface-subtle text-text-muted border border-border-default"
                            }`}
                          >
                            {sess.status}
                          </span>
                          {sess.reschedules && sess.reschedules.length > 0 && (
                            <span className="text-xs text-status-warning font-medium">
                              (Rescheduled {sess.reschedules.length}x)
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-text-muted">
                          <span className="flex items-center gap-1.5">
                            <Clock className="h-4 w-4 text-action-primary shrink-0" />
                            <span>
                              {new Date(sess.startsAt).toLocaleString()} —{" "}
                              {new Date(sess.endsAt).toLocaleTimeString()}
                            </span>
                          </span>
                          <a
                            href={sess.meetingUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-action-primary hover:underline"
                          >
                            <Video className="h-4 w-4 shrink-0" />
                            <span>Meeting Room</span>
                            <ExternalLink className="h-3.5 w-3.5 opacity-60" />
                          </a>
                        </div>

                        {/* Recordings */}
                        {sess.recordings && sess.recordings.length > 0 && (
                          <div className="pt-2 text-xs text-text-muted space-y-1">
                            <span className="font-semibold text-text-primary block text-xs">
                              Published Recordings:
                            </span>
                            {sess.recordings.map((rec) => (
                              <a
                                key={rec.id}
                                href={rec.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-action-primary hover:underline text-xs mr-3"
                              >
                                <Film className="h-3.5 w-3.5" />
                                <span>{rec.title}</span>
                              </a>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Instructor Actions */}
                      <div className="flex flex-wrap md:flex-row gap-2 shrink-0">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setAttendanceModalSession(sess)}
                          className="gap-1.5 text-xs"
                        >
                          <Users className="h-3.5 w-3.5 text-action-primary" />
                          <span>Attendance Sheet</span>
                        </Button>

                        {!isCancelled && (
                          <>
                            <Button
                              variant="quiet"
                              size="sm"
                              onClick={() => {
                                setRescheduleModalSession(sess);
                                setNewStartsAt(
                                  dateTimeLocal(sess.startsAt),
                                );
                                setNewEndsAt(
                                  dateTimeLocal(sess.endsAt),
                                );
                              }}
                              className="gap-1.5 text-xs"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              <span>Reschedule</span>
                            </Button>

                            <Button
                              variant="quiet"
                              size="sm"
                              onClick={() => setRecordingModalSession(sess)}
                              className="gap-1.5 text-xs text-action-primary"
                            >
                              <Film className="h-3.5 w-3.5" />
                              <span>Add Recording</span>
                            </Button>

                            <Button
                              variant="quiet"
                              size="sm"
                              onClick={() => setCancelModalSession(sess)}
                              className="gap-1.5 text-xs text-status-danger"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              <span>Cancel</span>
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </section>
        <aside className="space-y-5 xl:sticky xl:top-24 self-start">
          <section className="academy-card overflow-hidden">
            <div className="border-b border-border-default p-4 sm:p-5">
              <h2 className="font-display text-base font-bold">
                Classroom follow-up
              </h2>
              <p className="mt-1 text-xs text-text-muted">
                Actions from completed live classes.
              </p>
            </div>
            {sessions
              ?.filter((s) => s.status === "completed")
              .map((session) => (
                <article
                  className="border-b border-border-default p-4 sm:p-5"
                  key={session.id}
                >
                  <h3 className="text-sm font-bold text-text-primary">{session.title}</h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      className="academy-outline h-9 text-xs sm:text-sm font-medium"
                      onClick={() => setAttendanceModalSession(session)}
                    >
                      View attendance
                    </button>
                    <button
                      className="academy-outline h-9 text-xs sm:text-sm font-medium"
                      onClick={() => setRecordingModalSession(session)}
                    >
                      {session.recordings.length
                        ? "Manage replay"
                        : "Publish replay"}
                    </button>
                  </div>
                </article>
              ))}
            {!sessions?.some((s) => s.status === "completed") && (
              <p className="p-4 sm:p-5 text-xs text-text-muted">
                No completed classes to follow up.
              </p>
            )}
            <p className="p-4 text-xs leading-relaxed text-text-muted border-t border-border-default">
              Attendance shows join records only. Learners without a record are
              not automatically marked absent.
            </p>
          </section>
          <section className="rounded-xl border border-action-primary/30 bg-surface-gold p-4 sm:p-5">
            <h3 className="text-xs font-bold text-text-accent uppercase tracking-wider">
              After a live class
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-text-accent">
              Publish a replay when the recording is ready. Replays are linked
              to the session they came from.
            </p>
          </section>
        </aside>
      </div>

      {/* Schedule Session Modal */}
      <Dialog open={scheduleModalOpen} onOpenChange={setScheduleModalOpen}>
        <DialogContent className="max-h-[90vh] max-w-[570px] overflow-y-auto">
          <p className="text-xs font-bold uppercase tracking-wider text-action-primary">
            New live class
          </p>
          <DialogTitle className="font-display mt-1 text-lg">
            Schedule a cohort session
          </DialogTitle>
          <DialogDescription className="mt-1 text-xs">
            Sessions are attached to a published week in the selected course.
          </DialogDescription>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (
                !newTitle.trim() ||
                !newMeetingUrl.trim() ||
                !newWeekId.trim()
              ) {
                setFeedbackError(
                  "Please provide title, meeting link, and curriculum week ID.",
                );
                return;
              }

              createSessionMutation.mutate({
                curriculumWeekId: newWeekId.trim(),
                title: newTitle.trim(),
                meetingUrl: newMeetingUrl.trim(),
                startsAt: new Date(newStartsAt).toISOString(),
                endsAt: new Date(newEndsAt).toISOString(),
              });
            }}
            className="mt-5 space-y-4 text-xs"
          >
            <div>
              <label
                htmlFor="session-course"
                className="mb-1.5 block font-semibold"
              >
                Course
              </label>
              <Input
                id="session-course"
                value={
                  courses?.find((course) => course.id === effectiveCourseId)
                    ?.name || ""
                }
                readOnly
              />
            </div>
            <div>
              <label
                htmlFor="session-week"
                className="block font-semibold text-text-primary mb-1.5"
              >
                Published curriculum week *
              </label>
              {publishedWeeks.length > 0 ? (
                <select
                  id="session-week"
                  className="w-full rounded-control border border-border-default bg-surface-card px-3 py-2 text-sm text-text-primary academy-select focus:outline-none focus:ring-2 focus:ring-action-primary/20"
                  value={newWeekId}
                  onChange={(e) => setNewWeekId(e.target.value)}
                  required
                >
                  <option value="">Select curriculum week...</option>
                  {publishedWeeks.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.title}
                    </option>
                  ))}
                </select>
              ) : (
                <p role="status" className="text-xs text-text-secondary">
                  {curriculumError
                    ? "Published curriculum is unavailable. Check your course access."
                    : "This course has no published curriculum weeks available for scheduling."}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="session-title"
                className="block font-semibold text-text-primary mb-1.5"
              >
                Class title *
              </label>
              <Input
                id="session-title"
                placeholder="e.g. Concurrency Clinic & Channel Communication"
                value={newTitle}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setNewTitle(e.target.value)
                }
                required
              />
            </div>

            <div>
              <label
                htmlFor="session-meeting"
                className="block font-semibold text-text-primary mb-1.5"
              >
                Secure meeting URL *
              </label>
              <Input
                id="session-meeting"
                type="url"
                placeholder="https://meet.google.com/abc-defg-hij"
                value={newMeetingUrl}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setNewMeetingUrl(e.target.value)
                }
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="session-start"
                  className="block font-semibold text-text-primary mb-1.5"
                >
                  Start date & time *
                </label>
                <Input
                  id="session-start"
                  type="datetime-local"
                  value={newStartsAt}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setNewStartsAt(e.target.value)
                  }
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="session-end"
                  className="block font-semibold text-text-primary mb-1.5"
                >
                  End date & time *
                </label>
                <Input
                  id="session-end"
                  type="datetime-local"
                  value={newEndsAt}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setNewEndsAt(e.target.value)
                  }
                  required
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-border-default">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setScheduleModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                className="academy-dark-button"
                size="sm"
                disabled={
                  createSessionMutation.isPending ||
                  !publishedWeeks.length
                }
              >
                {createSessionMutation.isPending
                  ? "Scheduling..."
                  : "Save session"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Live Attendance Roster Modal */}
      {attendanceModalSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-xl rounded-card border border-border-default bg-surface-raised p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-border-default">
              <div>
                <span className="text-xs text-action-primary font-bold">
                  {attendanceModalSession.title}
                </span>
                <h3 className="text-base font-bold text-text-primary">
                  Live Attendance Sheet
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setAttendanceModalSession(null)}
                className="text-text-muted hover:text-text-primary text-sm font-semibold"
              >
                ✕
              </button>
            </div>

            {attendanceError ? (
              <div role="alert" className="text-xs text-status-danger">
                <p>
                  {isForbiddenError(attendanceError)
                    ? "Teaching access required to view attendance."
                    : "Unable to load attendance records."}
                </p>
                <button
                  className="academy-outline mt-2"
                  onClick={() => void refetchAttendance()}
                >
                  Try again
                </button>
              </div>
            ) : rosterLoading ? (
              <div className="p-8 text-center text-xs text-text-muted">
                Loading attendance records...
              </div>
            ) : !attendanceRoster || attendanceRoster.length === 0 ? (
              <div className="p-8 text-center text-xs text-text-muted">
                No attendance records logged for this session yet.
              </div>
            ) : (
              <div className="divide-y divide-border-default max-h-72 overflow-y-auto">
                {attendanceRoster.map((entry) => (
                  <div
                    key={entry.attendance.id}
                    className="py-2.5 px-3 flex items-center justify-between text-xs"
                  >
                    <div>
                      <strong className="block text-text-primary">
                        {entry.learner.firstName} {entry.learner.lastName}
                      </strong>
                      <span className="font-mono text-xs text-text-muted">
                        Learner ID: {entry.learner.userId}
                      </span>
                    </div>
                    <div className="text-right text-xs text-text-muted">
                      <span className="text-status-success font-medium block">
                        Attended
                      </span>
                      <span>
                        Joined{" "}
                        {new Date(
                          entry.attendance.firstJoinedAt,
                        ).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleModalSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-card border border-border-default bg-surface-raised p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-border-default">
              <h3 className="text-base font-bold text-text-primary">
                Reschedule Class Session
              </h3>
              <button
                type="button"
                onClick={() => setRescheduleModalSession(null)}
                className="text-text-muted hover:text-text-primary text-sm font-semibold"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!rescheduleReason.trim()) {
                  setFeedbackError("Reason for rescheduling is required.");
                  return;
                }

                rescheduleMutation.mutate({
                  sessionId: rescheduleModalSession.id,
                  expectedUpdatedAt: rescheduleModalSession.updatedAt,
                  startsAt: new Date(newStartsAt).toISOString(),
                  endsAt: new Date(newEndsAt).toISOString(),
                  reason: rescheduleReason.trim(),
                });
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="block font-semibold text-text-muted uppercase tracking-wider mb-1">
                  New Start Time *
                </label>
                <Input
                  type="datetime-local"
                  value={newStartsAt}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setNewStartsAt(e.target.value)
                  }
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-text-muted uppercase tracking-wider mb-1">
                  New End Time *
                </label>
                <Input
                  type="datetime-local"
                  value={newEndsAt}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setNewEndsAt(e.target.value)
                  }
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-text-muted uppercase tracking-wider mb-1">
                  Reschedule Reason *
                </label>
                <textarea
                  className="w-full rounded-control border border-border-default bg-surface-base px-3 py-2 text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-action-primary/20 min-h-[70px]"
                  placeholder="e.g. Moved to accommodate instructor timezone clash."
                  value={rescheduleReason}
                  onChange={(e) => setRescheduleReason(e.target.value)}
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-border-default">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setRescheduleModalSession(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  className="academy-dark-button"
                  size="sm"
                  disabled={rescheduleMutation.isPending}
                >
                  {rescheduleMutation.isPending
                    ? "Updating..."
                    : "Confirm Reschedule"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Cancel Modal */}
      {cancelModalSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-card border border-border-default bg-surface-raised p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-border-default">
              <h3 className="text-base font-bold text-status-danger">
                Cancel Class Session
              </h3>
              <button
                type="button"
                onClick={() => setCancelModalSession(null)}
                className="text-text-muted hover:text-text-primary text-sm font-semibold"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!cancelReason.trim()) {
                  setFeedbackError("Cancellation reason is required.");
                  return;
                }

                cancelMutation.mutate({
                  sessionId: cancelModalSession.id,
                  expectedUpdatedAt: cancelModalSession.updatedAt,
                  reason: cancelReason.trim(),
                });
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="block font-semibold text-text-muted uppercase tracking-wider mb-1">
                  Cancellation Reason *
                </label>
                <textarea
                  className="w-full rounded-control border border-border-default bg-surface-base px-3 py-2 text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-action-primary/20 min-h-[70px]"
                  placeholder="e.g. Cancelled due to scheduled national holiday."
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-border-default">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setCancelModalSession(null)}
                >
                  Back
                </Button>
                <Button
                  type="submit"
                  variant="danger"
                  size="sm"
                  disabled={cancelMutation.isPending}
                >
                  {cancelMutation.isPending
                    ? "Cancelling..."
                    : "Confirm Cancel"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Publish Recording Modal */}
      {recordingModalSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-card border border-border-default bg-surface-raised p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-border-default">
              <h3 className="text-base font-bold text-text-primary">
                Publish Session Recording
              </h3>
              <button
                type="button"
                onClick={() => setRecordingModalSession(null)}
                className="text-text-muted hover:text-text-primary text-sm font-semibold"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!recordingTitle.trim() || !recordingUrl.trim()) {
                  setFeedbackError("Title and recording URL are required.");
                  return;
                }

                publishRecordingMutation.mutate({
                  sessionId: recordingModalSession.id,
                  expectedUpdatedAt: recordingModalSession.updatedAt,
                  title: recordingTitle.trim(),
                  url: recordingUrl.trim(),
                });
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="block font-semibold text-text-muted uppercase tracking-wider mb-1">
                  Recording Title *
                </label>
                <Input
                  placeholder="e.g. Session 1 Full Recording & Live Q&A"
                  value={recordingTitle}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setRecordingTitle(e.target.value)
                  }
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-text-muted uppercase tracking-wider mb-1">
                  Recording Video URL *
                </label>
                <Input
                  type="url"
                  placeholder="https://recordings.kybernnexus.com/sess-1.mp4"
                  value={recordingUrl}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setRecordingUrl(e.target.value)
                  }
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-border-default">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setRecordingModalSession(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  className="academy-dark-button"
                  size="sm"
                  disabled={publishRecordingMutation.isPending}
                >
                  {publishRecordingMutation.isPending
                    ? "Publishing..."
                    : "Publish Recording"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
