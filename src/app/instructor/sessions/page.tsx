"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import {
  listCohorts,
  listCohortCourses,
  listCourseClassSessions,
  createClassSession,
  rescheduleClassSession,
  cancelClassSession,
  publishSessionRecording,
  listClassSessionAttendance,
  getPublishedCourseCurriculum,
  type Course,
  type ClassSession,
  type AttendanceRosterEntry,
  type CreateClassSessionRequest,
} from "@/lib/api/academy";
import { InstructorNav } from "@/components/instructor/instructor-nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Calendar,
  Plus,
  Video,
  Users,
  Clock,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Edit3,
  XCircle,
  Film,
  History,
} from "lucide-react";
import { isKybernApiError } from "@/lib/errors";

export default function InstructorSessionsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const [selectedCohortId, setSelectedCohortId] = React.useState<string>("");
  const [selectedCourseId, setSelectedCourseId] = React.useState<string>("");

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
  const [newStartsAt, setNewStartsAt] = React.useState(
    new Date(Date.now() + 86400000).toISOString().slice(0, 16)
  );
  const [newEndsAt, setNewEndsAt] = React.useState(
    new Date(Date.now() + 86400000 + 7200000).toISOString().slice(0, 16)
  );

  const [rescheduleReason, setRescheduleReason] = React.useState("");
  const [cancelReason, setCancelReason] = React.useState("");
  const [recordingTitle, setRecordingTitle] = React.useState("");
  const [recordingUrl, setRecordingUrl] = React.useState("");

  const [feedbackSuccess, setFeedbackSuccess] = React.useState<string | null>(null);
  const [feedbackError, setFeedbackError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login?redirect=/instructor/sessions");
    }
  }, [authLoading, isAuthenticated, router]);

  // Query cohorts
  const { data: cohorts } = useQuery({
    queryKey: ["academy", "cohorts"],
    queryFn: async () => {
      const res = await listCohorts();
      return res.data || [];
    },
    enabled: isAuthenticated,
  });

  React.useEffect(() => {
    if (cohorts && cohorts.length > 0 && !selectedCohortId) {
      setSelectedCohortId(cohorts[0].id);
    }
  }, [cohorts, selectedCohortId]);

  // Query courses
  const { data: courses } = useQuery({
    queryKey: ["academy", "cohort", selectedCohortId, "courses"],
    queryFn: async () => {
      const res = await listCohortCourses(selectedCohortId);
      return res.data || [];
    },
    enabled: isAuthenticated && Boolean(selectedCohortId),
  });

  React.useEffect(() => {
    if (courses && courses.length > 0 && !selectedCourseId) {
      setSelectedCourseId(courses[0].id);
    }
  }, [courses, selectedCourseId]);

  // Query sessions for selected course
  const { data: sessions, isLoading: sessionsLoading } = useQuery({
    queryKey: ["academy", "course", selectedCourseId, "sessions"],
    queryFn: async () => {
      const res = await listCourseClassSessions(selectedCourseId);
      return res.data || [];
    },
    enabled: isAuthenticated && Boolean(selectedCourseId),
  });

  // Query published curriculum weeks for session scheduling
  const { data: publishedCurriculum } = useQuery({
    queryKey: ["academy", "course", selectedCourseId, "curriculum", "published"],
    queryFn: async () => {
      try {
        const res = await getPublishedCourseCurriculum(selectedCourseId);
        return res.data;
      } catch {
        return null;
      }
    },
    enabled: isAuthenticated && Boolean(selectedCourseId),
  });

  // Attendance roster query
  const { data: attendanceRoster, isLoading: rosterLoading } = useQuery({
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
      return await createClassSession(selectedCourseId, payload);
    },
    onSuccess: () => {
      setFeedbackSuccess("Class session scheduled successfully.");
      setScheduleModalOpen(false);
      resetScheduleForm();
      queryClient.invalidateQueries({
        queryKey: ["academy", "course", selectedCourseId, "sessions"],
      });
    },
    onError: (err) => {
      setFeedbackError(
        isKybernApiError(err) ? err.message : "Failed to schedule class session."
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
        queryKey: ["academy", "course", selectedCourseId, "sessions"],
      });
    },
    onError: (err) => {
      setFeedbackError(
        isKybernApiError(err) ? err.message : "Failed to reschedule session."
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
        queryKey: ["academy", "course", selectedCourseId, "sessions"],
      });
    },
    onError: (err) => {
      setFeedbackError(
        isKybernApiError(err) ? err.message : "Failed to cancel session."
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
        queryKey: ["academy", "course", selectedCourseId, "sessions"],
      });
    },
    onError: (err) => {
      setFeedbackError(
        isKybernApiError(err) ? err.message : "Failed to publish recording."
      );
    },
  });

  function resetScheduleForm() {
    setNewTitle("");
    setNewMeetingUrl("");
    setNewWeekId("");
    setNewStartsAt(new Date(Date.now() + 86400000).toISOString().slice(0, 16));
    setNewEndsAt(new Date(Date.now() + 86400000 + 7200000).toISOString().slice(0, 16));
  }

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      <InstructorNav />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border-default">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-primary flex items-center gap-2.5">
            <Calendar className="h-6 w-6 text-action-primary" />
            <span>Class Sessions & Live Attendance</span>
          </h1>
          <p className="text-sm text-text-muted mt-1">
            Schedule live interactive lectures, reschedule classes, publish session recordings, and audit real-time student attendance rosters.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            size="sm"
            onClick={() => setScheduleModalOpen(true)}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            <span>Schedule Session</span>
          </Button>
        </div>
      </div>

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

      {/* Cohort & Course Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-card border border-border-default bg-surface-raised text-xs">
        <div>
          <label className="block font-semibold text-text-muted uppercase tracking-wider mb-1.5">
            Active Cohort
          </label>
          <select
            className="w-full rounded-control border border-border-default bg-surface-base px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-action-primary/20"
            value={selectedCohortId}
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
            className="w-full rounded-control border border-border-default bg-surface-base px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-action-primary/20"
            value={selectedCourseId}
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

      {/* Sessions List */}
      <div className="rounded-card border border-border-default bg-surface-raised shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-border-default flex items-center justify-between">
          <h2 className="text-base font-bold text-text-primary">
            Course Class Sessions ({sessions?.length || 0})
          </h2>
          <span className="text-xs text-text-muted">
            Live lectures and hands-on debugging sessions
          </span>
        </div>

        {sessionsLoading ? (
          <div className="p-12 text-center text-sm text-text-muted">
            Loading scheduled sessions...
          </div>
        ) : !sessions || sessions.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <Calendar className="h-10 w-10 text-text-muted mx-auto opacity-50" />
            <p className="text-sm text-text-muted">No sessions scheduled for this course yet.</p>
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
            {sessions.map((sess) => {
              const isCancelled = sess.status === "cancelled";
              return (
                <div
                  key={sess.id}
                  className="p-6 hover:bg-surface-subtle/30 transition-colors flex flex-col md:flex-row md:items-start justify-between gap-6"
                >
                  <div className="space-y-2 max-w-2xl">
                    <div className="flex items-center gap-2.5">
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
                        <span className="text-[10px] text-status-warning font-medium">
                          (Rescheduled {sess.reschedules.length}x)
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-text-muted">
                      <span className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-action-primary" />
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
                        <Video className="h-3.5 w-3.5" />
                        <span>Meeting Room</span>
                        <ExternalLink className="h-3 w-3 opacity-60" />
                      </a>
                    </div>

                    {/* Recordings */}
                    {sess.recordings && sess.recordings.length > 0 && (
                      <div className="pt-2 text-xs text-text-muted space-y-1">
                        <span className="font-semibold text-text-primary block text-[11px]">
                          Published Recordings:
                        </span>
                        {sess.recordings.map((rec) => (
                          <a
                            key={rec.id}
                            href={rec.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-action-primary hover:underline text-[11px] mr-3"
                          >
                            <Film className="h-3.5 w-3.5" />
                            <span>{rec.title}</span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Instructor Actions */}
                  <div className="flex flex-wrap md:flex-col gap-2 shrink-0">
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
                            setNewStartsAt(new Date(sess.startsAt).toISOString().slice(0, 16));
                            setNewEndsAt(new Date(sess.endsAt).toISOString().slice(0, 16));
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
      </div>

      {/* Schedule Session Modal */}
      {scheduleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-card border border-border-default bg-surface-raised p-6 shadow-xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-border-default">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-action-primary" />
                <h3 className="text-base font-bold text-text-primary">
                  Schedule Class Session
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setScheduleModalOpen(false)}
                className="text-text-muted hover:text-text-primary text-sm font-semibold"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newTitle.trim() || !newMeetingUrl.trim() || !newWeekId.trim()) {
                  setFeedbackError("Please provide title, meeting link, and curriculum week ID.");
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
              className="space-y-4 text-xs"
            >
              <div>
                <label className="block font-semibold text-text-muted uppercase tracking-wider mb-1.5">
                  Curriculum Week *
                </label>
                {publishedCurriculum?.weeks && publishedCurriculum.weeks.length > 0 ? (
                  <select
                    className="w-full rounded-control border border-border-default bg-surface-base px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-action-primary/20"
                    value={newWeekId}
                    onChange={(e) => setNewWeekId(e.target.value)}
                    required
                  >
                    <option value="">Select curriculum week...</option>
                    {publishedCurriculum.weeks.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.title}
                      </option>
                    ))}
                  </select>
                ) : (
                  <Input
                    placeholder="Enter curriculum week UUID (e.g. w0000000-...)"
                    value={newWeekId}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setNewWeekId(e.target.value)
                    }
                    required
                  />
                )}
              </div>

              <div>
                <label className="block font-semibold text-text-muted uppercase tracking-wider mb-1.5">
                  Session Title *
                </label>
                <Input
                  placeholder="e.g. Concurrency Clinic & Channel Communication"
                  value={newTitle}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setNewTitle(e.target.value)
                  }
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-text-muted uppercase tracking-wider mb-1.5">
                  Meeting URL *
                </label>
                <Input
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
                  <label className="block font-semibold text-text-muted uppercase tracking-wider mb-1.5">
                    Starts At *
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
                  <label className="block font-semibold text-text-muted uppercase tracking-wider mb-1.5">
                    Ends At *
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
                  size="sm"
                  disabled={createSessionMutation.isPending}
                >
                  {createSessionMutation.isPending ? "Scheduling..." : "Schedule Session"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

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

            {rosterLoading ? (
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
                      <span className="font-mono text-[10px] text-text-muted">
                        Learner ID: {entry.learner.userId}
                      </span>
                    </div>
                    <div className="text-right text-[11px] text-text-muted">
                      <span className="text-status-success font-medium block">
                        Attended
                      </span>
                      <span>
                        Joined {new Date(entry.attendance.firstJoinedAt).toLocaleTimeString()}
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
                  size="sm"
                  disabled={rescheduleMutation.isPending}
                >
                  {rescheduleMutation.isPending ? "Updating..." : "Confirm Reschedule"}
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
                  {cancelMutation.isPending ? "Cancelling..." : "Confirm Cancel"}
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
                  size="sm"
                  disabled={publishRecordingMutation.isPending}
                >
                  {publishRecordingMutation.isPending ? "Publishing..." : "Publish Recording"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
