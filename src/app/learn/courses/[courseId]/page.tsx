"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import {
  listMyEnrollments,
  getPublishedCourseCurriculum,
  listCourseClassSessions,
  joinClassSession,
  getMyAttendanceHistory,
  type ClassSession,
  type CurriculumWeek,
} from "@/lib/api/academy";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  BookOpen,
  Calendar,
  Clock,
  Video,
  FileText,
  GitBranch,
  Link as LinkIcon,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  Play,
  ArrowLeft,
  Radio,
  AlertCircle,
  Users,
  ShieldCheck,
} from "lucide-react";
import { formatDate } from "@/lib/format";

export default function CourseWorkspacePage() {
  const params = useParams();
  const queryClient = useQueryClient();
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const courseId = params?.courseId as string;

  const [activeTab, setActiveTab] = useState<"curriculum" | "sessions" | "attendance">("curriculum");
  const [joiningSessionId, setJoiningSessionId] = useState<string | null>(null);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [lastJoinedSessionId, setLastJoinedSessionId] = useState<string | null>(null);

  // 1. Fetch user enrollments to verify enrollment in this specific course
  const {
    data: enrollmentsData,
    isLoading: isEnrollmentsLoading,
  } = useQuery({
    queryKey: ["enrollments", "me"],
    queryFn: () => listMyEnrollments(),
    enabled: isAuthenticated,
    staleTime: 60 * 1000,
  });

  // 2. Fetch published curriculum content for this course
  const {
    data: curriculumData,
    isLoading: isCurriculumLoading,
  } = useQuery({
    queryKey: ["course", courseId, "curriculum"],
    queryFn: () => getPublishedCourseCurriculum(courseId),
    enabled: Boolean(isAuthenticated && courseId),
    staleTime: 5 * 60 * 1000,
  });

  // 3. Fetch class sessions for this course
  const {
    data: sessionsData,
    isLoading: isSessionsLoading,
  } = useQuery({
    queryKey: ["course", courseId, "sessions"],
    queryFn: () => listCourseClassSessions(courseId, { limit: 50 }),
    enabled: Boolean(isAuthenticated && courseId),
    staleTime: 60 * 1000,
  });

  // 4. Fetch attendance history
  const {
    data: attendanceData,
  } = useQuery({
    queryKey: ["course", courseId, "attendance"],
    queryFn: () => getMyAttendanceHistory(courseId, { limit: 50 }),
    enabled: Boolean(isAuthenticated && courseId),
    staleTime: 60 * 1000,
  });

  // Join session mutation
  const joinMutation = useMutation({
    mutationFn: (sessionId: string) => joinClassSession(sessionId),
    onSuccess: (data, sessionId) => {
      setLastJoinedSessionId(sessionId);
      setJoinError(null);
      // Invalidate attendance query so stats update immediately
      queryClient.invalidateQueries({ queryKey: ["course", courseId, "attendance"] });
      // Open the meeting URL in a secure new tab
      if (typeof window !== "undefined" && data.data?.meetingUrl) {
        window.open(data.data.meetingUrl, "_blank", "noopener,noreferrer");
      }
    },
    onError: (err) => {
      const msg = err instanceof Error ? err.message : "Unable to join class session.";
      setJoinError(msg);
    },
    onSettled: () => {
      setJoiningSessionId(null);
    },
  });

  const handleJoinClass = (sessionId: string) => {
    setJoiningSessionId(sessionId);
    setJoinError(null);
    joinMutation.mutate(sessionId);
  };

  const isLoading =
    isAuthLoading ||
    (isAuthenticated && (isEnrollmentsLoading || isCurriculumLoading || isSessionsLoading));

  const enrollments = enrollmentsData?.data?.enrollments || [];
  const enrollment = enrollments.find(
    (e) => e.courseId === courseId || e.course?.id === courseId
  );

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-48 bg-surface-subtle rounded-control" />
        <div className="h-44 rounded-panel bg-surface-subtle" />
        <div className="space-y-4">
          <div className="h-32 rounded-panel bg-surface-subtle" />
          <div className="h-32 rounded-panel bg-surface-subtle" />
        </div>
      </div>
    );
  }

  // If learner is not enrolled in this course
  if (!enrollment && !isEnrollmentsLoading) {
    return (
      <div className="rounded-panel border border-border-default bg-surface-raised p-8 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-control bg-status-warning/10 text-status-warning mb-4">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="text-xl font-bold tracking-tight text-text-primary">
          Course Enrollment Required
        </h2>
        <p className="mt-2 text-sm text-text-secondary max-w-md mx-auto">
          You do not have an active enrollment for this course. Please return to your workspace or explore open cohort tracks.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/learn/courses">
            <Button variant="secondary" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              <span>My Enrolled Courses</span>
            </Button>
          </Link>
          <Link href="/academy">
            <Button variant="primary">Explore Catalogue</Button>
          </Link>
        </div>
      </div>
    );
  }

  const course = enrollment?.course;
  const cohort = enrollment?.cohort;
  const weeks: CurriculumWeek[] = curriculumData?.data?.weeks || [];
  const sessions: ClassSession[] = sessionsData?.data || [];
  const attendedSessions = attendanceData?.data || [];

  const liveSessions = sessions.filter((s) => s.status === "live");
  const upcomingSessions = sessions.filter((s) => s.status === "scheduled");
  const completedSessions = sessions.filter((s) => s.status === "completed");

  const getMaterialIcon = (kind: string) => {
    switch (kind) {
      case "repository":
        return <GitBranch className="h-4 w-4 text-action-primary" />;
      case "video":
        return <Video className="h-4 w-4 text-action-primary" />;
      case "document":
        return <FileText className="h-4 w-4 text-action-primary" />;
      default:
        return <LinkIcon className="h-4 w-4 text-action-primary" />;
    }
  };

  return (
    <div className="space-y-8">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center gap-2 text-xs font-mono text-text-muted">
        <Link href="/learn/courses" className="hover:text-text-primary transition-colors">
          Courses
        </Link>
        <span>/</span>
        <span className="text-text-primary font-medium">{course?.name}</span>
      </div>

      {/* Course Banner Header */}
      <div className="relative overflow-hidden rounded-panel border border-border-default bg-surface-raised p-6 sm:p-8 shadow-xs">
        <div className="absolute right-0 top-0 -mr-16 -mt-16 h-64 w-64 rounded-full bg-action-primary/10 blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status="brand" size="sm">
                <Sparkles className="h-3 w-3 mr-1" aria-hidden="true" />
                {cohort?.code}
              </StatusBadge>
              <StatusBadge status="success" size="sm">
                Enrolled
              </StatusBadge>
              {liveSessions.length > 0 && (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-status-danger/10 text-status-danger animate-pulse">
                  <Radio className="h-3 w-3" />
                  Live Class in Progress
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
              {course?.name}
            </h1>
            <p className="text-sm text-text-secondary max-w-3xl leading-relaxed">
              {course?.description}
            </p>
          </div>

          <div className="flex flex-wrap md:flex-col items-start md:items-end gap-3 shrink-0">
            <a
              href="https://discord.gg/kybern"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="secondary" size="sm" className="gap-1.5">
                <Users className="h-4 w-4" />
                <span>Discord Community</span>
              </Button>
            </a>
          </div>
        </div>

        {/* Course Quick Stats Bar */}
        <div className="mt-6 pt-6 border-t border-border-subtle grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-text-muted block">Curriculum</span>
            <span className="font-semibold text-text-primary mt-0.5 block">
              {weeks.length} Weeks
            </span>
          </div>
          <div>
            <span className="text-text-muted block">Total Sessions</span>
            <span className="font-semibold text-text-primary mt-0.5 block">
              {sessions.length} Scheduled
            </span>
          </div>
          <div>
            <span className="text-text-muted block">Attendance</span>
            <span className="font-semibold text-status-success mt-0.5 block">
              {attendedSessions.length} Attended
            </span>
          </div>
          <div>
            <span className="text-text-muted block">Cohort Dates</span>
            <span className="font-semibold text-text-primary mt-0.5 block">
              {cohort?.startsAt ? formatDate(cohort.startsAt) : "Upcoming"}
            </span>
          </div>
        </div>
      </div>

      {/* Error banner if join class failed */}
      {joinError && (
        <div className="rounded-card border border-status-danger/20 bg-status-danger/10 p-4 text-sm text-status-danger flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{joinError}</span>
          </div>
          <button
            type="button"
            onClick={() => setJoinError(null)}
            className="text-xs underline hover:no-underline font-medium"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Tabs Navigation */}
      <div className="border-b border-border-default">
        <div className="flex space-x-6">
          <button
            type="button"
            onClick={() => setActiveTab("curriculum")}
            className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === "curriculum"
                ? "border-action-primary text-action-primary"
                : "border-transparent text-text-secondary hover:text-text-primary"
            }`}
          >
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              <span>Syllabus & Materials</span>
              <span className="rounded-full bg-surface-subtle px-2 py-0.5 text-xs text-text-muted">
                {weeks.length}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("sessions")}
            className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === "sessions"
                ? "border-action-primary text-action-primary"
                : "border-transparent text-text-secondary hover:text-text-primary"
            }`}
          >
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span>Class Sessions & Recordings</span>
              <span className="rounded-full bg-surface-subtle px-2 py-0.5 text-xs text-text-muted">
                {sessions.length}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("attendance")}
            className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === "attendance"
                ? "border-action-primary text-action-primary"
                : "border-transparent text-text-secondary hover:text-text-primary"
            }`}
          >
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" />
              <span>Attendance Evidence</span>
              <span className="rounded-full bg-surface-subtle px-2 py-0.5 text-xs text-text-muted">
                {attendedSessions.length}
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* TAB 1: Curriculum & Materials */}
      {activeTab === "curriculum" && (
        <div className="space-y-6">
          {weeks.length > 0 ? (
            <div className="space-y-4">
              {weeks.map((week) => (
                <div
                  key={week.id}
                  className="rounded-panel border border-border-default bg-surface-raised p-6 shadow-xs"
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-border-subtle pb-4">
                    <div>
                      <span className="text-xs font-mono font-semibold text-action-primary uppercase tracking-wider block mb-1">
                        Week {week.position}
                      </span>
                      <h3 className="text-lg font-bold text-text-primary">
                        {week.title}
                      </h3>
                    </div>
                  </div>

                  <p className="mt-3 text-sm text-text-secondary leading-relaxed">
                    {week.summary}
                  </p>

                  {/* Materials */}
                  {week.materials && week.materials.length > 0 && (
                    <div className="mt-5 space-y-2.5">
                      <span className="text-xs font-semibold text-text-muted uppercase tracking-wider block">
                        Learning Materials & Repositories
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {week.materials.map((mat) => (
                          <a
                            key={mat.id}
                            href={mat.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex items-start gap-3 rounded-card border border-border-subtle bg-surface-subtle p-3 hover:border-action-primary/50 hover:bg-surface-canvas transition-all"
                          >
                            <div className="mt-0.5 rounded-control p-1.5 bg-surface-raised border border-border-subtle group-hover:border-action-primary/30">
                              {getMaterialIcon(mat.kind)}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-semibold text-xs text-text-primary truncate group-hover:text-action-primary">
                                  {mat.title}
                                </span>
                                <ExternalLink className="h-3 w-3 text-text-muted group-hover:text-action-primary shrink-0" />
                              </div>
                              {mat.description && (
                                <p className="mt-0.5 text-xs text-text-secondary line-clamp-1">
                                  {mat.description}
                                </p>
                              )}
                              <span className="mt-1 text-[10px] font-mono text-text-muted uppercase block">
                                {mat.kind}
                              </span>
                            </div>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-panel border border-border-dashed border-border-default bg-surface-raised p-8 text-center text-text-muted">
              <BookOpen className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm font-medium text-text-primary">Curriculum In Progress</p>
              <p className="text-xs text-text-secondary mt-1">
                The weekly syllabus is being prepared by course instructors.
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Class Sessions & Recordings */}
      {activeTab === "sessions" && (
        <div className="space-y-8">
          {/* Live / Upcoming Sessions */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-text-primary flex items-center gap-2">
              <Calendar className="h-4 w-4 text-action-primary" />
              <span>Upcoming & Active Sessions</span>
            </h3>

            {[...liveSessions, ...upcomingSessions].length > 0 ? (
              <div className="grid grid-cols-1 gap-4">
                {[...liveSessions, ...upcomingSessions].map((session) => {
                  const isLive = session.status === "live";
                  const isJoining = joiningSessionId === session.id;
                  const hasJoined = lastJoinedSessionId === session.id;

                  return (
                    <div
                      key={session.id}
                      className={`rounded-panel border p-5 transition-all ${
                        isLive
                          ? "border-status-danger/40 bg-status-danger/5 shadow-sm"
                          : "border-border-default bg-surface-raised shadow-xs"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1.5 flex-1">
                          <div className="flex items-center gap-2">
                            {isLive ? (
                              <StatusBadge status="danger" size="sm">
                                <Radio className="h-3 w-3 mr-1 animate-pulse" />
                                LIVE NOW
                              </StatusBadge>
                            ) : (
                              <StatusBadge status="neutral" size="sm">
                                SCHEDULED
                              </StatusBadge>
                            )}
                            <span className="text-xs text-text-muted font-mono">
                              {formatDate(session.startsAt)}
                            </span>
                          </div>

                          <h4 className="text-base font-bold text-text-primary">
                            {session.title}
                          </h4>

                          <div className="flex items-center gap-4 text-xs text-text-secondary">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5 text-text-muted" />
                              <span>
                                {new Date(session.startsAt).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}{" "}
                                -{" "}
                                {new Date(session.endsAt).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            </span>
                            {hasJoined && (
                              <span className="flex items-center gap-1 text-status-success font-medium">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Attendance Logged
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="shrink-0">
                          <Button
                            variant={isLive ? "primary" : "secondary"}
                            size="sm"
                            disabled={isJoining}
                            onClick={() => handleJoinClass(session.id)}
                            className="w-full sm:w-auto gap-2"
                          >
                            {isJoining ? (
                              <>
                                <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                <span>Joining Room...</span>
                              </>
                            ) : (
                              <>
                                <Video className="h-4 w-4" />
                                <span>{isLive ? "Join Live Classroom" : "Launch Meeting"}</span>
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-panel border border-border-dashed border-border-default bg-surface-raised p-6 text-center text-text-muted">
                <Calendar className="h-6 w-6 mx-auto mb-2 opacity-50" />
                <p className="text-sm font-medium text-text-primary">
                  No upcoming sessions scheduled right now
                </p>
                <p className="text-xs text-text-secondary mt-1">
                  Instructor schedules will appear here prior to lecture start times.
                </p>
              </div>
            )}
          </div>

          {/* Past Sessions & Recordings */}
          <div className="space-y-4 pt-4 border-t border-border-default">
            <h3 className="text-base font-bold text-text-primary flex items-center gap-2">
              <Play className="h-4 w-4 text-action-primary" />
              <span>Past Sessions & Recordings</span>
            </h3>

            {completedSessions.length > 0 ? (
              <div className="space-y-3">
                {completedSessions.map((session) => (
                  <div
                    key={session.id}
                    className="rounded-panel border border-border-default bg-surface-raised p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status="neutral" size="sm">
                          COMPLETED
                        </StatusBadge>
                        <span className="text-xs font-mono text-text-muted">
                          {formatDate(session.startsAt)}
                        </span>
                      </div>
                      <h4 className="mt-1 font-semibold text-sm text-text-primary">
                        {session.title}
                      </h4>
                    </div>

                    <div className="flex items-center gap-2">
                      {session.recordings && session.recordings.length > 0 ? (
                        session.recordings.map((rec) => (
                          <a
                            key={rec.id}
                            href={rec.url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Button variant="secondary" size="sm" className="gap-1.5 text-xs">
                              <Play className="h-3.5 w-3.5 text-action-primary" />
                              <span>Watch: {rec.title || "Recording"}</span>
                            </Button>
                          </a>
                        ))
                      ) : (
                        <span className="text-xs text-text-muted italic">
                          Recording processing
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-text-muted">No completed sessions recorded yet.</p>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Attendance Evidence */}
      {activeTab === "attendance" && (
        <div className="space-y-6">
          <div className="rounded-panel border border-border-default bg-surface-raised p-6 shadow-xs">
            <h3 className="font-bold text-base text-text-primary">
              Immutable Attendance Records
            </h3>
            <p className="mt-1 text-xs text-text-secondary">
              Kybern Academy cryptographically registers your live class participation when you join classroom sessions.
            </p>

            <div className="mt-6 divide-y divide-border-subtle">
              {attendedSessions.length > 0 ? (
                attendedSessions.map((item, idx) => (
                  <div
                    key={item.attendance?.id || item.session.id || idx}
                    className="py-3.5 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-status-success/10 text-status-success flex items-center justify-center shrink-0">
                        <CheckCircle2 className="h-4 w-4" />
                      </div>
                      <div>
                        <span className="font-medium text-xs text-text-primary block">
                          Joined Session: {item.session.title}
                        </span>
                        <span className="text-[11px] font-mono text-text-muted">
                          {item.attendance?.firstJoinedAt
                            ? `First joined: ${new Date(item.attendance.firstJoinedAt).toLocaleString()}`
                            : "Attendance registered"}
                        </span>
                      </div>
                    </div>

                    <StatusBadge
                      status={item.evidence === "recorded" ? "success" : "neutral"}
                      size="sm"
                    >
                      {item.evidence.toUpperCase()}
                    </StatusBadge>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-text-muted">
                  <ShieldCheck className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm font-medium text-text-primary">
                    No Attendance Records Yet
                  </p>
                  <p className="text-xs text-text-secondary mt-1">
                    Your attendance will be automatically verified whenever you join live cohort sessions.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
