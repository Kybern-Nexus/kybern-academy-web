"use client";
import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { BookOpenCheck, Search } from "lucide-react";
import {
  getTeachingCourseReport,
  listTeachingLearnerReports,
} from "@/lib/api/academy";
import type { components } from "@/lib/api/schema";
import {
  CourseSelection,
  useTeachingCourse,
} from "@/components/instructor/course-selection";
import {
  InstructorHeader,
  InstructorRequestState,
} from "@/components/instructor/workspace-parts";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
type Learner = components["schemas"]["EnrollmentAdministrationReport"];
export default function CoursesPage() {
  const selection = useTeachingCourse();
  const [search, setSearch] = useState(""),
    [status, setStatus] = useState("active"),
    [sort, setSort] = useState("name"),
    [active, setActive] = useState<Learner | null>(null);
  const report = useQuery({
    queryKey: ["teaching", selection.courseId, "report"],
    queryFn: () => getTeachingCourseReport(selection.courseId),
    enabled: !!selection.courseId,
    retry: false,
  });
  const roster = useQuery({
    queryKey: ["teaching", selection.courseId, "learners"],
    queryFn: async () => {
      const rows: Learner[] = [];
      let offset = 0;
      while (true) {
        const r = await listTeachingLearnerReports(selection.courseId, {
          limit: 100,
          offset,
        });
        rows.push(...r.data);
        if (rows.length >= r.meta.total || !r.data.length) return rows;
        offset += r.data.length;
      }
    },
    enabled: report.isSuccess,
    retry: false,
  });
  const m = report.data?.data.metrics;
  const visible = (roster.data || [])
    .filter(
      (r) =>
        (status === "all" || r.enrollmentStatus === status) &&
        r.displayName.toLowerCase().includes(search.toLowerCase()),
    )
    .sort((a, b) =>
      sort === "activity"
        ? b.updatedAt.localeCompare(a.updatedAt)
        : a.displayName.localeCompare(b.displayName),
    );
  const link = (route: string) =>
    `${route}?cohort=${selection.cohortId}&course=${selection.courseId}`;
  return (
    <main className="instructor-workspace max-w-[1450px]">
      <InstructorHeader
        eyebrow="Your teaching portfolio"
        title="My courses"
        description="See course health and the progress each learner has recorded so far."
      >
        <CourseSelection compact selection={selection} />
      </InstructorHeader>
      <section className="academy-card mb-4 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex items-center gap-3">
            <span className="academy-icon h-11 w-11">
              <BookOpenCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold">
                {selection.course?.name || "Select a course"}
              </h2>
              <p className="mt-1 text-xs text-text-muted">
                {report.data?.data.cohort.name || "Course report"}
                {m ? ` · ${m.activeEnrollments} active learners` : ""}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              className="academy-outline h-9 px-3.5 text-xs font-semibold"
              href={link("/instructor/curriculum")}
            >
              Curriculum
            </Link>
            <Link
              className="academy-outline h-9 px-3.5 text-xs font-semibold"
              href={link("/instructor/sessions")}
            >
              Live sessions
            </Link>
            <Link
              className="academy-dark-button h-9 px-3.5 text-xs font-semibold"
              href={link("/instructor/assignments")}
            >
              Assignments
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-2 border-t border-border-default sm:grid-cols-3 lg:grid-cols-6">
          {[
            ["Active learners", m?.activeEnrollments],
            ["Upcoming sessions", m?.upcomingSessions],
            ["Awaiting grading", m?.assignmentSubmissionsAwaitingGrade],
            ["Lab fixes to review", m?.labSubmissionsAwaitingReview],
            ["Open threads", m?.openDiscussions],
            ["Capstones to review", m?.capstonesAwaitingReview],
          ].map(([label, value]) => (
            <div key={label} className="border-r border-border-default p-3.5">
              <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
                {label}
              </p>
              <p className="font-display mt-1.5 text-xl font-bold">
                {value ?? "—"}
              </p>
            </div>
          ))}
        </div>
      </section>
      <section className="mb-4 rounded-xl border border-border-default bg-surface-sage p-4 text-xs leading-relaxed text-text-secondary">
        Recorded evidence, without assumptions. Join records show attendance
        evidence; learners without a record are not automatically marked absent.
      </section>
      <section className="academy-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-default p-4 sm:p-5">
          <div>
            <h2 className="font-display text-base font-bold">
              Learner progress
            </h2>
            <p className="mt-1 text-xs text-text-muted">
              Current enrollment and recorded learning evidence.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Enrollment status"
              className="instructor-input w-auto text-xs"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {[
                "active",
                "pending",
                "suspended",
                "completed",
                "cancelled",
                "disqualified",
                "all",
              ].map((s) => (
                <option key={s} value={s}>
                  {s === "all" ? "All enrollments" : s}
                </option>
              ))}
            </select>
            <label className="relative">
              <Search className="absolute left-2.5 top-3 h-3.5 w-3.5 text-text-muted" />
              <input
                aria-label="Search learner by name"
                className="instructor-input pl-8 text-xs"
                placeholder="Search learner by name"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
            <select
              aria-label="Sort learners"
              className="instructor-input w-auto text-xs"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="name">Sort: learner name</option>
              <option value="activity">Sort: recent activity</option>
            </select>
          </div>
        </div>
        <div className="hidden grid-cols-[minmax(175px,1.2fr)_100px_135px_145px_125px_100px] gap-3 bg-surface-soft px-5 py-3 text-xs font-bold uppercase tracking-wider text-text-muted lg:grid">
          {[
            "Learner",
            "Enrollment",
            "Live sessions",
            "Assignments",
            "Break-It Labs",
            "Capstone",
          ].map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <InstructorRequestState
          error={
            selection.cohorts.error ||
            selection.courses.error ||
            report.error ||
            roster.error
          }
          loading={report.isPending || roster.isPending}
          empty={
            !visible.length ? "No learners match this selection." : undefined
          }
          retry={() => {
            void report.refetch();
            void roster.refetch();
          }}
        >
          {visible.map((r) => (
            <button
              key={r.enrollmentId}
              onClick={() => setActive(r)}
              className="grid w-full gap-3 border-b border-border-default px-5 py-4 text-left text-sm hover:bg-surface-soft sm:grid-cols-3 lg:grid-cols-[minmax(175px,1.2fr)_100px_135px_145px_125px_100px]"
            >
              <b className="font-semibold text-text-primary">{r.displayName}</b>
              <span className="capitalize">{r.enrollmentStatus}</span>
              <span>{r.attendanceRecords} join records</span>
              <span>
                {r.assignmentSubmissions} submitted ·{" "}
                {r.gradedAssignmentSubmissions} graded
              </span>
              <span>
                {r.labSubmissions} submitted · {r.acceptedLabSubmissions}{" "}
                accepted
              </span>
              <span className="capitalize">
                {r.capstoneStatus?.replaceAll("_", " ") || "No capstone"}
              </span>
            </button>
          ))}
        </InstructorRequestState>
        <footer className="flex justify-between border-t border-border-default p-4 text-xs text-text-muted">
          <span>
            {roster.isSuccess
              ? `${visible.length} learners shown`
              : "Learner reports"}
          </span>
          <span>Course report · read only</span>
        </footer>
      </section>
      <Dialog open={!!active} onOpenChange={() => setActive(null)}>
        <DialogContent className="fixed inset-y-0 right-0 max-h-screen max-w-[480px] overflow-y-auto rounded-none bg-surface-card">
          <DialogTitle>{active?.displayName}</DialogTitle>
          <DialogDescription>
            Recorded learner evidence · read only
          </DialogDescription>
          {active && (
            <dl className="mt-5 space-y-4 text-sm">
              {[
                ["Enrollment", active.enrollmentStatus],
                ["Live sessions", `${active.attendanceRecords} join records`],
                [
                  "Assignments",
                  `${active.assignmentSubmissions} submitted · ${active.gradedAssignmentSubmissions} graded · ${active.passedAssignmentSubmissions} passed`,
                ],
                [
                  "Break-It Labs",
                  `${active.labSubmissions} fixes · ${active.acceptedLabSubmissions} accepted`,
                ],
                [
                  "Threads",
                  `${active.discussionThreads} threads · ${active.discussionReplies} replies`,
                ],
                ["Capstone", active.capstoneStatus || "Not submitted"],
                [
                  "Graduation",
                  active.graduated ? "Graduated" : "Not graduated",
                ],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-lg border border-border-default p-4"
                >
                  <dt className="font-bold">{label}</dt>
                  <dd className="mt-2 text-text-secondary">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
