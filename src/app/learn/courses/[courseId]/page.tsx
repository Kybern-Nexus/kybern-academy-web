"use client";

import { Suspense, useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getPublishedCourseCurriculum,
  listCourseClassSessions,
  joinClassSession,
  listCourseAssignments,
  getMyAttendanceHistory,
} from "@/lib/api/academy";
import { useEnrollments, QueryState } from "@/components/academy/workspace";
import { RecordingPlayer } from "@/components/academy/recording-player";
import { EmptyState } from "@/components/feedback/empty-state";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { formatDate } from "@/lib/format";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CircleCheck,
  Clock,
  CloudCog,
  FileText,
  GitBranch,
  Lock,
  MessagesSquare,
  Play,
  UserCheck,
  Video,
  VideoOff,
  X,
} from "lucide-react";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function CourseWorkspace() {
  const { courseId } = useParams<{ courseId: string }>();
  const cache = useQueryClient();
  const enrollments = useEnrollments();
  const enrollment = enrollments.data?.data.enrollments.find(
    (e) => e.courseId === courseId,
  );
  const searchParams = useSearchParams();
  const router = useRouter();
  const weekNumber = Number(searchParams.get("week")) || null;
  const view = weekNumber ? "week" : (searchParams.get("view") ?? "overview");

  const navigate = (target: string) =>
    router.replace(`/learn/courses/${courseId}${target}`, { scroll: false });

  const [scheduleFilter, setScheduleFilter] = useState<
    "all" | "upcoming" | "recorded"
  >("all");
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(
    null,
  );
  const [selectedRecording, setSelectedRecording] = useState<{
    id: string;
    title: string;
    url: string;
    publishedAt: string;
  } | null>(null);

  const curriculum = useQuery({
    queryKey: ["course", courseId, "curriculum"],
    queryFn: () => getPublishedCourseCurriculum(courseId),
    enabled: !!enrollment,
    staleTime: 300000,
  });

  const sessions = useQuery({
    queryKey: ["course", courseId, "sessions"],
    queryFn: () => listCourseClassSessions(courseId, { limit: 50 }),
    enabled: !!enrollment,
  });

  const assignments = useQuery({
    queryKey: ["course", courseId, "assignments"],
    queryFn: () => listCourseAssignments(courseId, { limit: 50 }),
    enabled: !!enrollment,
  });

  const attendance = useQuery({
    queryKey: ["course", courseId, "attendance"],
    queryFn: () => getMyAttendanceHistory(courseId, { limit: 50 }),
    enabled: !!enrollment,
  });

  const join = useMutation({
    mutationFn: (id: string) => joinClassSession(id),
    onSuccess: (result) => {
      window.open(result.data.meetingUrl, "_blank", "noopener,noreferrer");
      void cache.invalidateQueries({
        queryKey: ["course", courseId, "attendance"],
      });
    },
  });

  const weeks = useMemo(() => {
    return curriculum.data?.data?.weeks
      ? curriculum.data.data.weeks
          .slice()
          .sort((a, b) => a.position - b.position)
      : [];
  }, [curriculum.data]);

  const activeWeek = weeks.find((w) => w.position === weekNumber) ?? weeks[0];

  const allSessions = useMemo(
    () => sessions.data?.data ?? [],
    [sessions.data?.data],
  );

  const weekSessions = useMemo(() => {
    if (!activeWeek) return allSessions;
    return allSessions.filter((s) => s.curriculumWeekId === activeWeek.id);
  }, [activeWeek, allSessions]);

  const recordings = useMemo(() => {
    return allSessions.flatMap((s) => s.recordings);
  }, [allSessions]);

  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(timer);
  }, []);
  const canJoin = (session: (typeof allSessions)[number]) =>
    (session.status === "scheduled" || session.status === "live") &&
    now >= new Date(session.startsAt).getTime() - 15 * 60 * 1000 &&
    now < new Date(session.endsAt).getTime();

  const nextSession = useMemo(() => {
    return allSessions
      .filter(
        (s) =>
          s.status === "live" ||
          (s.status === "scheduled" && new Date(s.endsAt).getTime() > now),
      )
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0];
  }, [allSessions, now]);

  const nextSessionWeek = useMemo(() => {
    if (!nextSession) return null;
    return weeks.find((w) => w.id === nextSession.curriculumWeekId);
  }, [nextSession, weeks]);

  const attendanceRecords = useMemo(
    () => attendance.data?.data ?? [],
    [attendance.data?.data],
  );

  const attendedSessionIds = useMemo(() => {
    return new Set(
      attendanceRecords
        .filter((r) => r.evidence === "recorded")
        .map((r) => r.session.id),
    );
  }, [attendanceRecords]);

  const attendedCount = attendedSessionIds.size;

  const currentAssignment = useMemo(() => {
    if (!activeWeek) return null;
    return (
      assignments.data?.data.find(
        (a) => a.curriculumWeekId === activeWeek.id,
      ) ?? null
    );
  }, [activeWeek, assignments.data?.data]);

  const primaryRecording = useMemo(() => {
    const sessionWithRecording = weekSessions.find(
      (s) => s.recordings && s.recordings.length > 0,
    );
    return sessionWithRecording?.recordings[0] ?? null;
  }, [weekSessions]);

  const selectedSession = useMemo(() => {
    if (!selectedSessionId) return null;
    return allSessions.find((s) => s.id === selectedSessionId) ?? null;
  }, [selectedSessionId, allSessions]);

  // Determine week completion state
  const weekState = useMemo(() => {
    if (!weekSessions.length)
      return {
        label: "Upcoming",
        color: "bg-[#aaa99f]",
        pill: "bg-[#f0eee8] text-[#77776f] dark:bg-[#252820] dark:text-[#aaa99f]",
      };
    const allCompleted = weekSessions.every((s) => s.status === "completed");
    if (allCompleted)
      return {
        label: "Completed",
        color: "bg-[#67856b]",
        pill: "bg-[#edf2eb] text-[#4e694f] dark:bg-[#1a2e1d] dark:text-[#7ba181]",
      };
    return {
      label: "In progress",
      color: "bg-[#c39a3b]",
      pill: "bg-[#f1ead7] text-[#80672d] dark:bg-[#302b1d] dark:text-[#e4c676]",
    };
  }, [weekSessions]);

  const completedWeeksCount = useMemo(() => {
    return weeks.filter((w) => {
      const wSessions = allSessions.filter((s) => s.curriculumWeekId === w.id);
      return (
        wSessions.length > 0 && wSessions.every((s) => s.status === "completed")
      );
    }).length;
  }, [weeks, allSessions]);

  const progressPercent = weeks.length
    ? Math.round((completedWeeksCount / weeks.length) * 100)
    : 0;

  const downloadCalendarReminder = (session: {
    title: string;
    startsAt: string;
    endsAt: string;
  }) => {
    const start = new Date(session.startsAt)
      .toISOString()
      .replace(/-|:|\.\d+/g, "");
    const end = new Date(session.endsAt)
      .toISOString()
      .replace(/-|:|\.\d+/g, "");
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Kybern Academy//Class Session//EN",
      "BEGIN:VEVENT",
      `SUMMARY:${session.title}`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      "DESCRIPTION:Kybern Academy live session",
      "STATUS:CONFIRMED",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${session.title.replace(/[^a-zA-Z0-9_-]/g, "_")}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-6 sm:px-7 sm:py-8">
      <QueryState
        pending={enrollments.isLoading}
        error={enrollments.error}
        retry={() => {
          void enrollments.refetch();
        }}
      >
        {!enrollment ? (
          <EmptyState
            title="Course Enrollment Required"
            description="This course is available to enrolled learners."
            action={
              <Link className="academy-link" href="/learn/courses">
                My Enrolled Courses
              </Link>
            }
          />
        ) : (
          <>
            {/* 1. COURSE OVERVIEW VIEW (preview 07 courseView) */}
            {view === "overview" && (
              <section id="courseView" className="space-y-7">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#85847b]">
                      <span>YOUR LEARNING</span>
                      <span className="h-1.5 w-1.5 rounded-full bg-[#c39a3b]"></span>
                      <span>{enrollment.cohort.name.toUpperCase()}</span>
                    </div>
                    <h1 className="font-display text-2xl font-extrabold tracking-[-.05em] text-text-primary sm:text-3xl">
                      {enrollment.course.name}
                    </h1>
                    <p className="mt-1.5 max-w-xl text-xs sm:text-sm leading-relaxed text-[#696a62] dark:text-[#aaa99f]">
                      {enrollment.course.description}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-[#edf2eb] px-3 py-1.5 text-xs font-bold text-[#4e694f] dark:bg-[#1a2e1d] dark:text-[#7ba181]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#67856b]"></span>
                    {enrollment.status.replace("_", " ")} · {weeks.length}{" "}
                    modules
                  </span>
                </div>

                {/* Hero Course Progress Card */}
                <div className="surface overflow-hidden rounded-2xl border border-[#e8e5de] bg-[#fffefa] dark:border-[#34362f] dark:bg-[#1a1d18]">
                  <div className="grid gap-5 p-5 lg:grid-cols-[1fr_330px] lg:items-center">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#f1ead7] text-[#80672d] dark:bg-[#302b1d] dark:text-[#e4c676]">
                          <CloudCog className="h-4 w-4" />
                        </span>
                        <span className="text-xs font-bold uppercase tracking-[.12em] text-[#80672d] dark:text-[#e4c676]">
                          Your course
                        </span>
                      </div>
                      <h2 className="font-display mt-3 text-lg font-extrabold tracking-tight sm:text-xl">
                        Keep your learning moving.
                      </h2>
                      <p className="mt-1 max-w-xl text-xs sm:text-sm leading-relaxed text-[#77776f] dark:text-[#aaa99f]">
                        Each module brings your live class, recording,
                        materials, lab, and assignment into one place.
                      </p>
                      <div className="mt-4">
                        <div className="mb-1.5 flex items-center justify-between text-xs">
                          <span className="font-semibold text-text-primary">
                            {completedWeeksCount} of {weeks.length} modules
                            complete
                          </span>
                          <span className="text-[#85847b]">
                            {progressPercent}%
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-[#eeece6] dark:bg-[#30322c]">
                          <div
                            className="h-full rounded-full bg-[#91a78e] transition-all duration-300"
                            style={{ width: `${progressPercent}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>

                    {/* Up next card */}
                    {nextSession ? (
                      <button
                        onClick={() => {
                          if (nextSessionWeek)
                            navigate(`?week=${nextSessionWeek.position}`);
                          else setSelectedSessionId(nextSession.id);
                        }}
                        className="group rounded-xl border border-[#e7dfc9] bg-[#f6f2e7] p-4 text-left hover:border-[#c9b77e] dark:border-[#4a422c] dark:bg-[#28251c] transition"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold uppercase tracking-[.12em] text-[#80672d] dark:text-[#d4bd7b]">
                            Up next ·{" "}
                            {formatDate(nextSession.startsAt, "EEEE, d MMMM")}
                          </span>
                          <ArrowUpRight className="h-4 w-4 text-[#80672d] dark:text-[#d4bd7b]" />
                        </div>
                        <h3 className="mt-2 text-sm font-bold text-text-primary">
                          {nextSession.title}
                        </h3>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-[#77776f] dark:text-[#aaa99f]">
                          <Clock className="h-3.5 w-3.5" />
                          {formatDate(nextSession.startsAt, "HH:mm")}–
                          {formatDate(nextSession.endsAt, "HH:mm")} Local
                          <span>·</span>
                          <Video className="h-3.5 w-3.5" />
                          Live class
                        </p>
                        <span className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#20231f] px-3 py-1.5 text-xs font-bold text-white group-hover:bg-[#393c35] dark:bg-[#c39a3b] dark:text-[#20231f] transition">
                          See session details{" "}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </button>
                    ) : (
                      <div className="rounded-xl border border-[#e8e5de] bg-[#f8f7f4] p-4 text-xs text-[#85847b] dark:border-[#34362f] dark:bg-[#20231f]">
                        <p className="font-semibold text-text-primary">
                          No live session scheduled
                        </p>
                        <p className="mt-1">
                          Check back soon or explore weekly modules below.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Stats Bar */}
                  <div className="grid grid-cols-3 border-t border-[#e8e5de] dark:border-[#34362f]">
                    <div className="border-r border-[#e8e5de] px-4 py-3 sm:px-5 dark:border-[#34362f]">
                      <p className="text-xs font-bold uppercase tracking-[.11em] text-[#85847b]">
                        Weekly modules
                      </p>
                      <b className="font-display mt-1 block text-base font-extrabold sm:text-xl">
                        {weeks.length}
                      </b>
                    </div>
                    <div className="border-r border-[#e8e5de] px-4 py-3 sm:px-5 dark:border-[#34362f]">
                      <p className="text-xs font-bold uppercase tracking-[.11em] text-[#85847b]">
                        Sessions attended
                      </p>
                      <b className="font-display mt-1 block text-base font-extrabold sm:text-xl">
                        {attendedCount}{" "}
                        <span className="font-sans text-xs font-medium text-[#85847b]">
                          of {allSessions.length}
                        </span>
                      </b>
                    </div>
                    <div className="px-4 py-3 sm:px-5">
                      <p className="text-xs font-bold uppercase tracking-[.11em] text-[#85847b]">
                        Recordings ready
                      </p>
                      <b className="font-display mt-1 block text-base font-extrabold sm:text-xl">
                        {recordings.length}
                      </b>
                    </div>
                  </div>
                </div>

                {/* Weekly Modules Grid Section */}
                <div>
                  <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                      <h2 className="font-display text-base font-extrabold sm:text-lg">
                        Your weekly modules
                      </h2>
                      <p className="mt-0.5 text-xs text-[#85847b]">
                        Open any week for its exact schedule, recording, tasks,
                        and resources.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => navigate("?view=schedule")}
                        className="rounded-lg border border-[#e2dfd7] bg-[#fffefa] px-3 py-1.5 text-xs font-semibold text-[#696a62] hover:bg-[#f0eee8] dark:border-[#34362f] dark:bg-[#1a1d18] dark:text-[#aaa99f] transition"
                      >
                        Full schedule
                      </button>
                      <button
                        onClick={() => navigate("?view=recordings")}
                        className="rounded-lg border border-[#e2dfd7] bg-[#fffefa] px-3 py-1.5 text-xs font-semibold text-[#696a62] hover:bg-[#f0eee8] dark:border-[#34362f] dark:bg-[#1a1d18] dark:text-[#aaa99f] transition"
                      >
                        Recordings
                      </button>
                    </div>
                  </div>

                  <QueryState
                    pending={curriculum.isLoading}
                    error={curriculum.error}
                    retry={() => {
                      void curriculum.refetch();
                    }}
                  >
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {weeks.map((w) => {
                        const wSessions = allSessions.filter(
                          (s) => s.curriculumWeekId === w.id,
                        );
                        const wRecordings = wSessions.flatMap(
                          (s) => s.recordings,
                        );
                        const isAllCompleted =
                          wSessions.length > 0 &&
                          wSessions.every((s) => s.status === "completed");
                        const statusText = isAllCompleted
                          ? "Completed"
                          : wSessions.some(
                                (s) =>
                                  s.status === "live" ||
                                  s.status === "scheduled",
                              )
                            ? "In progress"
                            : "Upcoming";

                        return (
                          <button
                            key={w.id}
                            onClick={() => navigate(`?week=${w.position}`)}
                            className="week-card surface rounded-xl border border-[#e8e5de] bg-[#fffefa] p-4 text-left hover:border-[#c9b77e] dark:border-[#34362f] dark:bg-[#1a1d18] transition"
                          >
                            <div className="flex items-center justify-between">
                              <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#f1ead7] text-xs font-bold text-[#80672d] dark:bg-[#302b1d] dark:text-[#e4c676]">
                                W{pad(w.position)}
                              </span>
                              <span
                                className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                                  statusText === "Completed"
                                    ? "bg-[#edf2eb] text-[#4e694f] dark:bg-[#1a2e1d] dark:text-[#7ba181]"
                                    : statusText === "In progress"
                                      ? "bg-[#f1ead7] text-[#80672d] dark:bg-[#302b1d] dark:text-[#e4c676]"
                                      : "bg-[#f0eee8] text-[#77776f] dark:bg-[#252820] dark:text-[#aaa99f]"
                                }`}
                              >
                                {statusText}
                              </span>
                            </div>
                            <h3 className="font-display mt-3 line-clamp-2 text-sm font-bold leading-snug">
                              {w.title}
                            </h3>
                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#77776f] dark:text-[#aaa99f]">
                              {w.summary}
                            </p>
                            <div className="mt-3 flex items-center justify-between border-t border-[#efede7] pt-2.5 text-xs text-[#85847b] dark:border-[#34362f]">
                              <span>Week {pad(w.position)}</span>
                              <span className="flex items-center gap-1 font-semibold text-[#80672d] dark:text-[#d4bd7b]">
                                {wRecordings.length}{" "}
                                {wRecordings.length === 1
                                  ? "recording"
                                  : "recordings"}
                                <ArrowRight className="h-3 w-3" />
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {!weeks.length && (
                      <div className="rounded-xl border border-dashed border-[#e8e5de] p-8 text-center text-xs text-[#85847b] dark:border-[#34362f]">
                        Curriculum modules are being prepared by your
                        instructor.
                      </div>
                    )}
                  </QueryState>
                </div>

                {/* Bottom Row: Latest Recording & Attendance */}
                <div className="grid gap-4 lg:grid-cols-[1.3fr_.7fr]">
                  {/* Latest recording card */}
                  <div className="surface rounded-xl border border-[#e8e5de] bg-[#fffefa] p-4 sm:p-5 dark:border-[#34362f] dark:bg-[#1a1d18]">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[.12em] text-[#85847b]">
                          Latest recording
                        </p>
                        <h3 className="font-display mt-1 text-sm font-bold sm:text-base">
                          {recordings.length > 0
                            ? recordings[recordings.length - 1].title
                            : "Session recording library"}
                        </h3>
                      </div>
                      {recordings.length > 0 && (
                        <button
                          onClick={() =>
                            setSelectedRecording(
                              recordings[recordings.length - 1],
                            )
                          }
                          className="grid h-9 w-9 place-items-center rounded-full bg-[#20231f] text-white hover:scale-105 dark:bg-[#c39a3b] dark:text-[#20231f] transition"
                          aria-label="Play latest recording"
                        >
                          <Play className="ml-0.5 h-4 w-4 fill-current" />
                        </button>
                      )}
                    </div>

                    {recordings.length > 0 ? (
                      <button
                        onClick={() =>
                          setSelectedRecording(
                            recordings[recordings.length - 1],
                          )
                        }
                        className="recording-bg group relative mt-3 flex h-[120px] w-full items-center justify-center overflow-hidden rounded-lg border border-[#343a43] bg-[#171d26] text-left transition"
                      >
                        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_0%,rgba(195,154,59,.22),transparent_45%),linear-gradient(135deg,#283039,#11161d_68%)]"></div>
                        <div className="relative rounded-lg border border-white/10 bg-[#1b222b]/85 px-5 py-3 text-center">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-[#d4b35b]">
                            Lecture recording
                          </span>
                          <p className="mt-1 text-xs font-bold text-white group-hover:text-action-highlight sm:text-sm">
                            {recordings[recordings.length - 1].title}
                          </p>
                        </div>
                        <span className="absolute grid h-10 w-10 place-items-center rounded-full border border-white/30 bg-[#c39a3b] text-[#20231f] shadow-lg group-hover:scale-110 transition">
                          <Play className="ml-0.5 h-4 w-4 fill-current" />
                        </span>
                      </button>
                    ) : (
                      <div className="mt-3 flex h-[100px] items-center justify-center rounded-lg bg-[#f8f7f4] text-xs text-[#85847b] dark:bg-[#20231f]">
                        Recordings will appear once published.
                      </div>
                    )}
                    <p className="mt-2 text-xs leading-relaxed text-[#85847b]">
                      Watch the class again, review session notes, or continue
                      from your last position.
                    </p>
                  </div>

                  {/* Attendance card */}
                  <div className="surface rounded-xl border border-[#e8e5de] bg-[#fffefa] p-4 sm:p-5 dark:border-[#34362f] dark:bg-[#1a1d18]">
                    <div className="flex items-center gap-2">
                      <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#e8ece7] text-[#58735d] dark:bg-[#202920] dark:text-[#7ba181]">
                        <UserCheck className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[.12em] text-[#85847b]">
                          Your attendance
                        </p>
                        <h3 className="font-display text-sm font-bold">
                          {allSessions.length > 0 &&
                          attendedCount / allSessions.length >= 0.75
                            ? "Good momentum"
                            : "Session check-in"}
                        </h3>
                      </div>
                    </div>
                    <div className="mt-4 flex items-end justify-between">
                      <div>
                        <b className="font-display text-2xl font-extrabold sm:text-3xl">
                          {allSessions.length
                            ? `${Math.round((attendedCount / allSessions.length) * 100)}%`
                            : "—"}
                        </b>
                        <p className="text-xs text-[#85847b]">
                          {attendedCount} of {allSessions.length} sessions
                          attended
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#eeece6] dark:bg-[#30322c]">
                      <div
                        className="h-full rounded-full bg-[#91a78e] transition-all duration-300"
                        style={{
                          width: `${allSessions.length ? Math.round((attendedCount / allSessions.length) * 100) : 0}%`,
                        }}
                      ></div>
                    </div>
                    <p className="mt-2.5 text-xs text-[#85847b]">
                      Attendance follows your check-in when you join a live
                      session.
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* 2. WEEKLY SCHEDULE VIEW (preview 07 weekView) */}
            {view === "week" && (
              <section id="weekView" className="space-y-4">
                {/* Header (No tabs!) */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                  <div>
                    <button
                      onClick={() => navigate("")}
                      className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#80672d] hover:underline transition"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" /> All learning weeks
                    </button>
                    <button
                      onClick={() => navigate("?view=schedule")}
                      className="sr-only"
                      aria-label="Class Sessions & Recordings"
                    >
                      Class Sessions & Recordings
                    </button>
                    <p className="text-xs font-bold uppercase tracking-[.13em] text-[#98782e]">
                      MODULE {pad(activeWeek?.position ?? 1)} ·{" "}
                      {enrollment.cohort.name.toUpperCase()}
                    </p>
                    <h1 className="font-display mt-1.5 text-2xl font-extrabold tracking-[-.045em] text-text-primary sm:text-3xl">
                      {activeWeek?.title ?? "Loading module…"}
                    </h1>
                    <p className="mt-1.5 max-w-2xl text-xs sm:text-sm leading-relaxed text-[#696a62] dark:text-[#aaa99f]">
                      {activeWeek?.summary}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 self-start rounded-full px-3 py-1.5 text-xs font-bold ${weekState.pill}`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${weekState.color}`}
                    ></span>
                    {weekState.label}
                  </span>
                </div>

                {/* 2-Column Layout */}
                <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(320px,.75fr)]">
                  {/* Left Column: Week Schedule + Assignment */}
                  <div className="space-y-4">
                    {/* Week Schedule Card */}
                    <section className="surface overflow-hidden rounded-xl border border-[#e8e5de] bg-[#fffefa] dark:border-[#34362f] dark:bg-[#1a1d18]">
                      <div className="flex items-center justify-between border-b border-[#e8e5de] px-4 py-3 sm:px-5 dark:border-[#34362f]">
                        <div>
                          <h2 className="font-display text-sm font-bold sm:text-base">
                            Week schedule
                          </h2>
                          <p className="mt-0.5 text-xs text-[#85847b]">
                            Times shown in your local timezone
                          </p>
                        </div>
                        <span className="rounded-full bg-[#f0eee8] px-2.5 py-1 text-xs font-semibold text-[#696a62] dark:bg-[#252820] dark:text-[#aaa99f]">
                          {weekSessions.length}{" "}
                          {weekSessions.length === 1 ? "session" : "sessions"}
                        </span>
                      </div>

                      <div>
                        {weekSessions.map((s) => {
                          const isAttended = attendedSessionIds.has(s.id);
                          const hasRecordings =
                            s.recordings && s.recordings.length > 0;

                          return (
                            <article
                              key={s.id}
                              className="session-row flex gap-3.5 border-b border-[#efede7] p-4 last:border-0 dark:border-[#34362f]"
                            >
                              <span
                                className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${
                                  s.status === "completed"
                                    ? "bg-[#e8ece7] text-[#58735d] dark:bg-[#202920] dark:text-[#7ba181]"
                                    : "bg-[#f1ead7] text-[#80672d] dark:bg-[#302b1d] dark:text-[#d4bd7b]"
                                }`}
                              >
                                {s.status === "completed" ? (
                                  <CircleCheck className="h-4 w-4" />
                                ) : (
                                  <Video className="h-4 w-4" />
                                )}
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <h3 className="text-xs sm:text-sm font-bold text-text-primary">
                                    {s.title}
                                  </h3>
                                  <span
                                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                      s.status === "completed"
                                        ? "bg-[#edf2eb] text-[#4e694f] dark:bg-[#1a2e1d] dark:text-[#7ba181]"
                                        : s.status === "live"
                                          ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200"
                                          : "bg-[#f1ead7] text-[#80672d] dark:bg-[#302b1d] dark:text-[#d4bd7b]"
                                    }`}
                                  >
                                    {s.status === "completed"
                                      ? "CONCLUDED"
                                      : s.status === "live"
                                        ? "LIVE NOW"
                                        : "UPCOMING"}
                                  </span>
                                  {isAttended && (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#58735d] dark:text-[#7ba181]">
                                      <UserCheck className="h-3 w-3" />
                                      Attended
                                    </span>
                                  )}
                                </div>
                                <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#85847b]">
                                  <span>
                                    {formatDate(s.startsAt, "EEEE, d MMMM")}
                                  </span>
                                  <span>·</span>
                                  <span>
                                    {formatDate(s.startsAt, "HH:mm")}–
                                    {formatDate(s.endsAt, "HH:mm")} Local
                                  </span>
                                </p>
                                {s.status === "scheduled" && (
                                  <p className="mt-1.5 flex items-center gap-1 text-[11px] text-[#85847b]">
                                    <Lock className="h-3 w-3 text-[#80672d]" />
                                    Join link unlocks 15 minutes before class
                                  </p>
                                )}
                              </div>
                              <div className="flex shrink-0 flex-col items-end gap-1.5">
                                {hasRecordings ? (
                                  <button
                                    onClick={() =>
                                      setSelectedRecording(s.recordings[0])
                                    }
                                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#e2dfd7] px-3 text-xs font-bold hover:border-[#c9b77e] dark:border-[#34362f] transition"
                                  >
                                    <Play className="h-3.5 w-3.5" /> Watch
                                    recording
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => {
                                      if (canJoin(s)) {
                                        join.mutate(s.id);
                                      } else {
                                        setSelectedSessionId(s.id);
                                      }
                                    }}
                                    disabled={
                                      join.isPending && join.variables === s.id
                                    }
                                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#20231f] px-3 text-xs font-bold text-white hover:bg-[#393c35] dark:bg-[#c39a3b] dark:text-[#20231f] transition"
                                  >
                                    <Video className="h-3.5 w-3.5" />
                                    {canJoin(s)
                                      ? join.isPending &&
                                        join.variables === s.id
                                        ? "Joining…"
                                        : "Join Live Classroom"
                                      : "Session details"}
                                  </button>
                                )}
                                {s.status === "scheduled" && (
                                  <button
                                    onClick={() => downloadCalendarReminder(s)}
                                    className="text-[11px] font-semibold text-[#80672d] hover:underline"
                                  >
                                    Add reminder
                                  </button>
                                )}
                              </div>
                            </article>
                          );
                        })}

                        {!weekSessions.length && (
                          <div className="p-8 text-center text-xs text-[#85847b]">
                            <CalendarDays className="mx-auto mb-2 h-7 w-7 text-[#aaa99f]" />
                            <p className="text-sm font-semibold text-text-primary">
                              No sessions scheduled here yet.
                            </p>
                            <p className="mt-1">
                              Class sessions for this module will appear once
                              published by your instructor.
                            </p>
                          </div>
                        )}
                      </div>
                    </section>

                    {/* This Week's Assignment Card */}
                    <section className="surface rounded-xl border border-[#e8e5de] bg-[#fffefa] p-4 sm:p-5 dark:border-[#34362f] dark:bg-[#1a1d18]">
                      <div className="flex items-center justify-between">
                        <div>
                          <h2 className="font-display text-sm font-bold sm:text-base">
                            This week’s assignment
                          </h2>
                          {currentAssignment && (
                            <p className="mt-1 text-xs sm:text-sm font-semibold text-text-primary">
                              {currentAssignment.title}
                            </p>
                          )}
                        </div>
                        {currentAssignment && (
                          <span className="rounded-md bg-[#f1ead7] px-2.5 py-1 text-[10px] font-bold uppercase text-[#80672d] dark:bg-[#302b1d] dark:text-[#e4c676]">
                            {currentAssignment.dueAt
                              ? `DUE ${formatDate(currentAssignment.dueAt, "EEE").toUpperCase()}`
                              : "DUE SUNDAY"}
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#77776f] dark:text-[#aaa99f]">
                        {currentAssignment?.instructions ||
                          "Apply this module’s ideas in a practical deliverable. The full brief includes tasks, grading criteria, and submission guidance."}
                      </p>
                      <Link
                        href="/learn/assignments"
                        className="mt-3.5 inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#c39a3b] px-3.5 text-xs font-bold text-[#20231f] hover:bg-[#d0a94e] transition"
                      >
                        Open assignment brief{" "}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </section>
                  </div>

                  {/* Right Column: Recording, Materials, Discussions */}
                  <aside className="space-y-4">
                    {/* Session recording card */}
                    <section className="surface overflow-hidden rounded-xl border border-[#e8e5de] bg-[#fffefa] dark:border-[#34362f] dark:bg-[#1a1d18]">
                      <div className="flex items-center justify-between border-b border-[#e8e5de] px-4 py-3 dark:border-[#34362f]">
                        <div>
                          <h2 className="font-display text-sm font-bold sm:text-base">
                            Session recording
                          </h2>
                          <p className="mt-0.5 text-xs text-[#85847b]">
                            {primaryRecording
                              ? primaryRecording.title
                              : "From completed lectures"}
                          </p>
                        </div>
                        <Video className="h-4 w-4 text-[#80672d]" />
                      </div>

                      {primaryRecording ? (
                        <div>
                          <button
                            onClick={() =>
                              setSelectedRecording(primaryRecording)
                            }
                            className="recording-bg group relative flex aspect-video w-full items-center justify-center overflow-hidden bg-[#171d26] text-left transition"
                          >
                            <span className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_0%,rgba(195,154,59,.22),transparent_45%),linear-gradient(135deg,#283039,#11161d_68%)]"></span>
                            <span className="relative rounded-lg border border-white/10 bg-[#1b222b]/85 px-4 py-3 text-center">
                              <span className="block text-[10px] font-bold uppercase tracking-widest text-[#d4b35b]">
                                SESSION RECORDING
                              </span>
                              <b className="mt-1 block text-xs sm:text-sm font-bold text-white group-hover:text-action-highlight transition">
                                {primaryRecording.title}
                              </b>
                              <small className="mt-1 block text-[10px] text-white/60">
                                Class lecture · Ready
                              </small>
                            </span>
                            <span className="absolute grid h-10 w-10 place-items-center rounded-full border border-white/30 bg-[#c39a3b] text-[#20231f] shadow-lg group-hover:scale-110 transition">
                              <Play className="ml-0.5 h-4 w-4 fill-current" />
                            </span>
                            <span className="absolute bottom-2.5 left-3 right-3 flex items-center gap-2">
                              <span className="h-1 flex-1 rounded-full bg-white/25">
                                <span className="block h-full w-[34%] rounded-full bg-[#c39a3b]"></span>
                              </span>
                              <span className="font-mono text-[10px] text-white/80">
                                Available
                              </span>
                            </span>
                          </button>
                          <div className="flex items-center justify-between border-t border-[#e8e5de] px-3.5 py-2.5 dark:border-[#34362f]">
                            <span className="text-xs text-[#85847b]">
                              Recording ready to watch
                            </span>
                            <button
                              onClick={() =>
                                setSelectedRecording(primaryRecording)
                              }
                              className="text-xs font-bold text-[#80672d] hover:underline"
                            >
                              Watch recording
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex aspect-video flex-col items-center justify-center bg-[#f7f5ef] p-5 text-center dark:bg-[#20231f]">
                          <VideoOff className="h-6 w-6 text-[#aaa99f]" />
                          <b className="mt-2 text-xs font-bold text-text-primary">
                            No recording yet
                          </b>
                          <p className="mt-1 max-w-[200px] text-xs leading-relaxed text-[#85847b]">
                            When your instructor publishes a recording, it will
                            appear here.
                          </p>
                        </div>
                      )}
                    </section>

                    {/* Materials for this week card */}
                    <section className="surface rounded-xl border border-[#e8e5de] bg-[#fffefa] p-4 sm:p-5 dark:border-[#34362f] dark:bg-[#1a1d18]">
                      <div className="flex items-center justify-between">
                        <h2 className="font-display text-sm font-bold sm:text-base">
                          Materials for this week
                        </h2>
                        <span className="text-xs text-[#85847b]">
                          {activeWeek?.materials?.length ?? 0} items
                        </span>
                      </div>
                      <div className="mt-2.5 space-y-1.5">
                        {activeWeek?.materials?.map((m) => (
                          <a
                            key={m.id}
                            href={m.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="resource flex items-center gap-2.5 rounded-lg border border-[#efede7] px-3 py-2 hover:bg-[#f8f7f4] transition dark:border-[#34362f] dark:hover:bg-[#252820]"
                          >
                            <span className="grid h-7 w-7 place-items-center rounded-md bg-[#f0eee8] text-[#80672d] dark:bg-[#252820]">
                              {m.kind === "video" ? (
                                <Play className="h-3.5 w-3.5" />
                              ) : m.kind === "link" ? (
                                <GitBranch className="h-3.5 w-3.5" />
                              ) : (
                                <FileText className="h-3.5 w-3.5" />
                              )}
                            </span>
                            <span className="min-w-0 flex-1">
                              <b className="block truncate text-xs font-bold text-text-primary">
                                {m.title}
                              </b>
                              <small className="block text-[11px] text-[#85847b]">
                                {m.description || m.kind}
                              </small>
                            </span>
                            <ArrowUpRight className="h-3.5 w-3.5 text-[#85847b]" />
                          </a>
                        ))}
                        {!activeWeek?.materials?.length && (
                          <p className="py-2 text-xs text-[#85847b]">
                            No materials published for this week.
                          </p>
                        )}
                      </div>
                    </section>

                    {/* Take it to your cohort card */}
                    <section className="rounded-xl border border-[#e8e1d0] bg-[#f3f0e7] p-4 dark:border-[#34362f] dark:bg-[#20231f]">
                      <div className="flex items-start gap-2.5">
                        <MessagesSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#80672d]" />
                        <div>
                          <h2 className="text-xs font-bold text-text-primary">
                            Take it to your cohort
                          </h2>
                          <p className="mt-1 text-xs leading-relaxed text-[#77776f] dark:text-[#aaa99f]">
                            Share a question or discuss a trade-off you ran into
                            this week.
                          </p>
                          <Link
                            href="/learn/discussions"
                            className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#80672d] hover:underline"
                          >
                            Open Threads <ArrowRight className="h-3 w-3" />
                          </Link>
                        </div>
                      </div>
                    </section>
                  </aside>
                </div>
              </section>
            )}

            {/* 3. CLASS SCHEDULE VIEW (preview 07 scheduleView) */}
            {view === "schedule" && (
              <section id="scheduleView" className="space-y-4">
                <div className="mb-4">
                  <button
                    onClick={() => navigate("")}
                    className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#80672d] hover:underline transition"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> All modules
                  </button>
                  <p className="text-xs font-bold uppercase tracking-[.13em] text-[#98782e]">
                    {enrollment.course.name} · {enrollment.cohort.name}
                  </p>
                  <h1 className="font-display mt-1 text-2xl font-extrabold tracking-[-.04em] text-text-primary sm:text-3xl">
                    Class schedule
                  </h1>
                  <p className="mt-1 text-xs sm:text-sm text-[#77776f] dark:text-[#aaa99f]">
                    Every live class and published recording, in date order.
                  </p>
                </div>

                {/* Filter buttons */}
                <div className="flex gap-2">
                  <button
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      scheduleFilter === "all"
                        ? "bg-[#20231f] text-white dark:bg-[#c39a3b] dark:text-[#20231f]"
                        : "border border-[#e2dfd7] bg-[#fffefa] text-[#696a62] hover:bg-[#f0eee8] dark:border-[#34362f] dark:bg-[#1a1d18] dark:text-[#aaa99f]"
                    }`}
                    onClick={() => setScheduleFilter("all")}
                  >
                    All sessions
                  </button>
                  <button
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      scheduleFilter === "upcoming"
                        ? "bg-[#20231f] text-white dark:bg-[#c39a3b] dark:text-[#20231f]"
                        : "border border-[#e2dfd7] bg-[#fffefa] text-[#696a62] hover:bg-[#f0eee8] dark:border-[#34362f] dark:bg-[#1a1d18] dark:text-[#aaa99f]"
                    }`}
                    onClick={() => setScheduleFilter("upcoming")}
                  >
                    Upcoming
                  </button>
                  <button
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      scheduleFilter === "recorded"
                        ? "bg-[#20231f] text-white dark:bg-[#c39a3b] dark:text-[#20231f]"
                        : "border border-[#e2dfd7] bg-[#fffefa] text-[#696a62] hover:bg-[#f0eee8] dark:border-[#34362f] dark:bg-[#1a1d18] dark:text-[#aaa99f]"
                    }`}
                    onClick={() => setScheduleFilter("recorded")}
                  >
                    Recordings
                  </button>
                </div>

                <div className="space-y-2.5">
                  {allSessions
                    .filter((s) => {
                      if (scheduleFilter === "upcoming")
                        return s.status === "scheduled" || s.status === "live";
                      if (scheduleFilter === "recorded")
                        return s.recordings && s.recordings.length > 0;
                      return true;
                    })
                    .map((s) => {
                      const sessionWeek = weeks.find(
                        (w) => w.id === s.curriculumWeekId,
                      );
                      const hasRec = s.recordings && s.recordings.length > 0;

                      return (
                        <article
                          key={s.id}
                          className="surface session-row flex flex-col gap-3 rounded-xl border border-[#e8e5de] bg-[#fffefa] p-4 sm:flex-row sm:items-center dark:border-[#34362f] dark:bg-[#1a1d18]"
                        >
                          <span
                            className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${
                              hasRec
                                ? "bg-[#f1ead7] text-[#80672d] dark:bg-[#302b1d] dark:text-[#e4c676]"
                                : s.status === "completed"
                                  ? "bg-[#e8ece7] text-[#58735d] dark:bg-[#202920] dark:text-[#7ba181]"
                                  : "bg-[#f1ead7] text-[#80672d] dark:bg-[#302b1d] dark:text-[#d4bd7b]"
                            }`}
                          >
                            {hasRec ? (
                              <Play className="h-4 w-4 fill-current" />
                            ) : s.status === "completed" ? (
                              <CircleCheck className="h-4 w-4" />
                            ) : (
                              <CalendarDays className="h-4 w-4" />
                            )}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <h3 className="text-xs sm:text-sm font-bold text-text-primary">
                                {s.title}
                              </h3>
                              {sessionWeek && (
                                <span className="text-[11px] text-[#85847b]">
                                  · Week {pad(sessionWeek.position)}
                                </span>
                              )}
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  s.status === "completed"
                                    ? "bg-[#edf2eb] text-[#4e694f] dark:bg-[#1a2e1d] dark:text-[#7ba181]"
                                    : s.status === "live"
                                      ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200"
                                      : "bg-[#f1ead7] text-[#80672d] dark:bg-[#302b1d] dark:text-[#d4bd7b]"
                                }`}
                              >
                                {s.status === "completed"
                                  ? "COMPLETED"
                                  : s.status === "live"
                                    ? "LIVE NOW"
                                    : "UPCOMING"}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-[#85847b]">
                              {formatDate(s.startsAt, "EEEE, d MMMM")} ·{" "}
                              {formatDate(s.startsAt, "HH:mm")}–
                              {formatDate(s.endsAt, "HH:mm")} Local
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              if (hasRec) {
                                setSelectedRecording(s.recordings[0]);
                              } else if (canJoin(s)) {
                                join.mutate(s.id);
                              } else {
                                setSelectedSessionId(s.id);
                              }
                            }}
                            className={`inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-bold transition ${
                              hasRec
                                ? "border border-[#e2dfd7] text-text-primary hover:border-[#c9b77e] dark:border-[#34362f]"
                                : "bg-[#20231f] text-white hover:bg-[#393c35] dark:bg-[#c39a3b] dark:text-[#20231f]"
                            }`}
                          >
                            {hasRec ? (
                              <>
                                <Play className="h-3.5 w-3.5" /> Watch recording
                              </>
                            ) : (
                              <>
                                <Video className="h-3.5 w-3.5" />
                                {canJoin(s)
                                  ? "Join Live Classroom"
                                  : "Session details"}
                              </>
                            )}
                          </button>
                        </article>
                      );
                    })}

                  {!allSessions.length && (
                    <div className="p-8 text-center text-xs text-[#85847b]">
                      No sessions scheduled yet.
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* 4. RECORDINGS VIEW (preview 07 recordingsView) */}
            {view === "recordings" && (
              <section id="recordingsView" className="space-y-4">
                <div className="mb-4">
                  <button
                    onClick={() => navigate("")}
                    className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#80672d] hover:underline transition"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> All modules
                  </button>
                  <p className="text-xs font-bold uppercase tracking-[.13em] text-[#98782e]">
                    Class library
                  </p>
                  <h1 className="font-display mt-1 text-2xl font-extrabold tracking-[-.04em] text-text-primary sm:text-3xl">
                    Recordings
                  </h1>
                  <p className="mt-1 text-xs sm:text-sm text-[#77776f] dark:text-[#aaa99f]">
                    Revisit a session, continue learning, and open the notes
                    that go with it.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {recordings.map((rec) => {
                    const parentSession = allSessions.find((s) =>
                      s.recordings.some((r) => r.id === rec.id),
                    );
                    const parentWeek = parentSession
                      ? weeks.find(
                          (w) => w.id === parentSession.curriculumWeekId,
                        )
                      : null;

                    return (
                      <article
                        key={rec.id}
                        className="surface overflow-hidden rounded-xl border border-[#e8e5de] bg-[#fffefa] dark:border-[#34362f] dark:bg-[#1a1d18]"
                      >
                        <button
                          onClick={() => setSelectedRecording(rec)}
                          className="recording-bg group relative flex aspect-video w-full items-center justify-center bg-[#171d26] text-left transition"
                        >
                          <span className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_0%,rgba(195,154,59,.22),transparent_45%),linear-gradient(135deg,#283039,#11161d_68%)]"></span>
                          <span className="relative text-center">
                            <span className="block text-[10px] font-bold uppercase tracking-widest text-[#d4b35b]">
                              {parentWeek
                                ? `WEEK ${pad(parentWeek.position)} · `
                                : ""}
                              RECORDING
                            </span>
                            <b className="mt-1 block text-xs sm:text-sm font-bold text-white group-hover:text-action-highlight transition">
                              {rec.title}
                            </b>
                          </span>
                          <span className="absolute grid h-10 w-10 place-items-center rounded-full bg-[#c39a3b] text-[#20231f] shadow-lg group-hover:scale-110 transition">
                            <Play className="ml-0.5 h-4 w-4 fill-current" />
                          </span>
                        </button>
                        <div className="p-3.5">
                          <h3 className="text-xs sm:text-sm font-bold text-text-primary">
                            {rec.title}
                          </h3>
                          <p className="mt-1 text-xs text-[#85847b]">
                            Published {formatDate(rec.publishedAt)}
                          </p>
                        </div>
                      </article>
                    );
                  })}

                  {!recordings.length && (
                    <div className="rounded-xl border border-dashed border-[#e8e5de] p-8 text-center text-xs text-[#85847b] sm:col-span-2 xl:col-span-3 dark:border-[#34362f]">
                      Recordings will appear after your instructor publishes
                      them.
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Session Details / Join Modal (preview joinModal) */}
            {selectedSession && (
              <Dialog
                open={!!selectedSession}
                onOpenChange={() => setSelectedSessionId(null)}
              >
                <DialogContent className="max-w-[420px] rounded-2xl border border-[#e8e5de] bg-[#fffefa] p-5 shadow-2xl dark:border-[#34362f] dark:bg-[#1a1d18]">
                  <div className="flex items-start justify-between">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#e8ece7] text-[#58735d] dark:bg-[#202920] dark:text-[#7ba181]">
                      <Video className="h-5 w-5" />
                    </span>
                    <button
                      onClick={() => setSelectedSessionId(null)}
                      className="rounded-lg p-1.5 text-[#77776f] hover:bg-[#f0eee8] dark:hover:bg-[#252820]"
                      aria-label="Close"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-4 text-xs font-bold uppercase tracking-[.13em] text-[#6a816b] dark:text-[#7ba181]">
                    {canJoin(selectedSession)
                      ? "LIVE CLASS · ROOM OPEN"
                      : "UPCOMING LIVE CLASS"}
                  </p>
                  <DialogTitle className="font-display mt-1 text-base font-extrabold sm:text-lg">
                    {selectedSession.title}
                  </DialogTitle>
                  <p className="mt-1.5 text-xs text-[#77776f] dark:text-[#aaa99f]">
                    {formatDate(selectedSession.startsAt, "EEEE, d MMMM")} ·{" "}
                    {formatDate(selectedSession.startsAt, "HH:mm")}–
                    {formatDate(selectedSession.endsAt, "HH:mm")} Local
                  </p>
                  <div className="mt-4 rounded-xl border border-[#e8e5de] bg-[#f8f7f4] p-3.5 text-xs text-[#696a62] dark:border-[#34362f] dark:bg-[#20231f] dark:text-[#aaa99f]">
                    <div className="flex items-start gap-2.5">
                      <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#80672d]" />
                      <p>
                        {canJoin(selectedSession)
                          ? "Your secure classroom link is ready. Joining records your attendance."
                          : "The secure classroom link becomes available when the room opens, 15 minutes before class. Attendance is recorded when you join."}
                      </p>
                    </div>
                  </div>
                  <div className="mt-5 flex gap-2.5">
                    <button
                      onClick={() => setSelectedSessionId(null)}
                      className="h-9 flex-1 rounded-lg border border-[#e2dfd7] text-xs font-semibold hover:bg-[#f0eee8] dark:border-[#34362f] dark:hover:bg-[#252820] transition"
                    >
                      Got it
                    </button>
                    {canJoin(selectedSession) && (
                      <button
                        onClick={() => {
                          join.mutate(selectedSession.id);
                          setSelectedSessionId(null);
                        }}
                        disabled={join.isPending}
                        className="h-9 flex-1 rounded-lg bg-[#20231f] text-xs font-bold text-white hover:bg-[#393c35] dark:bg-[#c39a3b] dark:text-[#20231f] transition"
                      >
                        {join.isPending ? "Joining…" : "Join classroom"}
                      </button>
                    )}
                  </div>
                </DialogContent>
              </Dialog>
            )}

            {/* Video Player Modal (preview playerModal) */}
            {selectedRecording && (
              <Dialog
                open={!!selectedRecording}
                onOpenChange={() => setSelectedRecording(null)}
              >
                <DialogContent className="max-w-[880px] overflow-hidden rounded-2xl border border-white/10 bg-[#151914] p-0 text-white shadow-2xl">
                  <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#d4b35b]">
                        CLASS RECORDING
                      </p>
                      <DialogTitle className="mt-0.5 text-sm font-semibold text-white">
                        {selectedRecording.title}
                      </DialogTitle>
                    </div>
                  </div>
                  <RecordingPlayer
                    key={selectedRecording.id}
                    url={selectedRecording.url}
                    title={selectedRecording.title}
                  />
                  <div className="flex items-center justify-between border-t border-white/10 px-5 py-3">
                    <p className="text-xs text-white/60">
                      Recording replay · Kybern Academy
                    </p>
                    <a
                      href={selectedRecording.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/15 px-3 text-xs font-semibold text-white/80 hover:bg-white/10 transition"
                    >
                      Open in new tab ↗
                    </a>
                  </div>
                </DialogContent>
              </Dialog>
            )}

            {/* Join Error Banner if any */}
            {join.isError && (
              <p
                role="alert"
                className="mt-4 text-xs font-semibold text-status-danger"
              >
                Unable to join the session. Please try again.
              </p>
            )}
          </>
        )}
      </QueryState>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-xs text-[#85847b]">Loading course…</div>
      }
    >
      <CourseWorkspace />
    </Suspense>
  );
}
