"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import {
  useEnrollments,
  QueryState,
  NoEnrollments,
} from "@/components/academy/workspace";
import {
  listCourseClassSessions,
  listCourseAssignments,
  listCourseLabs,
  listDiscussionThreads,
  getPublishedCourseCurriculum,
} from "@/lib/api/academy";
import { formatDate } from "@/lib/format";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  CalendarDays,
  UsersRound,
  Presentation,
  FileCode2,
  Layers2,
  LockKeyhole,
} from "lucide-react";

function SectionHeading({
  title,
  subtitle,
  href,
  action,
}: {
  title: string;
  subtitle: string;
  href: string;
  action: string;
}) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div>
        <h2 className="font-display text-lg font-bold tracking-[-.03em] sm:text-xl">
          {title}
        </h2>
        <p className="mt-1 text-sm text-text-secondary">{subtitle}</p>
      </div>
      <Link
        href={href}
        className="rounded-md px-2.5 py-1 text-xs font-semibold text-text-accent hover:bg-surface-subtle"
      >
        {action} →
      </Link>
    </div>
  );
}
export default function Page() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (!authLoading && !isAuthenticated)
      router.replace("/login?redirect=/learn");
  }, [authLoading, isAuthenticated, router]);
  const query = useEnrollments();
  const enrollment =
    query.data?.data.enrollments.find((e) => e.status === "active") ??
    query.data?.data.enrollments[0];
  const courseId = enrollment?.courseId;
  const sessions = useQuery({
    queryKey: ["course", courseId, "sessions"],
    queryFn: () => listCourseClassSessions(courseId!, { limit: 50 }),
    enabled: !!courseId,
  });
  const assignments = useQuery({
    queryKey: ["course", courseId, "assignments"],
    queryFn: () => listCourseAssignments(courseId!, { limit: 50 }),
    enabled: !!courseId,
  });
  const labs = useQuery({
    queryKey: ["course", courseId, "labs"],
    queryFn: () => listCourseLabs(courseId!),
    enabled: !!courseId,
  });
  const threads = useQuery({
    queryKey: ["course", courseId, "discussions", "overview"],
    queryFn: () => listDiscussionThreads(courseId!, { limit: 3 }),
    enabled: !!courseId,
  });
  const curriculum = useQuery({
    queryKey: ["course", courseId, "curriculum"],
    queryFn: () => getPublishedCourseCurriculum(courseId!),
    enabled: !!courseId,
  });
  const [now] = useState(() => Date.now());
  const next = sessions.data?.data
    .filter(
      (s) =>
        s.status === "live" ||
        (s.status === "scheduled" && new Date(s.endsAt).getTime() > now),
    )
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0];
  const items =
    assignments.data?.data
      .filter((a) => a.status !== "closed")
      .sort((a, b) => a.dueAt.localeCompare(b.dueAt))
      .slice(0, 3) ?? [];

  if (!authLoading && !isAuthenticated) {
    return null;
  }

  return (
    <div className="academy-workspace academy-overview">
      <QueryState
        pending={query.isLoading}
        error={query.error}
        retry={() => {
          void query.refetch();
        }}
      >
        {!enrollment ? (
          <NoEnrollments />
        ) : (
          <>
            <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div>
                <p className="mb-2 flex items-center gap-2 text-xs font-medium text-text-secondary sm:text-sm">
                  <span className="h-2 w-2 rounded-full bg-status-success" />
                  {formatDate(
                    new Date(now).toISOString(),
                    "EEEE, MMMM d, yyyy",
                  )}
                  <span className="text-text-muted">·</span>Your workspace
                </p>
                <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
                  Welcome back
                  {user?.email ? `, ${user.email.split("@")[0]}` : ""}
                  <span className="text-action-primary">.</span>
                </h1>
                <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-text-secondary sm:text-base">
                  Your learning space is ready. Pick up your course, check
                  what’s coming up, or jump into the cohort conversation.
                </p>
              </div>
              <div className="flex shrink-0 gap-2.5">
                <Link
                  href={`/learn/courses/${courseId}`}
                  className="academy-button h-10 px-4 text-xs font-semibold sm:text-sm"
                >
                  <BookOpenCheck className="h-4 w-4" />
                  Continue learning
                </Link>
                <Link
                  href={`/learn/courses/${courseId}`}
                  className="academy-outline hidden md:inline-flex h-10 px-3.5 text-xs font-semibold sm:text-sm"
                >
                  View syllabus <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/learn/assignments"
                  className="academy-outline h-10 px-3.5 text-xs font-semibold sm:text-sm"
                >
                  Assignments <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </section>
            <section className="mt-7 grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,.8fr)]">
              <article className="relative isolate overflow-hidden rounded-2xl bg-surface-inverse p-6 text-text-inverse shadow-[0_18px_48px_-32px_rgba(32,35,31,.6)] sm:p-8">
                <div className="absolute -right-14 -top-28 -z-10 h-64 w-64 rounded-full border border-white/[.08]" />
                <div className="absolute -right-2 -top-16 -z-10 h-48 w-48 rounded-full border border-white/[.08]" />
                <div className="absolute -bottom-24 right-14 -z-10 h-48 w-48 rounded-full bg-action-primary/15 blur-3xl" />
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md border border-white/10 bg-white/[.07] px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-action-highlight">
                    {enrollment.status.replaceAll("_", " ")} enrollment
                  </span>
                  <span className="text-xs text-white/60">
                    {enrollment.cohort.name} · {enrollment.course.code}
                  </span>
                </div>
                <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-white/50">
                  Your current course
                </p>
                <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
                  {enrollment.course.name}
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/80 sm:text-[15px]">
                  {enrollment.course.description}
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/70">
                    <span className="flex items-center gap-1.5">
                      <CalendarDays className="h-4 w-4 text-action-highlight" />
                      {formatDate(enrollment.cohort.startsAt)} –{" "}
                      {formatDate(enrollment.cohort.endsAt)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <UsersRound className="h-4 w-4 text-action-highlight" />
                      Your cohort
                    </span>
                  </div>
                  <Link
                    className="academy-button h-10 px-4 text-xs font-semibold sm:text-sm"
                    href={`/learn/courses/${courseId}`}
                  >
                    Open course workspace <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
              <article className="academy-card p-6 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
                      Next in your cohort
                    </p>
                    <h2 className="font-display mt-2 text-lg font-bold tracking-tight sm:text-xl">
                      {next?.title ?? "Your next live session"}
                    </h2>
                  </div>
                  <span className="academy-icon">
                    <Presentation className="h-4 w-4" />
                  </span>
                </div>
                <QueryState
                  pending={sessions.isLoading}
                  error={sessions.error}
                  retry={() => {
                    void sessions.refetch();
                  }}
                >
                  {next ? (
                    <>
                      <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                        {enrollment.cohort.name}
                      </p>
                      <div className="mt-4 flex items-center gap-3 rounded-xl bg-surface-soft p-3.5">
                        <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg bg-surface-card">
                          <span className="text-xs font-bold uppercase text-text-muted">
                            {formatDate(next.startsAt, "EEE")}
                          </span>
                          <b className="font-display text-base leading-5">
                            {formatDate(next.startsAt, "dd")}
                          </b>
                        </div>
                        <div>
                          <p className="text-sm font-semibold">
                            {formatDate(next.startsAt, "EEEE, MMMM d · HH:mm")}–
                            {formatDate(next.endsAt, "HH:mm")}
                          </p>
                          <p className="mt-1 text-xs text-text-muted">
                            {next.status} · Local time
                          </p>
                        </div>
                      </div>
                    </>
                  ) : (
                    <p className="mt-4 rounded-xl bg-surface-soft p-3.5 text-sm leading-relaxed text-text-secondary">
                      No upcoming sessions scheduled.
                    </p>
                  )}
                </QueryState>
                <Link
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-text-accent hover:underline"
                  href={`/learn/courses/${courseId}?view=schedule`}
                >
                  View course schedule <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </article>
            </section>
            <section className="mt-8 grid gap-7 xl:grid-cols-[minmax(0,1.55fr)_minmax(290px,.8fr)]">
              <div className="space-y-7">
                <section>
                  <SectionHeading
                    title="Your work"
                    subtitle="Keep an eye on these upcoming checkpoints"
                    href="/learn/assignments"
                    action="All assignments"
                  />
                  <div className="academy-card overflow-hidden">
                    <QueryState
                      pending={assignments.isLoading}
                      error={assignments.error}
                      retry={() => {
                        void assignments.refetch();
                      }}
                    >
                      {items.length ? (
                        items.map((a) => (
                          <Link
                            key={a.id}
                            href="/learn/assignments"
                            className="flex items-center gap-3.5 border-b border-border-default p-4 last:border-0 hover:bg-surface-canvas"
                          >
                            <span className="academy-icon">
                              <FileCode2 className="h-4 w-4" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-sm font-semibold sm:text-[15px]">
                                  {a.title}
                                </h3>
                                <span className="rounded-md bg-surface-gold px-2 py-0.5 text-xs font-semibold text-text-accent">
                                  Due {formatDate(a.dueAt)}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-text-muted">
                                {enrollment.course.code}
                              </p>
                            </div>
                            <ArrowRight className="h-4 w-4 text-text-muted" />
                          </Link>
                        ))
                      ) : (
                        <p className="p-4 text-sm text-text-secondary">
                          No upcoming assignments.
                        </p>
                      )}
                    </QueryState>
                  </div>
                </section>
                <section>
                  <SectionHeading
                    title="Course workspace"
                    subtitle="Curriculum, sessions, and learning materials"
                    href={`/learn/courses/${courseId}`}
                    action="View all weeks"
                  />
                  <article className="academy-card grid overflow-hidden md:grid-cols-[.95fr_1.05fr]">
                    <div className="relative min-h-[180px] overflow-hidden bg-surface-illustration p-5">
                      <div className="absolute -right-8 -top-16 h-48 w-48 rounded-full border border-border-illustration" />
                      <div className="absolute right-5 top-4 h-36 w-36 rounded-full border border-border-illustration" />
                      <div className="absolute bottom-5 left-5 max-w-[80%] rounded-lg border border-border-illustration bg-surface-card p-3.5 shadow-sm">
                        <span className="text-xs font-bold uppercase tracking-wider text-text-accent">
                          Current curriculum
                        </span>
                        <p className="font-display mt-1.5 text-sm font-bold sm:text-base">
                          {enrollment.course.code}
                        </p>
                        <QueryState
                          pending={curriculum.isLoading}
                          error={curriculum.error}
                          retry={() => {
                            void curriculum.refetch();
                          }}
                        >
                          <p className="mt-1 text-xs text-text-secondary">
                            {curriculum.data?.data?.weeks?.length
                              ? `${curriculum.data.data.weeks.length} published modules`
                              : "Curriculum awaiting publication"}
                          </p>
                        </QueryState>
                      </div>
                      <span className="absolute right-6 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-action-primary text-action-primary-foreground">
                        <Layers2 className="h-4 w-4" />
                      </span>
                    </div>
                    <div className="flex flex-col justify-center p-6">
                      <span className="text-xs font-bold uppercase tracking-wider text-text-accent">
                        {enrollment.course.name}
                      </span>
                      <h3 className="font-display mt-2 text-base font-bold sm:text-lg">
                        Build with real constraints.
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                        Follow the published curriculum, join live walkthroughs,
                        and use instructor-reviewed labs to test your
                        understanding.
                      </p>
                      <div className="mt-5 flex flex-wrap gap-2.5">
                        <Link
                          className="academy-outline h-9 px-3.5 text-xs font-semibold sm:text-sm"
                          href={`/learn/courses/${courseId}`}
                        >
                          View syllabus <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                        <Link
                          className="academy-dark-button h-9 px-3.5 text-xs font-semibold sm:text-sm"
                          href="/labs"
                        >
                          Open current lab <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </article>
                </section>
              </div>
              <div className="space-y-7">
                <section>
                  <SectionHeading
                    title="Break-It Labs"
                    subtitle="Practice diagnosing what breaks"
                    href="/labs"
                    action="Browse labs"
                  />
                  <div className="academy-card overflow-hidden">
                    <QueryState
                      pending={labs.isLoading}
                      error={labs.error}
                      retry={() => {
                        void labs.refetch();
                      }}
                    >
                      {labs.data?.data.length ? (
                        labs.data.data.slice(0, 1).map((l) => (
                          <article key={l.id}>
                            <div className="bg-surface-sage px-4 py-3">
                              <span className="rounded-md bg-surface-card px-2.5 py-1 text-xs font-bold uppercase text-text-sage">
                                {l.phase.replaceAll("_", " ")}
                              </span>
                            </div>
                            <div className="p-5">
                              <h3 className="text-sm font-bold sm:text-base">
                                {l.title}
                              </h3>
                              <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-text-secondary sm:text-sm">
                                {l.scenario}
                              </p>
                              <div className="mt-4 flex items-center justify-between">
                                <span className="text-xs text-text-muted">
                                  {enrollment.course.code}
                                </span>
                                <Link
                                  className="academy-dark-button h-8 px-3 text-xs font-semibold"
                                  href="/labs"
                                >
                                  Open lab <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                              </div>
                            </div>
                          </article>
                        ))
                      ) : (
                        <p className="p-4 text-sm text-text-secondary">
                          No labs published for this course.
                        </p>
                      )}
                    </QueryState>
                  </div>
                  <div className="mt-2.5 flex gap-2.5 rounded-lg border border-border-default bg-surface-gold p-3.5">
                    <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-text-accent" />
                    <p className="text-xs leading-relaxed text-text-secondary">
                      Active cohort labs are private to enrolled learners.
                      Closed public labs are available from the Academy
                      homepage.
                    </p>
                  </div>
                </section>
                <section>
                  <SectionHeading
                    title="From your cohort"
                    subtitle="Learn in the open, together"
                    href="/learn/discussions"
                    action="Open discussions"
                  />
                  <div className="academy-card overflow-hidden">
                    <QueryState
                      pending={threads.isLoading}
                      error={threads.error}
                      retry={() => {
                        void threads.refetch();
                      }}
                    >
                      {threads.data?.data.length ? (
                        threads.data.data.map((t) => (
                          <Link
                            className="flex items-start gap-3.5 border-b border-border-default p-4 last:border-0 hover:bg-surface-canvas"
                            key={t.id}
                            href="/learn/discussions"
                          >
                            <span className="academy-icon">
                              <UsersRound className="h-4 w-4" />
                            </span>
                            <div>
                              <b className="text-sm font-semibold">{t.title}</b>
                              <p className="mt-1 text-xs text-text-muted">
                                {formatDate(t.createdAt)}
                              </p>
                            </div>
                          </Link>
                        ))
                      ) : (
                        <p className="p-4 text-sm leading-relaxed text-text-secondary">
                          No discussions yet. Start a conversation with your
                          cohort.
                        </p>
                      )}
                    </QueryState>
                  </div>
                </section>
              </div>
            </section>
          </>
        )}
      </QueryState>
    </div>
  );
}
