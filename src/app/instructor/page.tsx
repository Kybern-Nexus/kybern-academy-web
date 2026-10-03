"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import {
  listCohorts,
  listCohortCourses,
  listCourseClassSessions,
  listCourseAssignments,
  listCourseLabs,
  type Cohort,
  type Course,
} from "@/lib/api/academy";
import { InstructorNav } from "@/components/instructor/instructor-nav";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Layers,
  Calendar,
  ClipboardCheck,
  Bug,
  Send,
  Sparkles,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Video,
  BookOpen,
  Award,
  Users,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
} from "lucide-react";

export default function InstructorOverviewPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();

  const [selectedCohortId, setSelectedCohortId] = React.useState<string>("");
  const [selectedCourseId, setSelectedCourseId] = React.useState<string>("");

  React.useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login?redirect=/instructor");
    }
  }, [authLoading, isAuthenticated, router]);

  // Query cohorts
  const { data: cohorts, isLoading: cohortsLoading } = useQuery({
    queryKey: ["academy", "cohorts"],
    queryFn: async () => {
      const res = await listCohorts();
      return res.data || [];
    },
    enabled: isAuthenticated,
  });

  // Default to first cohort
  React.useEffect(() => {
    if (cohorts && cohorts.length > 0 && !selectedCohortId) {
      setSelectedCohortId(cohorts[0].id);
    }
  }, [cohorts, selectedCohortId]);

  // Query courses in selected cohort
  const { data: courses, isLoading: coursesLoading } = useQuery({
    queryKey: ["academy", "cohort", selectedCohortId, "courses"],
    queryFn: async () => {
      const res = await listCohortCourses(selectedCohortId);
      return res.data || [];
    },
    enabled: isAuthenticated && Boolean(selectedCohortId),
  });

  // Default to first course
  React.useEffect(() => {
    if (courses && courses.length > 0 && !selectedCourseId) {
      setSelectedCourseId(courses[0].id);
    }
  }, [courses, selectedCourseId]);

  const activeCohort = cohorts?.find((c) => c.id === selectedCohortId);
  const activeCourse = courses?.find((c) => c.id === selectedCourseId);

  // Query upcoming class sessions for selected course
  const { data: sessionsData } = useQuery({
    queryKey: ["academy", "course", selectedCourseId, "sessions"],
    queryFn: async () => {
      const res = await listCourseClassSessions(selectedCourseId);
      return res.data || [];
    },
    enabled: isAuthenticated && Boolean(selectedCourseId),
  });

  // Query assignments for selected course
  const { data: assignmentsData } = useQuery({
    queryKey: ["academy", "course", selectedCourseId, "assignments"],
    queryFn: async () => {
      const res = await listCourseAssignments(selectedCourseId);
      return res.data || [];
    },
    enabled: isAuthenticated && Boolean(selectedCourseId),
  });

  // Query labs for selected course
  const { data: labsData } = useQuery({
    queryKey: ["academy", "course", selectedCourseId, "labs"],
    queryFn: async () => {
      const res = await listCourseLabs(selectedCourseId);
      return res.data || [];
    },
    enabled: isAuthenticated && Boolean(selectedCourseId),
  });

  const upcomingSessions = (sessionsData || [])
    .filter((s) => s.status === "scheduled" || s.status === "live")
    .slice(0, 3);

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Workspace Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-action-primary/10 text-action-primary border border-action-primary/30">
              <ShieldCheck className="h-3.5 w-3.5" />
              Instructor Workspace
            </span>
            <span className="text-xs text-text-muted">
              Kybern Academy Operations
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary mt-1">
            Teaching & Curriculum Portal
          </h1>
          <p className="text-sm text-text-muted mt-1">
            Design curricula, submit for administrative quality review, conduct live sessions, and evaluate student labs.
          </p>
        </div>

        {/* Action Shortcuts */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <Link href="/instructor/curriculum">
            <Button variant="primary" size="sm" className="gap-2 shadow-xs">
              <Send className="h-3.5 w-3.5" />
              <span>Design & Submit Curriculum</span>
            </Button>
          </Link>
          <Link href="/instructor/sessions">
            <Button variant="secondary" size="sm" className="gap-2">
              <Calendar className="h-3.5 w-3.5" />
              <span>Schedule Session</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Sub-navigation bar */}
      <InstructorNav />

      {/* Cohort & Course Switcher Header */}
      <div className="rounded-card border border-border-default bg-surface-raised p-4 mb-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-text-muted uppercase tracking-wider mb-1">
                Select Cohort
              </label>
              <select
                value={selectedCohortId}
                onChange={(e) => {
                  setSelectedCohortId(e.target.value);
                  setSelectedCourseId("");
                }}
                disabled={cohortsLoading}
                aria-label="Select Cohort"
                className="h-9 px-3 py-1.5 text-xs rounded-control border border-border-default bg-surface-base text-text-primary focus:outline-none focus:ring-2 focus:ring-action-primary/20"
              >
                {cohortsLoading ? (
                  <option>Loading cohorts...</option>
                ) : cohorts && cohorts.length > 0 ? (
                  cohorts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.code})
                    </option>
                  ))
                ) : (
                  <option>No cohorts available</option>
                )}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-text-muted uppercase tracking-wider mb-1">
                Select Course
              </label>
              <select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                disabled={coursesLoading || !selectedCohortId}
                aria-label="Select Course"
                className="h-9 px-3 py-1.5 text-xs rounded-control border border-border-default bg-surface-base text-text-primary focus:outline-none focus:ring-2 focus:ring-action-primary/20 min-w-[220px]"
              >
                {coursesLoading ? (
                  <option>Loading courses...</option>
                ) : courses && courses.length > 0 ? (
                  courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.name} ({course.code})
                    </option>
                  ))
                ) : (
                  <option>No courses in this cohort</option>
                )}
              </select>
            </div>
          </div>

          {activeCourse && (
            <div className="flex items-center gap-3 bg-surface-base px-3.5 py-2 rounded-control border border-border-default">
              <BookOpen className="h-4 w-4 text-action-primary" />
              <div>
                <p className="text-xs font-semibold text-text-primary">
                  {activeCourse.name}
                </p>
                <p className="text-[11px] text-text-muted">
                  Tuition: ₦{(activeCourse.tuitionAmountMinor / 100).toLocaleString()} • Status:{" "}
                  <span className="capitalize font-medium text-text-secondary">
                    {activeCourse.status}
                  </span>
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Featured Banner: Curriculum Review Workflow */}
      <div className="relative overflow-hidden rounded-card border border-action-primary/30 bg-gradient-to-r from-action-primary/10 via-surface-raised to-surface-raised p-6 mb-8 shadow-xs">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-action-primary text-action-primary-foreground mb-3">
            <Sparkles className="h-3.5 w-3.5" />
            Curriculum Authoring & Quality Assurance
          </div>
          <h2 className="text-xl font-bold tracking-tight text-text-primary mb-2">
            Create Weekly Curricula & Submit to Admin for Review
          </h2>
          <p className="text-xs sm:text-sm text-text-muted leading-relaxed mb-4">
            Instructors build the complete syllabus week-by-week, including starter code repositories, benchmark harnesses, architectural primers, and video walkthroughs. Once composed, submit your curriculum directly to platform administrators. Administrators evaluate outcomes, request revisions, and issue formal approvals before course release.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link href="/instructor/curriculum">
              <Button variant="primary" size="sm" className="gap-2">
                <Send className="h-3.5 w-3.5" />
                <span>Open Curriculum Studio</span>
              </Button>
            </Link>
            <div className="flex items-center gap-2 text-xs text-text-muted">
              <CheckCircle2 className="h-4 w-4 text-status-success" />
              <span>Optimistic version locking enabled</span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="rounded-card border border-border-default bg-surface-raised p-4 shadow-xs">
          <div className="flex items-center justify-between text-text-muted mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Cohorts</span>
            <Users className="h-4 w-4 text-action-primary" />
          </div>
          <p className="text-2xl font-bold text-text-primary">
            {cohorts?.length ?? 0}
          </p>
          <p className="text-[11px] text-text-muted mt-1">
            Running academic cohorts
          </p>
        </div>

        <div className="rounded-card border border-border-default bg-surface-raised p-4 shadow-xs">
          <div className="flex items-center justify-between text-text-muted mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Courses Active</span>
            <BookOpen className="h-4 w-4 text-action-primary" />
          </div>
          <p className="text-2xl font-bold text-text-primary">
            {courses?.length ?? 0}
          </p>
          <p className="text-[11px] text-text-muted mt-1">
            Across selected cohort
          </p>
        </div>

        <div className="rounded-card border border-border-default bg-surface-raised p-4 shadow-xs">
          <div className="flex items-center justify-between text-text-muted mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Scheduled Sessions</span>
            <Calendar className="h-4 w-4 text-action-primary" />
          </div>
          <p className="text-2xl font-bold text-text-primary">
            {sessionsData?.length ?? 0}
          </p>
          <p className="text-[11px] text-text-muted mt-1">
            Live clinics & workshops
          </p>
        </div>

        <div className="rounded-card border border-border-default bg-surface-raised p-4 shadow-xs">
          <div className="flex items-center justify-between text-text-muted mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Break-It Labs</span>
            <Bug className="h-4 w-4 text-action-primary" />
          </div>
          <p className="text-2xl font-bold text-text-primary">
            {labsData?.length ?? 0}
          </p>
          <p className="text-[11px] text-text-muted mt-1">
            Exploits ready for review
          </p>
        </div>
      </div>

      {/* Main Grid: Workflow Pillars & Upcoming Sessions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Instructor Operational Pillars */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold tracking-tight text-text-primary">
              Instructor Core Pillars
            </h3>
            <span className="text-xs text-text-muted">
              Select an area to manage
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Pillar 1: Curriculum Design */}
            <Link
              href="/instructor/curriculum"
              className="group block rounded-card border border-border-default bg-surface-raised p-5 shadow-xs hover:border-action-primary/50 transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-control bg-action-primary/10 text-action-primary group-hover:bg-action-primary group-hover:text-action-primary-foreground transition-colors">
                  <Layers className="h-5 w-5" />
                </div>
                <ChevronRight className="h-4 w-4 text-text-muted group-hover:text-action-primary group-hover:translate-x-0.5 transition-transform" />
              </div>
              <h4 className="text-sm font-bold text-text-primary group-hover:text-action-primary transition-colors">
                Curriculum Design & Review
              </h4>
              <p className="text-xs text-text-muted mt-1.5 leading-relaxed">
                Build modules, add starter code repos, document specs, and submit versions to admin for quality verification.
              </p>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-action-primary mt-3">
                <span>Manage Curricula</span>
                <ArrowRight className="h-3 w-3" />
              </div>
            </Link>

            {/* Pillar 2: Sessions & Attendance */}
            <Link
              href="/instructor/sessions"
              className="group block rounded-card border border-border-default bg-surface-raised p-5 shadow-xs hover:border-action-primary/50 transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-control bg-status-success/10 text-status-success group-hover:bg-status-success group-hover:text-white transition-colors">
                  <Calendar className="h-5 w-5" />
                </div>
                <ChevronRight className="h-4 w-4 text-text-muted group-hover:text-action-primary group-hover:translate-x-0.5 transition-transform" />
              </div>
              <h4 className="text-sm font-bold text-text-primary group-hover:text-action-primary transition-colors">
                Sessions & Attendance
              </h4>
              <p className="text-xs text-text-muted mt-1.5 leading-relaxed">
                Schedule live clinics, manage reschedules/cancellations, track join timestamps, and publish session recordings.
              </p>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-action-primary mt-3">
                <span>View Live Schedule</span>
                <ArrowRight className="h-3 w-3" />
              </div>
            </Link>

            {/* Pillar 3: Assignments & Grading */}
            <Link
              href="/instructor/assignments"
              className="group block rounded-card border border-border-default bg-surface-raised p-5 shadow-xs hover:border-action-primary/50 transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-control bg-action-primary/10 text-action-primary group-hover:bg-action-primary group-hover:text-action-primary-foreground transition-colors">
                  <ClipboardCheck className="h-5 w-5" />
                </div>
                <ChevronRight className="h-4 w-4 text-text-muted group-hover:text-action-primary group-hover:translate-x-0.5 transition-transform" />
              </div>
              <h4 className="text-sm font-bold text-text-primary group-hover:text-action-primary transition-colors">
                Assignments & Grading Queue
              </h4>
              <p className="text-xs text-text-muted mt-1.5 leading-relaxed">
                Create weekly assignments, inspect student repository commits, grade revisions, and provide inline feedback.
              </p>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-action-primary mt-3">
                <span>Open Grading Queue</span>
                <ArrowRight className="h-3 w-3" />
              </div>
            </Link>

            {/* Pillar 4: Break-It Labs Review */}
            <Link
              href="/instructor/labs"
              className="group block rounded-card border border-border-default bg-surface-raised p-5 shadow-xs hover:border-action-primary/50 transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-control bg-status-warning/10 text-status-warning group-hover:bg-status-warning group-hover:text-white transition-colors">
                  <Bug className="h-5 w-5" />
                </div>
                <ChevronRight className="h-4 w-4 text-text-muted group-hover:text-action-primary group-hover:translate-x-0.5 transition-transform" />
              </div>
              <h4 className="text-sm font-bold text-text-primary group-hover:text-action-primary transition-colors">
                Break-It Labs Review
              </h4>
              <p className="text-xs text-text-muted mt-1.5 leading-relaxed">
                Inspect student vulnerability exploits, review proposed patches, request changes, and select the winning fix.
              </p>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-action-primary mt-3">
                <span>Evaluate Exploit Fixes</span>
                <ArrowRight className="h-3 w-3" />
              </div>
            </Link>
          </div>

          {/* Workflow Guide */}
          <div className="rounded-card border border-border-default bg-surface-raised p-5 shadow-xs">
            <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-4">
              Standard Course Lifecycle
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
              <div className="p-3 rounded-control bg-surface-base border border-border-default">
                <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-action-primary/10 text-action-primary mb-1">
                  Step 1
                </span>
                <p className="font-semibold text-text-primary">Curriculum Draft</p>
                <p className="text-[11px] text-text-muted mt-1">
                  Instructor authors weekly modules and materials.
                </p>
              </div>

              <div className="p-3 rounded-control bg-surface-base border border-border-default">
                <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-status-warning/10 text-status-warning mb-1">
                  Step 2
                </span>
                <p className="font-semibold text-text-primary">Admin Review</p>
                <p className="text-[11px] text-text-muted mt-1">
                  Submitted to platform admin for quality approval.
                </p>
              </div>

              <div className="p-3 rounded-control bg-surface-base border border-border-default">
                <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-status-success/10 text-status-success mb-1">
                  Step 3
                </span>
                <p className="font-semibold text-text-primary">Published Live</p>
                <p className="text-[11px] text-text-muted mt-1">
                  Course goes live; student enrollments open.
                </p>
              </div>

              <div className="p-3 rounded-control bg-surface-base border border-border-default">
                <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-action-primary/10 text-action-primary mb-1">
                  Step 4
                </span>
                <p className="font-semibold text-text-primary">Live Clinics & Labs</p>
                <p className="text-[11px] text-text-muted mt-1">
                  Instructor hosts sessions, grades assignments & labs.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Upcoming Sessions & Quick Links */}
        <div className="space-y-6">
          <div className="rounded-card border border-border-default bg-surface-raised p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold tracking-tight text-text-primary flex items-center gap-2">
                <Calendar className="h-4 w-4 text-action-primary" />
                <span>Upcoming Sessions</span>
              </h3>
              <Link
                href="/instructor/sessions"
                className="text-xs text-action-primary hover:underline font-medium"
              >
                View all
              </Link>
            </div>

            {upcomingSessions.length === 0 ? (
              <div className="text-center py-6 text-xs text-text-muted border border-dashed border-border-default rounded-control">
                <Clock className="h-6 w-6 mx-auto mb-2 text-text-muted opacity-50" />
                <p>No upcoming live sessions scheduled.</p>
                <Link href="/instructor/sessions" className="mt-2 inline-block">
                  <Button variant="secondary" size="sm" className="mt-2">
                    Schedule a Session
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingSessions.map((session) => (
                  <div
                    key={session.id}
                    className="p-3 rounded-control border border-border-default bg-surface-base text-xs space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-text-primary line-clamp-1">
                        {session.title}
                      </p>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-status-success/10 text-status-success shrink-0">
                        {session.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px] text-text-muted">
                      <Clock className="h-3 w-3 text-action-primary" />
                      <span>{new Date(session.startsAt).toLocaleString()}</span>
                    </div>

                    {session.meetingUrl && (
                      <div className="pt-1">
                        <a
                          href={session.meetingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-action-primary hover:underline font-medium"
                        >
                          <Video className="h-3 w-3" />
                          <span>Join Meeting</span>
                          <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Instructor Resources & Guides */}
          <div className="rounded-card border border-border-default bg-surface-raised p-5 shadow-xs">
            <h3 className="text-sm font-bold tracking-tight text-text-primary mb-3">
              Instructor Guidelines
            </h3>
            <ul className="space-y-2 text-xs text-text-muted">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-status-success shrink-0 mt-0.5" />
                <span>Submit curricula at least 14 days before cohort start.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-status-success shrink-0 mt-0.5" />
                <span>Live sessions require Google Meet or Zoom URL.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-status-success shrink-0 mt-0.5" />
                <span>Grade assignment submissions within 5 business days.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-status-success shrink-0 mt-0.5" />
                <span>Declare Break-It Lab winner once lab closes.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
