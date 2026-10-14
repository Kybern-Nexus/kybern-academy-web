"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import {
  listTeachingCohorts,
  listTeachingCourses,
  listCourseClassSessions,
  listCourseLabs,
  getTeachingCourseReport,
} from "@/lib/api/academy";
import { QueryState } from "@/components/academy/workspace";
import { Video } from "lucide-react";

export default function InstructorOverviewPage() {
  const router = useRouter();
  const routeParams = useSearchParams();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const [selectedCohortId, setSelectedCohortId] = React.useState<string>(
    routeParams.get("cohort") || "",
  );
  const [selectedCourseId, setSelectedCourseId] = React.useState<string>(
    routeParams.get("course") || "",
  );

  React.useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login?redirect=/instructor");
    }
  }, [authLoading, isAuthenticated, router]);

  // Query cohorts
  const {
    data: cohorts,
    isLoading: cohortsLoading,
    error: cohortsError,
    refetch: refetchCohorts,
  } = useQuery({
    queryKey: ["teaching", "overview", "cohorts"],
    queryFn: async () => {
      const items: Awaited<ReturnType<typeof listTeachingCohorts>>["data"] = [];
      let offset = 0;
      while (true) {
        const page = await listTeachingCohorts({ limit: 100, offset });
        items.push(...page.data);
        offset += page.data.length;
        if (page.data.length === 0 || offset >= page.meta.total) break;
      }
      return items;
    },
    enabled: isAuthenticated,
  });

  const effectiveCohortId = selectedCohortId || cohorts?.[0]?.id || "";

  // Query courses in selected cohort
  const {
    data: courses,
    isLoading: coursesLoading,
    error: coursesError,
    refetch: refetchCourses,
  } = useQuery({
    queryKey: ["teaching", "overview", "cohort", effectiveCohortId, "courses"],
    queryFn: async () => {
      const res = await listTeachingCourses(effectiveCohortId);
      return res.data || [];
    },
    enabled: isAuthenticated && Boolean(effectiveCohortId),
  });

  const effectiveCourseId = selectedCourseId || courses?.[0]?.id || "";

  const activeCourse = courses?.find((c) => c.id === effectiveCourseId);

  const assignedCourseCount = useQuery({
    queryKey: [
      "teaching",
      "assigned-course-count",
      cohorts?.map((cohort) => cohort.id),
    ],
    enabled: isAuthenticated && Boolean(cohorts),
    queryFn: async () => {
      const totals = await Promise.all(
        (cohorts || []).map(async (cohort) => {
          const page = await listTeachingCourses(cohort.id, {
            limit: 1,
            offset: 0,
          });
          return page.meta.total;
        }),
      );
      return totals.reduce((sum, total) => sum + total, 0);
    },
  });

  // Query upcoming class sessions for selected course
  const {
    data: sessionsData,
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

  // Query labs for selected course
  const { error: labsError, refetch: refetchLabs } = useQuery({
    queryKey: ["academy", "course", effectiveCourseId, "labs"],
    queryFn: async () => {
      const res = await listCourseLabs(effectiveCourseId);
      return res.data || [];
    },
    enabled: isAuthenticated && Boolean(effectiveCourseId),
  });

  const report = useQuery({
    queryKey: ["teaching", effectiveCourseId, "report"],
    queryFn: () => getTeachingCourseReport(effectiveCourseId),
    enabled: !!effectiveCourseId && isAuthenticated,
    retry: false,
  });
  const metrics = report.data?.data.metrics;
  const weekStart = new Date();
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);
  const upcomingSessions = (sessionsData || [])
    .filter((s) => s.status === "scheduled" || s.status === "live")
    .slice(0, 3);

  return (
    <main className="academy-workspace space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="academy-eyebrow">
            {new Date().toLocaleDateString(undefined, {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>
          <h1 className="font-display mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Your teaching workspace.
          </h1>
          <p className="mt-1.5 text-sm text-text-secondary">
            Here’s your teaching day across your available courses.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            className="academy-outline h-9 text-xs sm:text-sm font-medium"
            href="/instructor/sessions"
          >
            Schedule a live class
          </Link>
          <Link
            className="academy-dark-button h-9 text-xs sm:text-sm font-medium"
            href="/instructor/grading"
          >
            Review submissions →
          </Link>
        </div>
      </header>
      <div className="flex flex-wrap gap-3 rounded-xl border border-border-default bg-surface-card p-3">
        <select
          aria-label="Select Cohort"
          className="academy-outline academy-select max-w-full text-xs sm:text-sm"
          value={effectiveCohortId}
          disabled={cohortsLoading}
          onChange={(e) => {
            setSelectedCohortId(e.target.value);
            setSelectedCourseId("");
          }}
        >
          {!cohorts?.length && <option>No cohorts available</option>}
          {cohorts?.map((c) => (
            <option value={c.id} key={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Select Course"
          className="academy-outline academy-select max-w-full text-xs sm:text-sm"
          value={effectiveCourseId}
          disabled={coursesLoading}
          onChange={(e) => setSelectedCourseId(e.target.value)}
        >
          {!courses?.length && <option>No courses available</option>}
          {courses?.map((c) => (
            <option value={c.id} key={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      {(cohortsError ||
        coursesError ||
        sessionsError ||
        labsError ||
        assignedCourseCount.error ||
        report.error) && (
        <QueryState
          pending={false}
          error={
            cohortsError ||
            coursesError ||
            sessionsError ||
            labsError ||
            assignedCourseCount.error ||
            report.error
          }
          retry={() => {
            void refetchCohorts();
            void refetchCourses();
            void refetchSessions();
            void refetchLabs();
            void report.refetch();
            void assignedCourseCount.refetch();
          }}
        >
          {null}
        </QueryState>
      )}
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          [
            "Assigned courses",
            assignedCourseCount.data ?? "—",
            assignedCourseCount.isError
              ? "Unable to load assignments. Retry above."
              : assignedCourseCount.isPending
                ? "Loading your assigned courses…"
                : "Across all your assigned cohorts",
          ],
          [
            "Learners in your courses",
            metrics?.activeEnrollments ?? "—",
            "Active learners in the selected course",
          ],
          [
            "Waiting for review",
            metrics
              ? metrics.assignmentSubmissionsAwaitingGrade +
                metrics.labSubmissionsAwaitingReview
              : "—",
            "Assignment and lab submissions",
          ],
          [
            "Live sessions this week",
            sessionsData?.filter(
              (s) =>
                s.status !== "cancelled" &&
                new Date(s.startsAt) >= weekStart &&
                new Date(s.startsAt) < weekEnd,
            ).length ?? "—",
            "In the selected course",
          ],
        ].map(([title, value, detail]) => (
          <article className="academy-card p-4 sm:p-5" key={title}>
            <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
              {title}
            </p>
            <p className="font-display mt-2 text-2xl font-bold">{value}</p>
            <p className="mt-1 text-xs text-text-muted">{detail}</p>
          </article>
        ))}
      </section>
      <div className="grid gap-5 xl:grid-cols-[1.35fr_.85fr]">
        <div className="space-y-5">
          <section className="academy-card overflow-hidden">
            <div className="flex justify-between border-b border-border-default p-5">
              <div>
                <h2 className="font-display text-base font-bold">
                  Your next live sessions
                </h2>
                <p className="mt-1 text-xs text-text-muted">
                  Classes are instructor-led and scheduled with your cohorts.
                </p>
              </div>
              <Link
                className="academy-link text-xs sm:text-sm font-medium"
                href="/instructor/sessions"
              >
                Full schedule →
              </Link>
            </div>
            {upcomingSessions.map((session) => (
              <article
                key={session.id}
                className="flex flex-wrap items-center gap-3.5 border-b border-border-default p-5 last:border-0"
              >
                <span className="academy-icon shrink-0">
                  <Video className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-text-primary">
                    {session.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-text-muted">
                    {activeCourse?.name}
                  </p>
                  <p className="mt-1 text-xs text-text-secondary font-medium">
                    {new Date(session.startsAt).toLocaleString()}
                  </p>
                </div>
                <Link
                  className="academy-outline h-9 text-xs sm:text-sm font-medium"
                  href="/instructor/sessions"
                >
                  Session details ↗
                </Link>
              </article>
            ))}
            {!upcomingSessions.length && (
              <p className="p-5 text-xs sm:text-sm text-text-muted">
                {sessionsData
                  ? "No upcoming live sessions scheduled."
                  : "Select a course to load its schedule."}
              </p>
            )}
            <p className="border-t border-border-default p-4 text-xs leading-relaxed text-text-muted">
              Class replays can be published after a live session.
            </p>
          </section>
          <section className="academy-card">
            <div className="border-b border-border-default p-5">
              <h2 className="font-display text-base font-bold">
                Needs your review
              </h2>
              <p className="mt-1 text-xs text-text-muted">
                Review learner work from the grading workspace.
              </p>
            </div>
            <div className="p-5">
              <Link
                className="academy-link text-xs sm:text-sm font-medium"
                href="/instructor/grading"
              >
                Open full grading queue →
              </Link>
            </div>
          </section>
        </div>
        <aside className="space-y-5 xl:sticky xl:top-24 self-start">
          <section className="academy-card p-5">
            <h2 className="font-display text-base font-bold">Cohort pulse</h2>
            <p className="mt-1 text-xs text-text-muted">
              A quick look at learner engagement.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-text-secondary">
              Open a live session’s attendance sheet to inspect recorded learner
              joins. Aggregate engagement statistics are not available in this
              workspace.
            </p>
            <Link
              className="academy-link mt-3 inline-block text-xs sm:text-sm font-medium"
              href="/instructor/sessions"
            >
              View attendance →
            </Link>
          </section>
          <section className="academy-card p-5">
            <h2 className="font-display text-base font-bold">
              Course readiness
            </h2>
            <p className="mt-1 text-xs text-text-muted">
              Content status for your courses.
            </p>
            <div className="mt-4 space-y-2.5">
              {courses?.map((course) => (
                <article
                  key={course.id}
                  className="rounded-lg border border-border-default p-3 bg-surface-card"
                >
                  <b className="text-sm font-semibold">{course.name}</b>
                  <p className="mt-1 text-xs capitalize text-text-muted font-medium">
                    {course.status}
                  </p>
                </article>
              ))}
            </div>
            <Link
              className="academy-link mt-4 inline-block text-xs sm:text-sm font-medium"
              href="/instructor/curriculum"
            >
              Manage course curriculum →
            </Link>
          </section>
          <section className="rounded-xl border border-action-primary/30 bg-surface-gold p-4 sm:p-5">
            <h3 className="text-xs font-bold text-text-accent uppercase tracking-wider">
              Your teaching, in one place
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-text-accent">
              Manage curriculum, live classes, learner submissions, and lab
              reviews from your teaching workspace.
            </p>
          </section>
        </aside>
      </div>
    </main>
  );
}
