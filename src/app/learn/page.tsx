"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { listMyEnrollments, type LearnerEnrollment } from "@/lib/api/academy";
import {
  BookOpenCheck,
  ArrowUpRight,
  ArrowRight,
  CalendarDays,
  UsersRound,
  Presentation,
  FileCode2,
  GitPullRequest,
  Layers2,
  Clock3,
  LockKeyhole,
  MessageCircle,
  GraduationCap,
} from "lucide-react";

export default function LearnerDashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();

  // Fetch enrollments for the logged in learner
  const {
    data: enrollmentsData,
    isLoading: isEnrollmentsLoading,
  } = useQuery({
    queryKey: ["enrollments", "me"],
    queryFn: () => listMyEnrollments(),
    enabled: isAuthenticated,
    staleTime: 60 * 1000,
  });

  // Client-side authentication guard
  React.useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      router.replace("/login?redirect=/learn");
    }
  }, [isAuthenticated, isAuthLoading, router]);

  if (isAuthLoading || (isAuthenticated && isEnrollmentsLoading)) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 pb-12 pt-7 sm:px-7 sm:pt-9">
        <div className="animate-pulse space-y-6">
          <div className="h-20 w-1/3 rounded-xl bg-surface-subtle dark:bg-[#20231f]" />
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,.8fr)]">
            <div className="h-64 rounded-2xl bg-surface-subtle dark:bg-[#20231f]" />
            <div className="h-64 rounded-2xl bg-surface-subtle dark:bg-[#20231f]" />
          </div>
          <div className="h-80 rounded-2xl bg-surface-subtle dark:bg-[#20231f]" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const enrollments: LearnerEnrollment[] = enrollmentsData?.data?.enrollments || [];
  const activeEnrollments = enrollments.filter((e) => e.status === "active");
  const primaryEnrollment = activeEnrollments[0] || enrollments[0];

  const displayName = user?.email
    ? user.email.split("@")[0].replace(/[._-]/g, " ")
    : "Adaeze";

  // Formatted date string
  const todayFormatted = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date());

  // Empty state if learner has no enrollments
  if (enrollments.length === 0) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 pb-12 pt-7 sm:px-7 sm:pt-9">
        <div className="rounded-2xl border border-dashed border-[#dedbd3] bg-[#fffefa] p-12 text-center dark:border-[#383a32] dark:bg-[#1a1d18]">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#f1ead7] text-[#80672d] dark:bg-[#302b1d] dark:text-[#e4c676] mb-4">
            <GraduationCap className="h-7 w-7" />
          </div>
          <h2 className="font-display text-xl font-bold text-[#20231f] dark:text-[#f1efe8]">
            No course enrollments yet
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#77776f] dark:text-[#b5b4aa] max-w-md mx-auto">
            You do not have any confirmed course enrollments under this account yet. Explore our open cohorts and submit an application to begin your journey.
          </p>
          <div className="mt-6">
            <Link
              href="/#programmes"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#c39a3b] px-4 text-xs font-bold text-[#20231f] hover:bg-[#d0a94e] shadow-xs transition-colors"
            >
              <span>Explore Open Cohorts</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const course = primaryEnrollment.course;
  const cohort = primaryEnrollment.cohort;

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-12 pt-7 sm:px-7 sm:pt-9">
      {/* Welcome & Top Action Bar */}
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 flex items-center gap-2 text-[10px] font-medium text-[#77776f] dark:text-[#aaa99f]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
            {todayFormatted} <span className="text-[#c7c2b6] dark:text-[#52554a]">·</span> Active workspace
          </p>
          <h1 className="font-display text-[27px] font-bold tracking-[-.05em] text-[#20231f] dark:text-[#f1efe8] sm:text-[32px]">
            Good morning, {displayName}
            <span className="text-[#b48b32]">.</span>
          </h1>
          <p className="mt-1.5 max-w-2xl text-[12px] leading-5 text-[#696a62] dark:text-[#b5b4aa] sm:text-[13px]">
            Your learning space is ready. Pick up your course, check what’s coming up, or jump into the cohort conversation.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href={`/learn/courses/${primaryEnrollment.courseId}`}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#c39a3b] px-4 text-[10px] font-bold text-[#20231f] shadow-[0_2px_0_#98762c] hover:-translate-y-0.5 hover:bg-[#d0a94e] active:translate-y-0 transition-all"
          >
            <BookOpenCheck className="h-3.5 w-3.5" />
            <span>Continue learning</span>
          </Link>
          <Link
            href={`/learn/courses/${primaryEnrollment.courseId}`}
            className="hidden h-10 items-center gap-1.5 rounded-lg border border-[#dedbd3] bg-[#fffefa] px-3.5 text-[10px] font-semibold text-[#505148] hover:bg-white dark:border-[#34362f] dark:bg-[#1a1d18] dark:text-[#d5d3c8] dark:hover:bg-[#20231f] md:inline-flex transition-colors"
          >
            <span>View syllabus</span>
            <ArrowUpRight className="h-3 w-3" />
          </Link>
          <Link
            href="/learn/assignments"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#dedbd3] bg-[#fffefa] px-3.5 text-[10px] font-semibold text-[#505148] hover:border-[#c9b77e] hover:bg-white dark:border-[#34362f] dark:bg-[#1a1d18] dark:text-[#d5d3c8] dark:hover:bg-[#20231f] transition-colors"
          >
            <span>Assignments</span>
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </section>

      {/* Row 1: Hero Current Course Card + Next in Cohort Card */}
      <section className="mt-7 grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,.8fr)]">
        {/* Hero Course Card */}
        <article className="relative isolate overflow-hidden rounded-2xl bg-[#222620] p-6 text-white shadow-[0_18px_48px_-32px_rgba(32,35,31,.6)] sm:p-8">
          <div className="absolute -right-14 -top-28 -z-10 h-64 w-64 rounded-full border border-white/[.08]" />
          <div className="absolute -right-2 -top-16 -z-10 h-48 w-48 rounded-full border border-white/[.08]" />
          <div className="absolute -bottom-24 right-14 -z-10 h-48 w-48 rounded-full bg-[#c39a3b]/15 blur-3xl pointer-events-none" />

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-white/10 bg-white/[.07] px-2 py-1 text-[8px] font-bold uppercase tracking-[.13em] text-[#e4c676]">
              Active Enrollment
            </span>
            <span className="text-[9px] text-white/55">
              {cohort.name}
            </span>
            <span className="rounded bg-white/15 px-1.5 py-0.5 text-[8px] font-mono text-white/90">
              {course.code}
            </span>
          </div>

          <p className="mt-6 text-[10px] font-medium text-white/45">
            Your current course
          </p>
          <h2 className="font-display mt-1.5 text-[22px] font-bold tracking-[-.04em] sm:text-[27px] text-white">
            {course.name}
          </h2>
          <p className="mt-2 max-w-xl text-[10px] leading-5 text-white/60">
            {course.description ||
              "Build, verify, and operate real software under production constraints. Your coursework, sessions, and cohort tools live here."}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[9px] text-white/55">
              <span className="flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-[#d1b461]" />
                <span>12-week course path</span>
              </span>
              <span className="flex items-center gap-1.5">
                <UsersRound className="h-3.5 w-3.5 text-[#d1b461]" />
                <span>Lead-instructor cohort</span>
              </span>
            </div>
            <Link
              href={`/learn/courses/${primaryEnrollment.courseId}`}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#c39a3b] px-3.5 text-[10px] font-bold text-[#20231f] hover:bg-[#d0a94e] transition-colors"
            >
              <span>Open course workspace</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </article>

        {/* Next in Your Cohort Card */}
        <article className="surface rounded-2xl border border-[#e8e5de] bg-[#fffefa] p-5 shadow-[0_1px_2px_rgba(32,35,31,.04)] dark:border-[#34362f] dark:bg-[#1a1d18]">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[.13em] text-[#85847b] dark:text-[#aaa99f]">
                Next in your cohort
              </p>
              <h2 className="font-display mt-2 text-[16px] font-bold tracking-tight text-[#20231f] dark:text-[#f1efe8]">
                Architecture lecture
              </h2>
            </div>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f1ead7] text-[#8d712c] dark:bg-[#302b1d] dark:text-[#e4c676]">
              <Presentation className="h-4 w-4" />
            </span>
          </div>

          <p className="mt-2 text-[10px] leading-4 text-[#77776f] dark:text-[#aaa99f]">
            System walkthrough · Distributed state & concurrency
          </p>

          <div className="mt-4 flex items-center gap-3 rounded-xl bg-[#f0eee8] p-3 dark:bg-[#252822]">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#fffefa] text-center dark:bg-[#1a1d18]">
              <span className="block text-[7px] font-bold uppercase tracking-wider text-[#8b887f] dark:text-[#aaa99f]">
                Wed
              </span>
              <b className="font-display text-[15px] leading-4 text-[#20231f] dark:text-[#f1efe8]">
                07
              </b>
            </div>
            <div>
              <p className="text-[10px] font-semibold text-[#20231f] dark:text-[#f1efe8]">
                Wednesday, October 7 · 18:00–20:00 UTC
              </p>
              <p className="mt-0.5 text-[8px] text-[#85847b] dark:text-[#aaa99f]">
                Cohort 09 live session
              </p>
            </div>
          </div>

          <Link
            href={`/learn/courses/${primaryEnrollment.courseId}`}
            className="mt-4 inline-flex items-center gap-1 text-[9px] font-bold text-[#80672d] dark:text-[#d0a94e] hover:underline"
          >
            <span>View course schedule</span>
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </article>
      </section>

      {/* Row 2: Checkpoints & Curriculum Workspace vs Labs & Discussions */}
      <section className="mt-8 grid gap-7 xl:grid-cols-[minmax(0,1.55fr)_minmax(290px,.8fr)]">
        {/* Left Column */}
        <div className="space-y-7">
          {/* Your Work / Assignments */}
          <section id="assignments">
            <div className="mb-3 flex items-end justify-between">
              <div>
                <h2 className="font-display text-[16px] font-bold tracking-[-.03em] text-[#20231f] dark:text-[#f1efe8]">
                  Your work
                </h2>
                <p className="mt-0.5 text-[10px] text-[#77776f] dark:text-[#aaa99f]">
                  Keep an eye on these upcoming checkpoints
                </p>
              </div>
              <Link
                href="/learn/assignments"
                className="rounded-md px-2 py-1 text-[9px] font-bold text-[#80672d] hover:bg-[#f0eee8] dark:text-[#d0a94e] dark:hover:bg-[#252822] transition-colors"
              >
                All assignments →
              </Link>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#e8e5de] bg-[#fffefa] dark:border-[#34362f] dark:bg-[#1a1d18]">
              {/* Checkpoint 1 */}
              <div className="flex items-center gap-3 border-b border-[#efede7] p-4 transition hover:bg-[#fbfaf7] dark:border-[#34362f] dark:hover:bg-[#20231f]">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#f1ead7] text-[#876d2b] dark:bg-[#302b1d] dark:text-[#e4c676]">
                  <FileCode2 className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[10px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                      Resilient service deployment
                    </h3>
                    <span className="rounded-md bg-[#f7efdd] px-1.5 py-0.5 text-[8px] font-semibold text-[#80672d] dark:bg-[#38311f] dark:text-[#e4c676]">
                      Due tomorrow
                    </span>
                  </div>
                  <p className="mt-0.5 text-[9px] text-[#85847b] dark:text-[#aaa99f]">
                    Kubernetes workloads · Lab 04
                  </p>
                </div>
                <Link
                  href="/learn/assignments"
                  className="grid h-8 w-8 place-items-center rounded-lg text-[#85847b] hover:bg-[#f0eee8] dark:text-[#aaa99f] dark:hover:bg-[#252822] transition-colors"
                  aria-label="Open resilient service deployment"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* Checkpoint 2 */}
              <div className="flex items-center gap-3 p-4 transition hover:bg-[#fbfaf7] dark:hover:bg-[#20231f]">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#e8ece7] text-[#59725d] dark:bg-[#232f25] dark:text-[#7bb581]">
                  <GitPullRequest className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[10px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                      Concurrency review: retry-safe workers
                    </h3>
                    <span className="rounded-md bg-[#f0eee8] px-1.5 py-0.5 text-[8px] font-semibold text-[#696a62] dark:bg-[#252822] dark:text-[#b5b4aa]">
                      Due Oct 12
                    </span>
                  </div>
                  <p className="mt-0.5 text-[9px] text-[#85847b] dark:text-[#aaa99f]">
                    Distributed systems · Peer review
                  </p>
                </div>
                <Link
                  href="/learn/assignments"
                  className="grid h-8 w-8 place-items-center rounded-lg text-[#85847b] hover:bg-[#f0eee8] dark:text-[#aaa99f] dark:hover:bg-[#252822] transition-colors"
                  aria-label="Open concurrency review"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </section>

          {/* Course Workspace Curriculum Banner */}
          <section id="courses">
            <div className="mb-3 flex items-end justify-between">
              <div>
                <h2 className="font-display text-[16px] font-bold tracking-[-.03em] text-[#20231f] dark:text-[#f1efe8]">
                  Course workspace
                </h2>
                <p className="mt-0.5 text-[10px] text-[#77776f] dark:text-[#aaa99f]">
                  Curriculum, sessions, and learning materials
                </p>
              </div>
              <Link
                href="/learn/courses"
                className="rounded-md px-2 py-1 text-[9px] font-bold text-[#80672d] hover:bg-[#f0eee8] dark:text-[#d0a94e] dark:hover:bg-[#252822] transition-colors"
              >
                View all weeks →
              </Link>
            </div>

            <article className="grid gap-0 overflow-hidden rounded-xl border border-[#e8e5de] bg-[#fffefa] md:grid-cols-[.95fr_1.05fr] dark:border-[#34362f] dark:bg-[#1a1d18]">
              {/* Visual Side */}
              <div className="relative min-h-[180px] overflow-hidden bg-[#e8e5da] p-5 dark:bg-[#242721]">
                <div className="absolute -right-8 -top-16 h-48 w-48 rounded-full border border-[#b9b2a1] dark:border-white/10" />
                <div className="absolute right-5 top-4 h-36 w-36 rounded-full border border-[#b9b2a1] dark:border-white/10" />
                <div className="absolute bottom-5 left-5 rounded-lg border border-[#cec6b5] bg-[#f8f7f2] p-3 shadow-xs dark:border-[#383a32] dark:bg-[#1d201b]">
                  <span className="text-[7px] font-bold uppercase tracking-wider text-[#938668] dark:text-[#d0a94e]">
                    Current curriculum
                  </span>
                  <p className="font-display mt-1 text-[12px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                    Production systems
                  </p>
                  <p className="mt-0.5 text-[8px] text-[#77776f] dark:text-[#aaa99f]">
                    Distributed state · Kubernetes · Reliability
                  </p>
                </div>
                <span className="absolute right-6 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-[#c39a3b] text-[#20231f] shadow-lg">
                  <Layers2 className="h-4 w-4" />
                </span>
              </div>

              {/* Text Side */}
              <div className="flex flex-col justify-center p-5">
                <span className="text-[8px] font-bold uppercase tracking-[.13em] text-[#9a792d] dark:text-[#d0a94e]">
                  Curriculum Track
                </span>
                <h3 className="font-display mt-2 text-[14px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                  Build with real constraints.
                </h3>
                <p className="mt-2 text-[9px] leading-5 text-[#77776f] dark:text-[#aaa99f]">
                  Follow the published curriculum, join live walkthroughs, and use instructor-reviewed labs to test your understanding.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    href={`/learn/courses/${primaryEnrollment.courseId}`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#dedbd3] px-3 text-[9px] font-semibold text-[#20231f] hover:bg-[#f8f7f4] dark:border-[#383a32] dark:text-[#f1efe8] dark:hover:bg-[#252822] transition-colors"
                  >
                    <span>View syllabus</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                  <Link
                    href="/learn/labs"
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#20231f] px-3 text-[9px] font-semibold text-white hover:bg-[#383b34] dark:bg-[#34362f] dark:hover:bg-[#43463d] transition-colors"
                  >
                    <span>Open current lab</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </article>
          </section>
        </div>

        {/* Right Column */}
        <div className="space-y-7">
          {/* Break-It Labs Card */}
          <section id="labs">
            <div className="mb-3 flex items-end justify-between">
              <div>
                <h2 className="font-display text-[16px] font-bold tracking-[-.03em] text-[#20231f] dark:text-[#f1efe8]">
                  Break-It Labs
                </h2>
                <p className="mt-0.5 text-[10px] text-[#77776f] dark:text-[#aaa99f]">
                  Practice diagnosing what breaks
                </p>
              </div>
              <Link
                href="/learn/labs"
                className="rounded-md px-2 py-1 text-[9px] font-bold text-[#80672d] hover:bg-[#f0eee8] dark:text-[#d0a94e] dark:hover:bg-[#252822] transition-colors"
              >
                Browse labs →
              </Link>
            </div>

            <article className="overflow-hidden rounded-xl border border-[#e8e5de] bg-[#fffefa] dark:border-[#34362f] dark:bg-[#1a1d18]">
              <div className="flex items-center justify-between bg-[#e8ece7] px-4 py-3 dark:bg-[#232f25]">
                <span className="rounded-md bg-white/80 px-2 py-1 text-[8px] font-bold uppercase tracking-wider text-[#59725d] dark:bg-black/30 dark:text-[#7bb581]">
                  Open challenge
                </span>
                <span className="flex items-center gap-1 text-[8px] text-[#69756a] dark:text-[#88998a]">
                  <Clock3 className="h-3 w-3" />
                  <span>~25 min</span>
                </span>
              </div>
              <div className="p-4">
                <h3 className="text-[11px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                  The runaway deployment
                </h3>
                <p className="mt-1.5 text-[9px] leading-4 text-[#77776f] dark:text-[#aaa99f]">
                  A service keeps restarting after rollout. Follow the events, logs, and health checks to find the failure.
                </p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-[8px] text-[#85847b] dark:text-[#88877e]">
                    Cloud Native · Lab 04
                  </span>
                  <Link
                    href="/learn/labs"
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#20231f] px-3 text-[9px] font-semibold text-white hover:bg-[#383b34] dark:bg-[#34362f] dark:hover:bg-[#43463d] transition-colors"
                  >
                    <span>Open lab</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </article>

            <div className="mt-2 flex gap-2 rounded-lg border border-[#e8e5de] bg-[#f4f1e8] p-3 dark:border-[#34362f] dark:bg-[#252822]">
              <LockKeyhole className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8d712c] dark:text-[#d0a94e]" />
              <p className="text-[8px] leading-4 text-[#6c6658] dark:text-[#aaa99f]">
                Active cohort labs are private to enrolled learners. Closed public labs are available from the Academy homepage.
              </p>
            </div>
          </section>

          {/* Discussions Card */}
          <section id="discussions">
            <div className="mb-3 flex items-end justify-between">
              <div>
                <h2 className="font-display text-[16px] font-bold tracking-[-.03em] text-[#20231f] dark:text-[#f1efe8]">
                  From your cohort
                </h2>
                <p className="mt-0.5 text-[10px] text-[#77776f] dark:text-[#aaa99f]">
                  Learn in the open, together
                </p>
              </div>
              <Link
                href="/learn/discussions"
                className="rounded-md px-2 py-1 text-[9px] font-bold text-[#80672d] hover:bg-[#f0eee8] dark:text-[#d0a94e] dark:hover:bg-[#252822] transition-colors"
              >
                Open discussions →
              </Link>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#e8e5de] bg-[#fffefa] dark:border-[#34362f] dark:bg-[#1a1d18]">
              {/* Thread 1 */}
              <Link
                href="/learn/discussions"
                className="flex w-full items-start gap-3 border-b border-[#efede7] p-4 text-left hover:bg-[#fbfaf7] dark:border-[#34362f] dark:hover:bg-[#20231f] transition-colors"
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#e6e1d4] text-[8px] font-bold text-[#655735] dark:bg-[#343026] dark:text-[#e4c676]">
                  TO
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[9px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                    Tracing retries without losing context
                  </span>
                  <span className="mt-1 block text-[8px] leading-4 text-[#85847b] dark:text-[#aaa99f]">
                    Tomi Ojo · “I added a correlation ID at the worker boundary…”
                  </span>
                  <span className="mt-2 flex items-center gap-3 text-[8px] text-[#8b887f] dark:text-[#77776f]">
                    <span className="flex items-center gap-1">
                      <MessageCircle className="h-3 w-3" />
                      <span>6 replies</span>
                    </span>
                    <span>35 min ago</span>
                  </span>
                </span>
              </Link>

              {/* Thread 2 */}
              <Link
                href="/learn/discussions"
                className="flex w-full items-start gap-3 p-4 text-left hover:bg-[#fbfaf7] dark:hover:bg-[#20231f] transition-colors"
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#e3e9e2] text-[8px] font-bold text-[#4f6b54] dark:bg-[#232f25] dark:text-[#7bb581]">
                  CA
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[9px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                    Where should readiness checks live?
                  </span>
                  <span className="mt-1 block text-[8px] leading-4 text-[#85847b] dark:text-[#aaa99f]">
                    Chidi A. · “I’m comparing startup and dependency checks…”
                  </span>
                  <span className="mt-2 flex items-center gap-3 text-[8px] text-[#8b887f] dark:text-[#77776f]">
                    <span className="flex items-center gap-1">
                      <MessageCircle className="h-3 w-3" />
                      <span>3 replies</span>
                    </span>
                    <span>Yesterday</span>
                  </span>
                </span>
              </Link>
            </div>
          </section>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-12 flex flex-col gap-2 border-t border-[#e8e5de] pt-5 text-[9px] text-[#96958d] dark:border-[#34362f] dark:text-[#7d7c75] sm:flex-row sm:items-center sm:justify-between">
        <span>Kybern Academy · Learn with purpose.</span>
        <span className="flex items-center gap-4">
          <a
            href="mailto:academy@kybern.io"
            className="hover:text-[#505148] dark:hover:text-[#f1efe8] transition-colors"
          >
            Support
          </a>
          <Link
            href="/privacy"
            className="hover:text-[#505148] dark:hover:text-[#f1efe8] transition-colors"
          >
            Privacy
          </Link>
          <span>Sample data for preview</span>
        </span>
      </footer>
    </div>
  );
}
