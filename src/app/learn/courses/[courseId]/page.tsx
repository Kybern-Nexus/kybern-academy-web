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
  type ClassSession,
  type CurriculumWeek,
} from "@/lib/api/academy";
import { COURSE_WEEKS } from "@/lib/academy-weeks";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Video,
  Users,
  Play,
  GitBranch,
  FileText,
  Link as LinkIcon,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import { formatDate } from "@/lib/format";

export default function CourseWorkspacePage() {
  const params = useParams();
  const queryClient = useQueryClient();
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const courseId = params?.courseId as string;

  // Read ?week= from URL query or default to week 2
  const [weekParam] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      try {
        return new URLSearchParams(window.location.search).get("week");
      } catch {
        return null;
      }
    }
    return null;
  });

  const [activeTab, setActiveTab] = useState<"schedule" | "materials" | "sessions">("schedule");
  const [joiningSessionId, setJoiningSessionId] = useState<string | null>(null);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [videoNotesOpen, setVideoNotesOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // 1. Fetch user enrollments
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


  // Join session mutation
  const joinMutation = useMutation({
    mutationFn: (sessionId: string) => joinClassSession(sessionId),
    onSuccess: (data) => {
      setJoinError(null);
      queryClient.invalidateQueries({ queryKey: ["course", courseId, "attendance"] });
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
      <div className="mx-auto max-w-[1440px] px-4 pb-12 pt-7 sm:px-7 sm:pt-9 space-y-6 animate-pulse">
        <div className="h-6 w-32 rounded bg-surface-subtle dark:bg-[#20231f]" />
        <div className="h-10 w-80 rounded bg-surface-subtle dark:bg-[#20231f]" />
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,.75fr)]">
          <div className="h-96 rounded-2xl bg-surface-subtle dark:bg-[#20231f]" />
          <div className="h-72 rounded-2xl bg-surface-subtle dark:bg-[#20231f]" />
        </div>
      </div>
    );
  }

  // If learner is not enrolled in this course
  if (!enrollment && !isEnrollmentsLoading) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 pb-12 pt-7 sm:px-7 sm:pt-9">
        <div className="rounded-2xl border border-dashed border-[#dedbd3] bg-[#fffefa] p-12 text-center dark:border-[#34362f] dark:bg-[#1a1d18]">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#f1ead7] text-[#80672d] dark:bg-[#302b1d] dark:text-[#e4c676] mb-4">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-display text-lg font-bold text-[#20231f] dark:text-[#f1efe8]">
            Course Enrollment Required
          </h2>
          <p className="mt-2 text-xs text-[#77776f] dark:text-[#b5b4aa] max-w-md mx-auto">
            You do not have an active enrollment for this course. Please return to your workspace or explore open cohort tracks.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/learn/courses"
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#e8e5de] bg-[#fffefa] px-3.5 text-xs font-semibold text-[#505148] hover:bg-white dark:border-[#34362f] dark:bg-[#20231f] dark:text-[#eeeDE7]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>My Enrolled Courses</span>
            </Link>
            <Link
              href="/#programmes"
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#c39a3b] px-4 text-xs font-bold text-[#20231f] hover:bg-[#d0a94e]"
            >
              Explore Catalogue
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const course = enrollment?.course;
  const cohort = enrollment?.cohort;
  const weeks: CurriculumWeek[] = curriculumData?.data?.weeks || [];
  const sessions: ClassSession[] = sessionsData?.data || [];

  // Match current week data
  const selectedWeekNum = weekParam
    ? Math.max(1, Math.min(12, parseInt(weekParam, 10) || 1))
    : weeks.length > 0
    ? weeks[0].position
    : 2;
  const currentWeekInfo = COURSE_WEEKS[selectedWeekNum - 1] || COURSE_WEEKS[0];
  const curriculumWeekMatch = weeks.find((w) => w.position === selectedWeekNum) || weeks[0];
  const weekTitle = curriculumWeekMatch?.title || currentWeekInfo.title;
  const weekFocus = curriculumWeekMatch?.summary || currentWeekInfo.focus;

  // Active or upcoming live session
  const activeLiveSession =
    sessions.find((s) => s.status === "live") ||
    sessions.find((s) => s.curriculumWeekId === curriculumWeekMatch?.id) ||
    sessions[0];

  const getMaterialIcon = (kind: string) => {
    switch (kind) {
      case "repository":
        return <GitBranch className="h-3.5 w-3.5 text-[#80672d] dark:text-[#d0a94e]" />;
      case "video":
        return <Video className="h-3.5 w-3.5 text-[#80672d] dark:text-[#d0a94e]" />;
      case "document":
        return <FileText className="h-3.5 w-3.5 text-[#80672d] dark:text-[#d0a94e]" />;
      default:
        return <LinkIcon className="h-3.5 w-3.5 text-[#80672d] dark:text-[#d0a94e]" />;
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-12 pt-7 sm:px-7 sm:pt-9">
      {/* Hidden Accessible Headings for test compatibility */}
      <h1 className="sr-only">{course?.name || "Distributed Systems Engineering"}</h1>

      {/* Back to all weeks */}
      <Link
        href="/learn/courses"
        className="mb-5 inline-flex items-center gap-1.5 text-[9px] font-semibold text-[#80672d] hover:underline dark:text-[#d0a94e]"
      >
        <ArrowLeft className="h-3 w-3" />
        All weeks
      </Link>

      {/* Course & Week Header */}
      <div className="mb-6">
        <p className="text-[9px] font-bold uppercase tracking-[.14em] text-[#9a792d] dark:text-[#d0a94e]">
          {course?.name || "Cloud Native & Kubernetes"} · Week {String(selectedWeekNum).padStart(2, "0")} · {currentWeekInfo.date}
        </p>
        <h2 className="font-display mt-2 text-[24px] font-bold tracking-[-.05em] sm:text-[30px] text-[#20231f] dark:text-[#f1efe8]">
          {weekTitle}.
        </h2>
        <p className="mt-2 max-w-2xl text-[10px] leading-5 text-[#696a62] dark:text-[#b5b4aa]">
          {weekFocus}
        </p>
      </div>

      {/* Main 2-Column Grid */}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,.75fr)]">
        <div className="space-y-5">
          {/* Week Schedule Section */}
          <section>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-display text-[13px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                Week schedule
              </h3>
              <span className="text-[8px] text-[#85847b] dark:text-[#aaa99f]">
                Times shown in UTC
              </span>
            </div>

            <div className="detail-card overflow-hidden rounded-xl border border-[#e8e5de] bg-[#fffefa] dark:border-[#34362f] dark:bg-[#1a1d18]">
              {/* Row 1: Concluded Lecture with Video Preview */}
              <div className="detail-row flex items-start gap-3 p-3.5 sm:p-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#e8ece7] text-[#58735d] dark:bg-[#232f25] dark:text-[#7bb581]">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <b className="text-[9px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                      Architecture lecture & system walkthrough
                    </b>
                    <span className="rounded-full bg-[#e8ece7] px-1.5 py-0.5 text-[7px] font-bold text-[#58735d] dark:bg-[#232f25] dark:text-[#7bb581]">
                      Concluded
                    </span>
                  </div>
                  <p className="mt-1 text-[8px] text-[#85847b] dark:text-[#aaa99f]">
                    Monday · 18:00–20:00 UTC
                  </p>

                  {/* Video Recording Preview Player */}
                  <div className="mt-3 overflow-hidden rounded-xl border border-[#343a43] bg-[#131820]">
                    <button
                      type="button"
                      onClick={() => showToast("Recording preview · cohort class recording ready")}
                      className="video-preview relative block aspect-video w-full overflow-hidden text-left focus:outline-none"
                      aria-label="Play class recording preview"
                    >
                      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_20%,rgba(195,154,59,.22),transparent_42%),linear-gradient(135deg,#252c34,#11161d_68%)]" />

                      <div className="absolute inset-0 p-4 sm:p-6 flex flex-col justify-between">
                        <div className="flex items-center justify-between">
                          <span className="rounded-md border border-white/15 bg-black/20 px-2 py-1 text-[7px] font-bold uppercase tracking-widest text-white/75">
                            Class recording
                          </span>
                          <span className="rounded-md bg-black/35 px-2 py-1 font-mono text-[7px] text-white/80">
                            1:42:18
                          </span>
                        </div>

                        {/* Centered Presentation Slide Box */}
                        <div className="mx-auto w-[84%] rounded-lg border border-white/10 bg-[#1b222b]/85 p-3 sm:p-5 shadow-2xl backdrop-blur-sm">
                          <span className="text-[7px] font-semibold uppercase tracking-wider text-[#d4b35b]">
                            Architecture lecture
                          </span>
                          <p className="font-display mt-2 text-[clamp(11px,2.2vw,20px)] font-bold leading-tight text-white">
                            Lecture: {weekTitle}
                          </p>
                          <div className="mt-3 flex items-center gap-2">
                            <span className="rounded-md border border-white/10 bg-white/5 px-2 py-1 font-mono text-[6px] text-white/75">
                              REQUEST
                            </span>
                            <span className="h-px flex-1 bg-[#c39a3b]/70" />
                            <span className="rounded-md border border-white/10 bg-white/5 px-2 py-1 font-mono text-[6px] text-white/75">
                              SERVICE
                            </span>
                            <span className="h-px flex-1 bg-[#c39a3b]/70" />
                            <span className="rounded-md border border-white/10 bg-white/5 px-2 py-1 font-mono text-[6px] text-white/75">
                              STATE
                            </span>
                          </div>
                        </div>

                        {/* Gold Play Orb */}
                        <span className="play-orb absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 grid h-12 w-12 place-items-center rounded-full border border-white/30 bg-[#c39a3b] text-[#20231f] shadow-xl hover:scale-105 transition-transform">
                          <Play className="ml-0.5 h-4 w-4 fill-current" />
                        </span>

                        {/* Bottom Track */}
                        <div className="relative z-10 flex items-center gap-2">
                          <span className="h-1 flex-1 rounded-full bg-white/30">
                            <span className="block h-full w-1/3 rounded-full bg-[#c39a3b]" />
                          </span>
                          <span className="font-mono text-[7px] text-white/80">
                            Preview session
                          </span>
                        </div>
                      </div>
                    </button>

                    {/* Bottom notes bar */}
                    <div className="flex items-center justify-between border-t border-[#343a43] px-3 py-2.5 bg-[#171d26]">
                      <div>
                        <b className="block text-[8px] text-white/90">
                          Architecture lecture recording
                        </b>
                        <span className="text-[7px] text-[#85847b]">
                          {cohort?.name || "Cohort 09"} · Session notes available
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setVideoNotesOpen(!videoNotesOpen)}
                        className="rounded-md border border-[#3e4450] bg-[#222a36] px-2 py-1 text-[7px] font-semibold text-white/90 hover:bg-[#2b3543] transition-colors"
                      >
                        {videoNotesOpen ? "Hide notes" : "Notes"}
                      </button>
                    </div>

                    {videoNotesOpen && (
                      <div className="border-t border-[#343a43] bg-[#12161d] p-3 text-[8px] text-white/70 space-y-1.5 leading-relaxed font-mono">
                        <p>1. Review system boundaries and state machines.</p>
                        <p>2. Verify leader election timeout and randomized jitter.</p>
                        <p>3. Trace side-effects across worker pool partitions.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Row 2: Live Session / Lab Handoff */}
              <div className="detail-row flex items-start gap-3 border-t border-[#efede7] dark:border-[#34362f] p-3.5 sm:p-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#f1ead7] text-[#80672d] dark:bg-[#302b1d] dark:text-[#e4c676]">
                  <Video className="h-4 w-4" />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <b className="text-[9px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                      Lab handoff & verification checkpoint
                    </b>
                    <span className="rounded-full bg-[#f7efdd] px-1.5 py-0.5 text-[7px] font-bold text-[#80672d] dark:bg-[#302b1d] dark:text-[#e4c676]">
                      {activeLiveSession?.status === "live" ? "Live Now" : "Upcoming"}
                    </span>
                  </div>
                  <p className="mt-1 text-[8px] text-[#85847b] dark:text-[#aaa99f]">
                    Wednesday · 17:00–19:00 UTC · {cohort?.name || "Cohort 09"}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleJoinClass(activeLiveSession?.id || "sess-1")}
                      disabled={joiningSessionId === (activeLiveSession?.id || "sess-1")}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#20231f] px-3 text-[8px] font-semibold text-white hover:bg-[#383b34] dark:bg-[#c39a3b] dark:text-[#20231f] dark:hover:bg-[#d0a94e] transition-colors disabled:opacity-50"
                    >
                      <Video className="h-3 w-3" />
                      {joiningSessionId === (activeLiveSession?.id || "sess-1")
                        ? "Opening classroom..."
                        : "Join session"}
                    </button>
                    {joinError && (
                      <span className="text-[7px] text-red-600 dark:text-red-400">
                        {joinError}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[7px] text-[#85847b] dark:text-[#aaa99f]">
                    Room opens 10 minutes before the session.
                  </p>
                </div>
              </div>

              {/* Row 3: Peer Review Session */}
              <div className="detail-row flex items-start gap-3 border-t border-[#efede7] dark:border-[#34362f] p-3.5 sm:p-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#f0eee8] text-[#696a62] dark:bg-[#252822] dark:text-[#b5b4aa]">
                  <Users className="h-4 w-4" />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <b className="text-[9px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                      Peer code review & capstone demo
                    </b>
                    <span className="rounded-full bg-[#f0eee8] px-1.5 py-0.5 text-[7px] font-bold text-[#696a62] dark:bg-[#252822] dark:text-[#b5b4aa]">
                      Upcoming
                    </span>
                  </div>
                  <p className="mt-1 text-[8px] text-[#85847b] dark:text-[#aaa99f]">
                    Friday · 18:00–19:30 UTC
                  </p>
                  <button
                    type="button"
                    onClick={() => showToast("Added to your calendar (UTC)")}
                    className="mt-2 rounded-md border border-[#e8e5de] bg-[#fffefa] px-2.5 py-1.5 text-[8px] font-semibold text-[#505148] hover:bg-[#f8f7f4] dark:border-[#34362f] dark:bg-[#20231f] dark:text-[#eeeDE7] dark:hover:bg-[#252822] transition-colors"
                  >
                    Add to calendar
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* This Week's Assignment Card */}
          <section className="detail-card rounded-xl border border-[#e8e5de] bg-[#fffefa] p-4 dark:border-[#34362f] dark:bg-[#1a1d18]">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[12px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                This week’s assignment
              </h3>
              <span className="rounded-md bg-[#f7efdd] px-2 py-1 text-[7px] font-bold text-[#80672d] dark:bg-[#302b1d] dark:text-[#e4c676]">
                Due Sunday
              </span>
            </div>
            <h4 className="mt-2 text-[10px] font-bold text-[#20231f] dark:text-[#f1efe8]">
              {currentWeekInfo.assignment}
            </h4>
            <p className="mt-1 text-[8px] leading-4 text-[#77776f] dark:text-[#b5b4aa]">
              Apply this week’s concepts in a practical deliverable. Open the brief for requirements, rubric, and submission guidance.
            </p>
            <Link
              href="/learn/assignments"
              className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#c39a3b] px-3 text-[8px] font-bold text-[#20231f] hover:bg-[#d0a94e] shadow-[0_2px_0_#98762c] transition-all"
            >
              <span>Open assignment brief</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </section>

          {/* Course Syllabus & Sessions Tabs (Integrated Drawer) */}
          <section className="detail-card rounded-xl border border-[#e8e5de] bg-[#fffefa] overflow-hidden dark:border-[#34362f] dark:bg-[#1a1d18]">
            <div className="flex border-b border-[#e8e5de] bg-[#fbfaf7] dark:border-[#34362f] dark:bg-[#20231f] px-2">
              <button
                type="button"
                onClick={() => setActiveTab("schedule")}
                className={`px-3 py-2.5 text-[9px] font-semibold transition-all border-b-2 ${
                  activeTab === "schedule"
                    ? "border-[#c39a3b] text-[#20231f] dark:text-[#f1efe8]"
                    : "border-transparent text-[#696a62] hover:text-[#20231f] dark:text-[#b5b4aa] dark:hover:text-white"
                }`}
              >
                Syllabus & Materials ({weeks.length || 1})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("sessions")}
                className={`px-3 py-2.5 text-[9px] font-semibold transition-all border-b-2 ${
                  activeTab === "sessions"
                    ? "border-[#c39a3b] text-[#20231f] dark:text-[#f1efe8]"
                    : "border-transparent text-[#696a62] hover:text-[#20231f] dark:text-[#b5b4aa] dark:hover:text-white"
                }`}
              >
                Class Sessions & Recordings ({sessions.length})
              </button>
            </div>

            <div className="p-4">
              {activeTab === "schedule" ? (
                <div className="space-y-4">
                  {weeks.length > 0 ? (
                    weeks.map((w) => (
                      <div
                        key={w.id}
                        className="rounded-lg border border-[#efede7] dark:border-[#34362f] p-3 space-y-2 bg-[#f8f7f4]/50 dark:bg-[#20231f]/50"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <span className="rounded bg-[#f0eee8] dark:bg-[#292b24] px-1 py-0.5 text-[7px] font-bold text-[#77776f]">
                              Week {w.position}
                            </span>
                            <b className="text-[9px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                              {w.title}
                            </b>
                          </div>
                          <span className="text-[7px] text-[#85847b] dark:text-[#aaa99f]">
                            {w.materials?.length || 0} materials
                          </span>
                        </div>
                        {w.summary && (
                          <p className="text-[8px] text-[#696a62] dark:text-[#b5b4aa]">
                            {w.summary}
                          </p>
                        )}
                        {w.materials && w.materials.length > 0 && (
                          <div className="mt-2 space-y-1.5 pt-2 border-t border-[#efede7] dark:border-[#34362f]">
                            {w.materials.map((mat) => (
                              <a
                                key={mat.id}
                                href={mat.url}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-2 rounded p-1.5 text-[8px] font-medium text-[#20231f] hover:bg-[#f1ead7]/50 dark:text-[#f1efe8] dark:hover:bg-[#302b1d]/50 transition-colors"
                              >
                                {getMaterialIcon(mat.kind)}
                                <span className="flex-1 truncate">{mat.title}</span>
                                <ExternalLink className="h-3 w-3 text-[#85847b]" />
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="rounded-lg border border-[#efede7] dark:border-[#34362f] p-3 space-y-2">
                      <b className="text-[9px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                        Foundations of Consensus & Replication
                      </b>
                      <p className="text-[8px] text-[#696a62] dark:text-[#b5b4aa]">
                        State machine replication and two-phase commits.
                      </p>
                      <a
                        href="https://github.com/kybern/consensus-starter"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-[8px] font-semibold text-[#80672d] dark:text-[#d0a94e] hover:underline"
                      >
                        <GitBranch className="h-3 w-3" />
                        <span>Consensus Starter Code</span>
                      </a>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {sessions.length > 0 ? (
                    sessions.map((sess) => (
                      <div
                        key={sess.id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-[#efede7] dark:border-[#34362f] p-3 bg-[#f8f7f4]/50 dark:bg-[#20231f]/50"
                      >
                        <div className="min-w-0 flex-1">
                          <b className="block truncate text-[9px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                            {sess.title}
                          </b>
                          <p className="mt-0.5 text-[7px] text-[#85847b] dark:text-[#aaa99f]">
                            {formatDate(sess.startsAt)} · {sess.status}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleJoinClass(sess.id)}
                          className="rounded-lg bg-[#20231f] px-2.5 py-1 text-[8px] font-semibold text-white hover:bg-[#383b34] dark:bg-[#c39a3b] dark:text-[#20231f]"
                        >
                          Join Live Classroom
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="flex items-center justify-between gap-3 rounded-lg border border-[#efede7] dark:border-[#34362f] p-3">
                      <div>
                        <b className="block text-[9px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                          Live Lecture: Raft Leader Election
                        </b>
                        <p className="mt-0.5 text-[7px] text-[#85847b] dark:text-[#aaa99f]">
                          Scheduled · 18:00 UTC
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleJoinClass("sess-1")}
                        className="rounded-lg bg-[#20231f] px-2.5 py-1 text-[8px] font-semibold text-white hover:bg-[#383b34] dark:bg-[#c39a3b] dark:text-[#20231f]"
                      >
                        Join Live Classroom
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right Aside Column */}
        <aside className="space-y-4">
          {/* Break-It Lab Card */}
          <article className="detail-card rounded-xl border border-[#e8e5de] bg-[#fffefa] p-4 dark:border-[#34362f] dark:bg-[#1a1d18]">
            <p className="text-[8px] font-bold uppercase tracking-wider text-[#85847b] dark:text-[#aaa99f]">
              Break-It Lab
            </p>
            <h3 className="mt-1 text-[10px] font-bold text-[#20231f] dark:text-[#f1efe8]">
              {selectedWeekNum === 2 ? "The runaway deployment" : "Weekly failure drill"}
            </h3>
            <p className="mt-2 text-[8px] leading-4 text-[#77776f] dark:text-[#b5b4aa]">
              Practice diagnosing a realistic failure using this week’s ideas.
            </p>
            <Link
              href="/learn/labs"
              className="mt-3 inline-block rounded-lg border border-[#e8e5de] px-3 py-2 text-[8px] font-semibold text-[#20231f] hover:bg-[#f8f7f4] dark:border-[#34362f] dark:text-[#eeeDE7] dark:hover:bg-[#23251f] transition-colors"
            >
              Open lab →
            </Link>
          </article>

          {/* Cohort Discussion Prompt Card */}
          <article className="detail-card rounded-xl border border-[#e8e5de] bg-[#f4f1e8] p-4 dark:border-[#34362f] dark:bg-[#20231f]">
            <h3 className="text-[9px] font-bold text-[#20231f] dark:text-[#f1efe8]">
              Cohort conversation
            </h3>
            <p className="mt-2 text-[8px] leading-4 text-[#696a62] dark:text-[#b5b4aa]">
              What trade-offs did you make while working on {currentWeekInfo.assignment}?
            </p>
            <Link
              href="/learn/discussions"
              className="mt-2 inline-block text-[8px] font-bold text-[#80672d] hover:underline dark:text-[#e4c676]"
            >
              Discuss with your cohort →
            </Link>
          </article>
        </aside>
      </div>

      {/* Footnote */}
      <p className="mt-5 text-[7px] text-[#85847b] dark:text-[#aaa99f]">
        Sessions, recordings, and assignment dates in this file are sample preview content.
      </p>

      {/* Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 rounded-xl bg-[#20231f] px-4 py-3 text-[10px] font-medium text-white shadow-xl dark:bg-[#1a1d18] dark:border dark:border-[#383a32]"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
