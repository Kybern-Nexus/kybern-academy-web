"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useQueries } from "@tanstack/react-query";
import {
  useEnrollments,
  QueryState,
  NoEnrollments,
} from "@/components/academy/workspace";
import {
  listCourseAssignments,
  getMyAssignmentSubmission,
  getMyAttendanceHistory,
  getPublishedCourseCurriculum,
  getMyCapstone,
} from "@/lib/api/academy";
import { isKybernApiError } from "@/lib/errors";
import { formatDate } from "@/lib/format";
import Link from "next/link";
import {
  CalendarCheck2,
  TrendingUp,
  Award,
  MessageSquareText,
  Flag,
  ArrowUpRight,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
export default function Page() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/login?redirect=/learn/progress");
    }
  }, [authLoading, isAuthenticated, router]);
  const query = useEnrollments();
  const [selected, setSelected] = useState("");
  const enrollments = query.data?.data.enrollments ?? [];
  const enrollment =
    enrollments.find((e) => e.id === selected) ?? enrollments[0];
  const id = enrollment?.courseId;
  const assignments = useQuery({
    queryKey: ["course", id, "assignments"],
    queryFn: () => listCourseAssignments(id!, { limit: 50 }),
    enabled: !!id && isAuthenticated,
  });
  const attendance = useQuery({
    queryKey: ["course", id, "attendance"],
    queryFn: () => getMyAttendanceHistory(id!, { limit: 50 }),
    enabled: !!id && isAuthenticated,
  });
  const curriculum = useQuery({
    queryKey: ["course", id, "curriculum"],
    queryFn: () => getPublishedCourseCurriculum(id!),
    enabled: !!id && isAuthenticated,
  });
  const capstone = useQuery({
    queryKey: ["capstone", enrollment?.id],
    queryFn: async () => {
      try {
        return await getMyCapstone(enrollment!.id);
      } catch (e) {
        if (isKybernApiError(e) && e.status === 404) return null;
        throw e;
      }
    },
    enabled: !!enrollment && isAuthenticated,
  });
  const rows = assignments.data?.data ?? [];
  const submissions = useQueries({
    queries: rows.map((a) => ({
      queryKey: ["assignment", a.id, "submission", "me"],
      queryFn: async () => {
        try {
          return await getMyAssignmentSubmission(a.id);
        } catch (e) {
          if (isKybernApiError(e) && e.status === 404) return null;
          throw e;
        }
      },
    })),
  });
  const results = rows.map((a, i) => {
    const submission = submissions[i]?.data?.data;
    return {
      assignment: a,
      submission,
      grade: submission?.grades.find((g) => g.id === submission.currentGradeId),
      query: submissions[i],
    };
  });
  const [detail, setDetail] = useState<string | null>(null);
  const selectedResult = results.find((r) => r.assignment.id === detail);
  const graded = results.filter((r) => r.grade);
  const passed = graded.filter((r) => r.grade?.outcome === "passed").length;
  const records = attendance.data?.data ?? [];
  const attended = records.filter((r) => r.evidence === "recorded").length;
  const percent = records.length
    ? Math.round((attended / records.length) * 100)
    : null;
  const latest = graded
    .slice()
    .sort((a, b) => b.grade!.gradedAt.localeCompare(a.grade!.gradedAt))[0];
  const nextAssignment = rows
    .filter((a) => a.status !== "closed")
    .slice()
    .sort((a, b) => a.dueAt.localeCompare(b.dueAt))[0];
  const weeks = curriculum.data?.data?.weeks ?? [];
  const pendingResults =
    assignments.isLoading || submissions.some((q) => q.isLoading);
  const failedResults =
    assignments.isError || submissions.some((q) => q.isError);

  if (!authLoading && !isAuthenticated) {
    return null;
  }

  return (
    <div className="academy-workspace academy-progress">
      <section className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="academy-eyebrow">Your learning record</p>
          <h1 className="font-display mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Progress & results
          </h1>
          <p className="mt-1.5 text-sm text-text-secondary">
            {enrollment?.course.name} · {enrollment?.cohort.name}
          </p>
        </div>
        <Link
          href="/learn/discussions"
          className="academy-dark-button h-9 px-3.5 text-xs font-semibold"
        >
          Ask your instructor →
        </Link>
      </section>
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
            <label className="mb-5 flex max-w-md items-center gap-3 text-xs text-text-muted">
              Course
              <select
                className="academy-input"
                value={enrollment.id}
                onChange={(e) => setSelected(e.target.value)}
              >
                {enrollments.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.course.name} · {e.cohort.name}
                  </option>
                ))}
              </select>
            </label>
            <section className="academy-card mb-5 overflow-hidden">
              <div className="grid lg:grid-cols-[1.35fr_.65fr]">
                <div className="p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-surface-sage px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-text-sage">
                          {enrollment.status}
                        </span>
                        <span className="text-xs text-text-muted">
                          {weeks.length} published weeks
                        </span>
                      </div>
                      <h2 className="font-display mt-3 text-xl font-bold tracking-tight sm:text-2xl">
                        Your learning, recorded.
                      </h2>
                      <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-text-secondary">
                        See how your submitted work and live participation are
                        progressing through this course.
                      </p>
                    </div>
                    <span className="academy-icon hidden h-12 w-12 sm:grid">
                      <TrendingUp className="h-5 w-5" />
                    </span>
                  </div>
                  <div className="mt-6 flex items-end justify-between">
                    <div>
                      <span className="font-display text-3xl font-bold tracking-tight">
                        {pendingResults || failedResults
                          ? "—"
                          : `${graded.length} / ${rows.length}`}
                      </span>
                      <span className="ml-2 text-xs font-medium text-text-muted">
                        assignments reviewed
                      </span>
                    </div>
                  </div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-surface-soft">
                    <div
                      className="h-full rounded-full bg-action-primary"
                      style={{
                        width:
                          rows.length && !failedResults
                            ? `${(graded.length / rows.length) * 100}%`
                            : "0%",
                      }}
                    />
                  </div>
                  <div className="mt-3 flex justify-between gap-3 text-xs text-text-muted">
                    <span>
                      Course start ·{" "}
                      {formatDate(enrollment.cohort.startsAt, "MMM d")}
                    </span>
                    <span>
                      Target completion ·{" "}
                      {formatDate(enrollment.cohort.endsAt, "MMM d")}
                    </span>
                  </div>
                </div>
                <div className="border-t border-border-default bg-surface-canvas p-5 sm:p-6 lg:border-l lg:border-t-0">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
                      Graduation readiness
                    </p>
                    <Award className="h-4 w-4 text-text-accent" />
                  </div>
                  <div className="mt-3">
                    <span className="font-display text-2xl font-bold capitalize sm:text-3xl">
                      {capstone.isError
                        ? "Unavailable"
                        : (capstone.data?.data.status.replaceAll("_", " ") ??
                          "Not submitted")}
                    </span>
                    <p className="mt-1 text-xs text-text-muted">
                      Capstone status
                    </p>
                  </div>
                  <div className="mt-4 space-y-2 text-xs">
                    <p>
                      Coursework ·{" "}
                      {failedResults
                        ? "Results unavailable"
                        : `${passed} passed assignments`}
                    </p>
                    <p>
                      Attendance ·{" "}
                      {attendance.isError
                        ? "Unavailable"
                        : `${attended} recorded sessions`}
                    </p>
                    <p>Enrollment · {enrollment.status}</p>
                  </div>
                  <Link
                    href="/learn/graduation"
                    className="academy-link mt-4 inline-block text-xs font-semibold"
                  >
                    See graduation requirements →
                  </Link>
                </div>
              </div>
            </section>
            <section className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
              {[
                [
                  "Assignments reviewed",
                  failedResults || pendingResults ? "—" : graded.length,
                  "Instructor-recorded results",
                ],
                [
                  "Passed assignments",
                  failedResults || pendingResults ? "—" : passed,
                  "Current grade outcomes",
                ],
                [
                  "Attendance",
                  attendance.isError || attendance.isLoading
                    ? "—"
                    : percent === null
                      ? "—"
                      : `${percent}%`,
                  "Recorded live participation",
                ],
                [
                  "Published modules",
                  curriculum.isError || curriculum.isLoading
                    ? "—"
                    : weeks.length,
                  "Your course curriculum",
                ],
              ].map(([label, value, desc]) => (
                <div key={label} className="academy-card p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
                    {label}
                  </p>
                  <b className="font-display mt-2 block text-2xl font-bold">
                    {value}
                  </b>
                  <p className="mt-1 text-xs text-text-muted">{desc}</p>
                </div>
              ))}
            </section>
            <div className="grid gap-5 xl:grid-cols-[1.5fr_.85fr]">
              <div className="space-y-5">
                <section className="academy-card p-4 sm:p-5">
                  <h2 className="font-display text-base font-bold">
                    Assignment results
                  </h2>
                  <p className="mt-1 text-xs text-text-muted">
                    Grades and feedback for each submitted revision.
                  </p>
                  <QueryState
                    pending={assignments.isLoading || pendingResults}
                    error={assignments.error}
                    retry={() => {
                      void assignments.refetch();
                    }}
                  >
                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full min-w-[580px] text-left">
                        <thead>
                          <tr className="border-b border-border-default text-xs font-bold uppercase tracking-wider text-text-muted">
                            <th className="pb-2.5 pl-2">Assignment</th>
                            <th className="pb-2.5">Submitted</th>
                            <th className="pb-2.5">Result</th>
                            <th className="pb-2.5">Feedback</th>
                            <th className="pb-2.5 text-right">Details</th>
                          </tr>
                        </thead>
                        <tbody>
                          {results.map((r) => (
                            <tr
                              className="border-b border-border-default text-xs sm:text-sm last:border-0"
                              key={r.assignment.id}
                            >
                              <th className="p-3 pl-2 text-left font-semibold">
                                {r.assignment.title}
                              </th>
                              <td className="py-3">
                                {r.submission
                                  ? formatDate(
                                      r.submission.submittedAt,
                                      "MMM d",
                                    )
                                  : "—"}
                              </td>
                              <td>
                                {r.query?.isError
                                  ? "Unavailable"
                                  : r.grade
                                    ? `${r.grade.score}/${r.assignment.maximumScore}`
                                    : r.submission
                                      ? "In review"
                                      : "Not submitted"}
                              </td>
                              <td>{r.grade ? r.grade.outcome : "—"}</td>
                              <td className="text-right">
                                <button
                                  className="academy-link"
                                  onClick={() => setDetail(r.assignment.id)}
                                >
                                  View →
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {!rows.length && (
                      <p className="mt-5 text-sm text-text-secondary">
                        No assignments published yet.
                      </p>
                    )}
                    <div className="mt-3 flex justify-between gap-3 border-t border-border-default pt-3 text-xs text-text-muted">
                      <span>
                        Grades are recorded against each submitted revision.
                      </span>
                      <Link
                        href="/learn/assignments"
                        className="academy-link text-xs font-semibold"
                      >
                        Go to assignments →
                      </Link>
                    </div>
                  </QueryState>
                </section>
                <section className="academy-card p-4 sm:p-5">
                  <h2 className="font-display text-base font-bold">
                    Learning milestones
                  </h2>
                  <p className="mt-1 text-xs text-text-muted">
                    Published course weeks. Open a module to continue learning.
                  </p>
                  <QueryState
                    pending={curriculum.isLoading}
                    error={curriculum.error}
                    retry={() => {
                      void curriculum.refetch();
                    }}
                  >
                    <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-8">
                      {weeks.map((w) => (
                        <Link
                          key={w.id}
                          href={`/learn/courses/${id}?week=${w.position}`}
                          title={w.title}
                          className="rounded-lg border border-border-default bg-surface-soft p-3 text-center hover:bg-surface-raised"
                        >
                          <b className="text-sm font-semibold">
                            {String(w.position).padStart(2, "0")}
                          </b>
                          <small className="mt-1 block text-xs text-text-muted">
                            Published
                          </small>
                        </Link>
                      ))}
                    </div>
                    {!weeks.length && (
                      <p className="mt-3 text-sm text-text-secondary">
                        No milestones published yet.
                      </p>
                    )}
                  </QueryState>
                  <Link
                    href={`/learn/courses/${id}`}
                    className="academy-outline mt-4 h-9 px-3.5 text-xs font-semibold"
                  >
                    Open course workspace{" "}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </section>
              </div>
              <aside className="space-y-5">
                <section className="academy-card p-4 sm:p-5">
                  <div className="flex justify-between">
                    <div>
                      <h2 className="font-display text-base font-bold">
                        Attendance
                      </h2>
                      <p className="mt-1 text-xs text-text-muted">
                        Live classes attended so far.
                      </p>
                    </div>
                    <span className="academy-icon bg-surface-sage text-text-sage">
                      <CalendarCheck2 className="h-4 w-4" />
                    </span>
                  </div>
                  <QueryState
                    pending={attendance.isLoading}
                    error={attendance.error}
                    retry={() => {
                      void attendance.refetch();
                    }}
                  >
                    <div className="mt-4 flex items-center gap-4">
                      <div
                        className="grid h-[84px] w-[84px] shrink-0 place-items-center rounded-full"
                        style={{
                          background: `conic-gradient(var(--color-text-sage) 0 ${percent ?? 0}%,var(--color-surface-soft) ${percent ?? 0}% 100%)`,
                        }}
                      >
                        <div className="grid h-[66px] w-[66px] place-items-center rounded-full bg-surface-card">
                          <span className="font-display text-xl font-bold">
                            {percent === null ? "—" : `${percent}%`}
                          </span>
                        </div>
                      </div>
                      <div>
                        <p className="font-display text-base font-bold">
                          {attended}{" "}
                          <span className="text-xs font-medium text-text-muted">
                            of {records.length} sessions
                          </span>
                        </p>
                        <p className="mt-1 text-xs text-text-muted">
                          {records.length
                            ? `${records.length - attended} without recorded attendance`
                            : "No attendance records yet."}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 max-h-56 overflow-y-auto">
                      {records.map((item) => (
                        <article
                          key={item.session.id}
                          className="border-t border-border-default py-2.5"
                        >
                          <b className="text-xs font-semibold">
                            {item.session.title}
                          </b>
                          <p className="mt-1 text-xs text-text-muted">
                            {formatDate(item.session.startsAt)} ·{" "}
                            {item.evidence === "recorded"
                              ? "Attendance recorded"
                              : "No attendance recorded"}
                          </p>
                        </article>
                      ))}
                    </div>
                  </QueryState>
                </section>
                <section className="academy-card p-4 sm:p-5">
                  <div className="flex justify-between">
                    <div>
                      <h2 className="font-display text-base font-bold">
                        Instructor feedback
                      </h2>
                      <p className="mt-1 text-xs text-text-muted">
                        Latest note on your submitted work.
                      </p>
                    </div>
                    <span className="academy-icon">
                      <MessageSquareText className="h-4 w-4" />
                    </span>
                  </div>
                  <blockquote className="mt-4 border-l-2 border-action-primary pl-3.5 text-sm leading-relaxed text-text-secondary">
                    {latest?.grade?.feedback ||
                      (failedResults
                        ? "Feedback could not be loaded."
                        : "Feedback will appear here after your work is reviewed.")}
                  </blockquote>
                  {latest && (
                    <button
                      className="academy-link mt-4 inline-block text-xs font-semibold"
                      onClick={() => setDetail(latest.assignment.id)}
                    >
                      View grade →
                    </button>
                  )}
                </section>
                <section className="academy-card overflow-hidden">
                  <div className="bg-surface-inverse p-5 text-text-inverse">
                    <div className="flex justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-action-highlight">
                        Next checkpoint
                      </span>
                      <Flag className="h-4 w-4 text-action-highlight" />
                    </div>
                    <h2 className="font-display mt-2 text-base font-bold sm:text-lg">
                      {nextAssignment?.title ?? "Your next assignment"}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-white/75">
                      {nextAssignment
                        ? `Due ${formatDate(nextAssignment.dueAt)}`
                        : "No upcoming assignment published yet."}
                    </p>
                  </div>
                  <div className="p-4">
                    <Link
                      href="/learn/assignments"
                      className="academy-button w-full h-9 text-xs font-semibold"
                    >
                      Review assignment briefs →
                    </Link>
                  </div>
                </section>
              </aside>
            </div>
          </>
        )}
      </QueryState>
      <Dialog
        open={!!detail}
        onOpenChange={(open) => {
          if (!open) setDetail(null);
        }}
      >
        <DialogContent>
          <DialogTitle>
            {selectedResult?.assignment.title ?? "Assignment result"}
          </DialogTitle>
          <DialogDescription>
            Grades are attached to your current submitted revision.
          </DialogDescription>
          {selectedResult && (
            <QueryState
              pending={selectedResult.query?.isLoading ?? false}
              error={selectedResult.query?.error}
              retry={() => {
                void selectedResult.query?.refetch();
              }}
            >
              <p className="mt-4 text-sm font-bold">
                {selectedResult.grade
                  ? `${selectedResult.grade.score} / ${selectedResult.assignment.maximumScore} · ${selectedResult.grade.outcome}`
                  : selectedResult.submission
                    ? "Awaiting review"
                    : "Not submitted"}
              </p>
              {selectedResult.grade && (
                <>
                  <h3 className="mt-5 text-xs font-bold">
                    Instructor feedback
                  </h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-text-secondary">
                    {selectedResult.grade.feedback}
                  </p>
                  <p className="mt-3 text-xs text-text-muted">
                    Reviewed {formatDate(selectedResult.grade.gradedAt)}
                  </p>
                </>
              )}
            </QueryState>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
