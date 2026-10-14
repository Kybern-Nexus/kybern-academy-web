"use client";
import { useState } from "react";
import Link from "next/link";
import { DocumentPreview } from "@/components/assignments/document-preview";
import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { ArrowUpRight, ClipboardList, Lightbulb } from "lucide-react";
import {
  listCourseAssignments,
  listAssignmentSubmissions,
  getCurriculumContent,
  createAssignment,
  updateAssignment,
  gradeAssignmentSubmission,
  type Assignment,
  type AssignmentDraftRequest,
  type AssignmentSubmissionRosterEntry,
  type CurriculumContent,
  type Cohort,
} from "@/lib/api/academy";
import {
  useTeachingCourse,
  CourseSelection,
  TeachingCourseError,
} from "./course-selection";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { LoadingState } from "@/components/feedback/loading-state";
import { ErrorState } from "@/components/feedback/error-state";

async function allPages<T>(
  read: (offset: number) => Promise<{ data: T[]; meta: { total: number } }>,
) {
  const items: T[] = [];
  let offset = 0;
  for (;;) {
    const page = await read(offset);
    items.push(...page.data);
    offset += page.data.length;
    if (!page.data.length || offset >= page.meta.total) return items;
  }
}
const date = (value: string) =>
  new Date(value).toLocaleString("en-GB", {
    timeZone: "Africa/Lagos",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
function Metric({
  label,
  value,
  note,
}: {
  label: string;
  value: number | string;
  note: string;
}) {
  return (
    <article className="academy-card p-4 sm:p-5">
      <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
        {label}
      </p>
      <p className="font-display mt-2 text-2xl font-bold">{value}</p>
      <p className="mt-1 text-xs text-text-muted">{note}</p>
    </article>
  );
}
export function AssignmentWorkspace({
  grading = false,
}: {
  grading?: boolean;
}) {
  const selection = useTeachingCourse();
  return (
    <main className="instructor-workspace max-w-[1400px]">
      {selection.cohorts.isError || selection.courses.isError ? (
        <TeachingCourseError selection={selection} />
      ) : selection.cohorts.isPending ||
        (selection.cohortId && selection.courses.isPending) ? (
        <LoadingState />
      ) : (
        <CourseWork
          key={selection.courseId}
          grading={grading}
          selection={selection}
        />
      )}
    </main>
  );
}
function CourseWork({
  grading,
  selection,
}: {
  grading: boolean;
  selection: ReturnType<typeof useTeachingCourse>;
}) {
  const cache = useQueryClient();
  const courseId = selection.courseId;
  const assignments = useQuery({
    queryKey: ["teaching", courseId, "assignments"],
    queryFn: () =>
      allPages((offset) =>
        listCourseAssignments(courseId, { limit: 100, offset }),
      ),
    enabled: !!courseId,
  });
  const rows = assignments.data || [];
  const rosters = useQueries({
    queries: rows
      .filter((a) => a.canManage)
      .map((a) => ({
        queryKey: ["teaching", "assignment", a.id, "roster"],
        queryFn: () =>
          allPages((offset) =>
            listAssignmentSubmissions(a.id, { limit: 100, offset }),
          ),
      })),
  });
  const rosterMap = new Map(
    rows.filter((a) => a.canManage).map((a, i) => [a.id, rosters[i]]),
  );
  const rosterLoading = rosters.some((q) => q.isPending);
  const rosterError = rosters.some((q) => q.isError);
  const submissions = rows.flatMap((assignment) =>
    (rosterMap.get(assignment.id)?.data || []).map((submission) => ({
      assignment,
      submission,
    })),
  );
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState(grading ? "pending" : "all");
  const [sort, setSort] = useState("due");
  const [page, setPage] = useState(0);
  const [detail, setDetail] = useState<Assignment | null>(null);
  const [form, setForm] = useState<Assignment | "create" | null>(null);
  const [review, setReview] = useState<(typeof submissions)[number] | null>(
    null,
  );
  const [notice, setNotice] = useState("");
  const curriculum = useQuery({
    queryKey: [
      "teaching",
      "curriculum",
      selection.course?.publishedCurriculumVersionId,
    ],
    queryFn: () =>
      getCurriculumContent(selection.course!.publishedCurriculumVersionId!),
    enabled: !!selection.course?.publishedCurriculumVersionId,
  });
  const waiting = submissions.filter(
    (r) => r.submission.status === "pending",
  ).length;
  const [now] = useState(() => Date.now());
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const countValue = rosterLoading || rosterError ? "—" : waiting;
  const filteredAssignments = rows.filter(
    (a) =>
      (filter === "all" || a.status === filter) &&
      a.title.toLowerCase().includes(search.toLowerCase()),
  );
  const filteredSubmissions = submissions
    .filter(
      ({ assignment: a, submission: s }) =>
        (filter === "all" ||
          (filter === "pending"
            ? s.status === "pending"
            : s.status !== "pending")) &&
        `${s.learner.firstName} ${s.learner.lastName} ${a.title}`
          .toLowerCase()
          .includes(search.toLowerCase()),
    )
    .sort((a, b) =>
      sort === "due"
        ? Date.parse(a.assignment.dueAt) - Date.parse(b.assignment.dueAt)
        : sort === "newest"
          ? Date.parse(b.submission.submittedAt) -
            Date.parse(a.submission.submittedAt)
          : Date.parse(a.submission.submittedAt) -
            Date.parse(b.submission.submittedAt),
    );
  const total = grading
    ? filteredSubmissions.length
    : filteredAssignments.length;
  const pageRows = filteredSubmissions.slice(page * 20, (page + 1) * 20);
  const curriculumContent = (
    curriculum.data && "data" in curriculum.data
      ? (curriculum.data as { data: CurriculumContent }).data
      : curriculum.data
  ) as CurriculumContent | undefined;
  const publishedWeeks = curriculumContent?.weeks ?? [];
  const reload = () => {
    void assignments.refetch();
    rosters.forEach((q) => void q.refetch());
  };
  return (
    <>
      <section className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="academy-eyebrow">
            {grading ? "Learner work" : "Learning activities"}
          </p>
          <h1 className="font-display mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight">
            {grading ? "Grading queue" : "Assignments"}
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            {grading
              ? "Review learner work, give useful feedback, and keep progress moving."
              : "Set meaningful work for each published learning week."}
          </p>
        </div>
        {!grading && (
          <button
            className="academy-dark-button h-9 text-xs sm:text-sm font-medium"
            disabled={!publishedWeeks?.length}
            onClick={() => setForm("create")}
          >
            + Create assignment
          </button>
        )}
      </section>
      {curriculum.isError && (
        <p
          role="alert"
          className="academy-card mb-4 p-3.5 text-xs text-text-muted"
        >
          Published curriculum is unavailable for this account. Creating
          assignments requires teaching access to a published course.{" "}
          <button
            className="academy-link"
            onClick={() => void curriculum.refetch()}
          >
            Try again
          </button>
        </p>
      )}
      {!selection.course?.publishedCurriculumVersionId && (
        <p className="mb-4 text-xs text-text-muted">
          This course needs an approved, published curriculum before assignments
          can be created.
        </p>
      )}
      {notice && (
        <p role="status" className="mb-4 text-xs text-text-sage">
          {notice}
        </p>
      )}
      {grading ? (
        <section className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Metric
            label="Awaiting review"
            value={countValue}
            note="In the selected course"
          />
          <Metric
            label="Due today"
            value={
              rosterLoading || rosterError
                ? "—"
                : submissions.filter(
                    (r) =>
                      r.submission.status === "pending" &&
                      new Date(r.assignment.dueAt).toLocaleDateString("en-GB", {
                        timeZone: "Africa/Lagos",
                      }) ===
                        new Date(now).toLocaleDateString("en-GB", {
                          timeZone: "Africa/Lagos",
                        }),
                  ).length
            }
            note="Assignments with pending reviews"
          />
          <Metric
            label="Reviewed this week"
            value={
              rosterLoading || rosterError
                ? "—"
                : submissions.filter((r) =>
                    r.submission.grades.some(
                      (g) => Date.parse(g.gradedAt) >= monday.getTime(),
                    ),
                  ).length
            }
            note="Submissions with recorded grades"
          />
          <Metric
            label="Needs revision"
            value={
              rosterLoading || rosterError
                ? "—"
                : submissions.filter((r) => r.submission.status === "failed")
                    .length
            }
            note="Below the passing score"
          />
        </section>
      ) : (
        <section className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Metric
            label="Open now"
            value={
              assignments.isPending || assignments.isError
                ? "—"
                : rows.filter((a) => a.status === "open").length
            }
            note="In the selected course"
          />
          <Metric
            label="Scheduled"
            value={
              assignments.isPending || assignments.isError
                ? "—"
                : rows.filter((a) => a.status === "scheduled").length
            }
            note="Upcoming learning activities"
          />
          <Metric
            label="Submissions to grade"
            value={
              assignments.isError || assignments.isPending ? "—" : countValue
            }
            note="Review learner work in the grading queue"
          />
          <Metric
            label="Closed"
            value={
              assignments.isPending || assignments.isError
                ? "—"
                : rows.filter((a) => a.status === "closed").length
            }
            note="Submission window ended"
          />
        </section>
      )}
      {assignments.isError ? (
        <ErrorState onRetry={reload} />
      ) : assignments.isPending && !!courseId ? (
        <LoadingState />
      ) : (
        <section className="academy-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-default px-5 py-4">
            <div>
              <h2 className="font-display text-base font-bold">
                {grading ? "Submissions" : "Course assignments"}
              </h2>
              <p className="mt-1 text-xs text-text-muted">
                {grading
                  ? "Review the latest submission and assign its score."
                  : "Assignments follow the course’s published curriculum."}
              </p>
            </div>
            <input
              type="search"
              aria-label={
                grading ? "Search learner or assignment" : "Search assignments"
              }
              placeholder={
                grading ? "Search learner or assignment" : "Search assignments"
              }
              className="instructor-input max-w-[260px] text-xs sm:text-sm"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
            />
            <CourseSelection selection={selection} compact />
            {grading && (
              <label className="text-xs font-semibold text-text-secondary">
                Sort
                <select
                  className="instructor-input academy-select ml-2 text-xs sm:text-sm"
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value);
                    setPage(0);
                  }}
                >
                  <option value="due">Due soon</option>
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                </select>
              </label>
            )}
          </div>
          <div
            className="flex gap-1 border-b border-border-default px-5 pt-2"
            aria-label={grading ? "Submission status" : "Assignment status"}
          >
            {(grading
              ? ["pending", "reviewed", "all"]
              : ["all", "open", "scheduled", "closed"]
            ).map((f) => (
              <button
                key={f}
                aria-pressed={filter === f}
                className={`border-b-2 px-3 py-2 text-xs font-semibold capitalize transition-colors ${filter === f ? "border-action-primary text-text-accent" : "border-transparent text-text-muted hover:text-text-primary"}`}
                onClick={() => {
                  setFilter(f);
                  setPage(0);
                }}
              >
                {f === "pending"
                  ? "To review"
                  : f === "all" && grading
                    ? "All work"
                    : f}
              </button>
            ))}
          </div>
          {grading ? (
            rosterError ? (
              <ErrorState
                title="Unable to load submission roster"
                onRetry={reload}
              />
            ) : rosterLoading ? (
              <LoadingState />
            ) : (
              <>
                <div className="hidden grid-cols-[minmax(150px,1.1fr)_minmax(180px,1fr)_110px_110px_90px] gap-3 bg-surface-soft px-5 py-2.5 text-xs font-bold uppercase text-text-muted lg:grid">
                  <span>Learner</span>
                  <span>Assignment</span>
                  <span>Submitted</span>
                  <span>Deadline</span>
                  <span className="text-right">Status</span>
                </div>
                {pageRows.map((r) => (
                  <button
                    key={r.submission.id}
                    className="grid w-full gap-3 border-b border-border-default px-5 py-3.5 text-left hover:bg-surface-soft lg:grid-cols-[minmax(150px,1.1fr)_minmax(180px,1fr)_110px_110px_90px] lg:items-center transition-colors"
                    onClick={() => setReview(r)}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-surface-sage text-xs font-bold text-text-sage">
                        {r.submission.learner.firstName[0]}
                        {r.submission.learner.lastName[0]}
                      </span>
                      <span>
                        <b className="block text-sm font-semibold">
                          {`${r.submission.learner.firstName} ${r.submission.learner.lastName}`.trim() ||
                            `Learner ${(r.submission.userId || r.submission.id).slice(0, 8)}`}
                        </b>
                        <small className="text-xs text-text-muted">
                          {selection.course?.name}
                        </small>
                      </span>
                    </span>
                    <span>
                      <b className="block text-sm font-semibold">
                        {r.assignment.title}
                      </b>
                      <small className="text-xs text-text-muted">
                        Revision {r.submission.revisionCount}
                      </small>
                    </span>
                    <span className="text-xs text-text-muted">
                      {date(r.submission.submittedAt)}
                    </span>
                    <span className="text-xs">{date(r.assignment.dueAt)}</span>
                    <span className="text-xs font-semibold capitalize lg:text-right">
                      {r.submission.status === "pending"
                        ? "To review"
                        : r.submission.status}
                      <ArrowUpRight className="ml-1 inline h-3.5 w-3.5 text-text-muted" />
                    </span>
                  </button>
                ))}
              </>
            )
          ) : (
            filteredAssignments.slice(page * 20, (page + 1) * 20).map((a) => {
              const roster = rosterMap.get(a.id);
              const list = roster?.data || [];
              const graded = list.filter((s) => s.status !== "pending").length;
              return (
                <article
                  key={a.id}
                  className="grid gap-4 border-b border-border-default px-5 py-4 md:grid-cols-[minmax(180px,1.4fr)_80px_110px_minmax(120px,1fr)_100px] md:items-center"
                >
                  <button className="text-left" onClick={() => setDetail(a)}>
                    <b className="block text-sm font-bold text-text-primary">
                      {a.title}
                    </b>
                    <small className="mt-1 block text-xs text-text-muted">
                      {publishedWeeks?.find((w) => w.id === a.curriculumWeekId)
                        ?.title || "Published curriculum week"}{" "}
                      · Assignment {a.position}
                    </small>
                  </button>
                  <span className="w-fit rounded-md bg-surface-gold px-2.5 py-1 text-xs font-semibold capitalize text-text-accent">
                    {a.status === "open" ? "Open now" : a.status}
                  </span>
                  <span className="text-xs text-text-secondary font-medium">
                    Due {date(a.dueAt)}
                  </span>
                  <div className="text-xs">
                    {roster?.isError ? (
                      "Roster unavailable"
                    ) : roster?.isPending ? (
                      "Loading roster…"
                    ) : roster ? (
                      <>
                        <div className="flex justify-between gap-2">
                          <span className="font-semibold">
                            {list.length} submissions
                          </span>
                          <span className="text-text-muted">
                            {graded} graded
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 rounded-full bg-surface-soft">
                          <div
                            className="h-1.5 rounded-full bg-text-sage"
                            style={{
                              width: `${list.length ? (graded / list.length) * 100 : 0}%`,
                            }}
                          />
                        </div>
                      </>
                    ) : (
                      "Teaching access required"
                    )}
                  </div>
                  <button
                    className="academy-outline h-9 text-xs sm:text-sm font-medium"
                    onClick={() => setDetail(a)}
                  >
                    View details
                  </button>
                </article>
              );
            })
          )}
          {!total && !rosterLoading && !rosterError && (
            <div className="grid justify-items-center px-6 py-14 text-center">
              <ClipboardList className="h-8 w-8 text-text-muted" />
              <b className="mt-3 text-sm font-bold text-text-primary">
                {grading ? "No submissions found" : "No assignments found"}
              </b>
              <p className="mt-1 text-xs text-text-muted">
                {search
                  ? "Try changing your search or filter."
                  : grading
                    ? "Learner work will appear here when submitted."
                    : "Create an assignment for a published learning week."}
              </p>
            </div>
          )}
          <div className="flex items-center justify-between border-t border-border-default px-5 py-3 text-xs text-text-muted">
            <p>
              {grading && (rosterLoading || rosterError)
                ? "Submission counts unavailable"
                : `Showing ${Math.min(page * 20 + 20, total) - page * 20} of ${total} ${grading ? "submissions" : "assignments"}`}
            </p>
            <div className="flex items-center gap-2">
              <button
                className="instructor-icon-button"
                aria-label="Previous page"
                disabled={!page}
                onClick={() => setPage((p) => p - 1)}
              >
                ‹
              </button>
              <span>
                {page + 1} / {Math.max(1, Math.ceil(total / 20))}
              </span>
              <button
                className="instructor-icon-button"
                aria-label="Next page"
                disabled={(page + 1) * 20 >= total}
                onClick={() => setPage((p) => p + 1)}
              >
                ›
              </button>
            </div>
            <span>All times Africa/Lagos</span>
          </div>
        </section>
      )}
      {grading && (
        <p className="academy-card mt-4 flex gap-3 p-4 text-xs leading-relaxed text-text-muted">
          <Lightbulb className="h-4 w-4 shrink-0 text-text-accent" />
          <span>
            <b className="text-text-primary font-semibold">
              Good feedback is specific and actionable.
            </b>{" "}
            Name one strength, then give the learner a clear next step. Scores
            and feedback become visible when you publish your review.
          </span>
        </p>
      )}
      <Dialog open={!!detail} onOpenChange={() => setDetail(null)}>
        <DialogContent className="max-h-[90vh] max-w-[760px] overflow-y-auto bg-surface-card">
          {detail && (
            <>
              <DialogTitle className="text-lg font-bold">
                {detail.title}
              </DialogTitle>
              <DialogDescription className="text-xs sm:text-sm text-text-muted">
                Learner work and submission settings.
              </DialogDescription>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {[
                  [
                    "Submission window",
                    `${date(detail.opensAt)} – ${date(detail.dueAt)}`,
                  ],
                  [
                    "Scoring",
                    `Pass at ${detail.passingScore} / ${detail.maximumScore}`,
                  ],
                  ["Status", detail.status],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-lg bg-surface-soft p-3.5">
                    <p className="text-xs uppercase font-bold text-text-muted">
                      {label}
                    </p>
                    <b className="mt-1 block text-sm font-semibold">{value}</b>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-xl border border-border-default p-4 sm:p-5">
                <h3 className="text-sm font-bold">Learner instructions</h3>
                <p className="mt-2 whitespace-pre-wrap text-xs sm:text-sm leading-relaxed text-text-secondary">
                  {detail.instructions}
                </p>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border-default p-4 sm:p-5 text-xs sm:text-sm">
                  <b className="text-sm font-semibold">What learners submit</b>
                  <p className="mt-2 text-text-secondary">
                    Repository URL{" "}
                    {detail.repositoryRequired ? "required" : "optional"}
                  </p>
                  <p className="mt-1.5 text-text-secondary">
                    {detail.filesAllowed
                      ? `Up to ${detail.maximumFiles} files`
                      : "File uploads disabled"}
                  </p>
                </div>
                <div className="rounded-xl border border-border-default p-4 sm:p-5 text-xs sm:text-sm">
                  <b className="text-sm font-semibold">Linked curriculum</b>
                  <p className="mt-2 text-text-secondary">
                    {publishedWeeks?.find(
                      (w) => w.id === detail.curriculumWeekId,
                    )?.title || "Published curriculum week"}
                  </p>
                  <Link
                    className="mt-2 inline-block text-text-accent font-medium text-xs sm:text-sm hover:underline"
                    href="/instructor/curriculum"
                  >
                    Open curriculum →
                  </Link>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap justify-end gap-3">
                <Link href="/instructor/grading" className="academy-outline">
                  Open grading queue
                </Link>
                <button
                  className="academy-dark-button"
                  disabled={
                    !detail.canManage ||
                    detail.status !== "scheduled" ||
                    rosterMap.get(detail.id)?.isPending ||
                    rosterMap.get(detail.id)?.isError ||
                    !!rosterMap.get(detail.id)?.data?.length
                  }
                  onClick={() => {
                    setForm(detail);
                    setDetail(null);
                  }}
                >
                  Edit assignment
                </button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
      <Dialog open={!!form} onOpenChange={() => setForm(null)}>
        <DialogContent className="max-h-[94vh] max-w-[760px] overflow-y-auto bg-surface-card">
          {form && (
            <AssignmentForm
              key={form === "create" ? "create" : form.id}
              assignment={form === "create" ? undefined : form}
              courseId={courseId}
              courseName={selection.course?.name || ""}
              curriculum={curriculumContent}
              cohort={selection.cohorts.data?.data.find(
                (c) => c.id === selection.cohortId,
              )}
              onSaved={() => {
                void cache.invalidateQueries({
                  queryKey: ["teaching", courseId, "assignments"],
                });
                setForm(null);
                setNotice("Assignment saved.");
              }}
            />
          )}
        </DialogContent>
      </Dialog>
      <Dialog open={!!review} onOpenChange={() => setReview(null)}>
        <DialogContent className="max-h-[94vh] max-w-[1080px] overflow-y-auto bg-surface-card">
          {review && (
            <ReviewForm
              key={review.submission.id}
              assignment={review.assignment}
              submission={review.submission}
              onSaved={() => {
                void cache.invalidateQueries({
                  queryKey: [
                    "teaching",
                    "assignment",
                    review.assignment.id,
                    "roster",
                  ],
                });
                setReview(null);
                setNotice("Grade published and feedback recorded.");
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
function localDate(value: string) {
  const d = new Date(value);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}
function AssignmentForm({
  assignment,
  courseId,
  courseName,
  curriculum,
  cohort,
  onSaved,
}: {
  assignment?: Assignment;
  courseId: string;
  courseName: string;
  curriculum?: CurriculumContent;
  cohort?: Cohort;
  onSaved: () => void;
}) {
  const weeks = curriculum?.weeks ?? [];
  const [weekId, setWeekId] = useState(
    assignment?.curriculumWeekId || weeks[0]?.id || "",
  );
  const [title, setTitle] = useState(assignment?.title || "");
  const [instructions, setInstructions] = useState(
    assignment?.instructions || "",
  );
  const [opens, setOpens] = useState(
    assignment ? localDate(assignment.opensAt) : "",
  );
  const [due, setDue] = useState(assignment ? localDate(assignment.dueAt) : "");
  const [max, setMax] = useState(assignment?.maximumScore ?? 100);
  const [pass, setPass] = useState(assignment?.passingScore ?? 70);
  const [position, setPosition] = useState(assignment?.position ?? 1);
  const [repo, setRepo] = useState(assignment?.repositoryRequired ?? true);
  const [files, setFiles] = useState(assignment?.filesAllowed ?? false);
  const [limit, setLimit] = useState(assignment?.maximumFiles ?? 5);
  const valid =
    !!weekId &&
    !!title.trim() &&
    !!instructions.trim() &&
    !!opens &&
    !!due &&
    new Date(due) > new Date(opens) &&
    new Date(opens) > new Date() &&
    (!cohort ||
      (new Date(opens) >= new Date(cohort.startsAt) &&
        new Date(due) <= new Date(cohort.endsAt))) &&
    max >= 1 &&
    max <= 1000 &&
    pass >= 0 &&
    pass <= max &&
    (repo || files) &&
    (!files || (limit >= 1 && limit <= 10));
  const save = useMutation({
    mutationFn: () => {
      const payload: AssignmentDraftRequest = {
        position,
        title: title.trim(),
        instructions: instructions.trim(),
        opensAt: new Date(opens).toISOString(),
        dueAt: new Date(due).toISOString(),
        maximumScore: max,
        passingScore: pass,
        repositoryRequired: repo,
        filesAllowed: files,
        maximumFiles: files ? limit : 0,
      };
      return assignment
        ? updateAssignment(assignment.id, {
            ...payload,
            expectedUpdatedAt: assignment.updatedAt,
          })
        : createAssignment(courseId, weekId, payload);
    },
    onSuccess: onSaved,
  });
  return (
    <>
      <DialogTitle>
        {assignment ? "Edit assignment" : "Create assignment"}
      </DialogTitle>
      <DialogDescription>
        Assignments attach to a published curriculum week.
      </DialogDescription>
      <form
        className="mt-5 space-y-4 text-xs sm:text-sm"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) save.mutate();
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label>
            Course
            <input
              className="instructor-input mt-1.5"
              value={courseName}
              readOnly
            />
          </label>
          <label>
            Published curriculum week
            <select
              className="instructor-input academy-select mt-1.5"
              value={weekId}
              disabled={!!assignment}
              onChange={(e) => setWeekId(e.target.value)}
              required
            >
              {!weeks.length && (
                <option value={assignment?.curriculumWeekId || ""}>
                  {assignment
                    ? "Linked published week"
                    : "No published weeks available"}
                </option>
              )}
              {weeks.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.title}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="block">
          Assignment title
          <input
            className="instructor-input mt-1.5"
            required
            maxLength={200}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <label className="block">
          Instructions · clear, learner-facing steps
          <textarea
            className="instructor-input mt-1.5"
            required
            rows={6}
            maxLength={20000}
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
          />
          <small className="block text-right text-text-muted">
            {instructions.length} / 20000
          </small>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label>
            Opens at
            <input
              className="instructor-input mt-1.5"
              required
              type="datetime-local"
              value={opens}
              onChange={(e) => setOpens(e.target.value)}
            />
          </label>
          <label>
            Due at
            <input
              className="instructor-input mt-1.5"
              required
              type="datetime-local"
              value={due}
              onChange={(e) => setDue(e.target.value)}
            />
          </label>
        </div>
        {cohort && (
          <p className="text-text-muted">
            Activities must fit the cohort schedule:{" "}
            {new Date(cohort.startsAt).toLocaleString()}–
            {new Date(cohort.endsAt).toLocaleString()}.
          </p>
        )}
        {cohort &&
          opens &&
          due &&
          (new Date(opens) < new Date(cohort.startsAt) ||
            new Date(due) > new Date(cohort.endsAt)) && (
            <p role="alert" className="text-status-danger">
              Choose opening and due times within the cohort schedule.
            </p>
          )}
        {opens && due && new Date(due) <= new Date(opens) && (
          <p role="alert" className="text-status-danger">
            The due time must be after the opening time.
          </p>
        )}
        {opens && new Date(opens) <= new Date() && (
          <p role="alert" className="text-status-danger">
            Choose a future opening time. Assignments must be saved before they
            open.
          </p>
        )}
        <section className="rounded-xl border border-border-default p-4">
          <h3 className="font-bold">Scoring</h3>
          <p className="mt-1 text-text-muted">
            The outcome is calculated from the passing score.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <label>
              Maximum score
              <input
                className="instructor-input mt-1.5"
                type="number"
                required
                min={1}
                max={1000}
                value={max}
                onChange={(e) => setMax(Number(e.target.value))}
              />
            </label>
            <label>
              Passing score
              <input
                className="instructor-input mt-1.5"
                type="number"
                required
                min={0}
                max={max}
                value={pass}
                onChange={(e) => setPass(Number(e.target.value))}
              />
            </label>
          </div>
          <p className="mt-2 text-xs text-text-muted">
            Pass at {pass} of {max} points.
          </p>
        </section>
        <section className="space-y-3 rounded-xl border border-border-default p-4">
          <h3 className="font-bold">Submission requirements</h3>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={repo}
              onChange={(e) => setRepo(e.target.checked)}
            />
            Require a public repository URL
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={files}
              onChange={(e) => setFiles(e.target.checked)}
            />
            Allow file submissions
          </label>
          {files && (
            <label className="block">
              Maximum files per submission
              <input
                className="instructor-input mt-1.5"
                type="number"
                required
                min={1}
                max={10}
                value={limit}
                onChange={(e) => setLimit(Number(e.target.value))}
              />
            </label>
          )}
          <p className="text-xs text-text-muted">
            File submissions require the Platform media workflow. This Academy
            interface currently supports repository submissions.
          </p>
          {!repo && !files && (
            <p role="alert" className="text-status-danger">
              Require a repository or allow file submissions. Written notes
              alone are not accepted by the Academy service.
            </p>
          )}
        </section>
        <label className="block">
          Order within this week
          <input
            className="instructor-input mt-1.5"
            type="number"
            min={1}
            max={20}
            required
            aria-describedby="assignment-order-help"
            value={position}
            onChange={(e) => setPosition(Number(e.target.value))}
          />
          <span
            id="assignment-order-help"
            className="mt-2 block text-xs text-text-muted"
          >
            1 is the first assignment in this week, 2 is the second, and so on.
            This is not the week number.
          </span>
        </label>
        {save.isError && (
          <p role="alert" className="text-status-danger">
            {save.error instanceof Error
              ? save.error.message
              : "Unable to save this assignment. Check your course access and assignment dates."}{" "}
            Your edits are still here.
          </p>
        )}
        <div className="flex items-center justify-between gap-3 border-t border-border-default pt-4">
          <p className="text-xs text-text-muted">
            Assignments can be edited only before they open and before
            submissions exist.
          </p>
          <button
            className="academy-dark-button"
            disabled={!valid || save.isPending}
          >
            {save.isPending
              ? "Saving…"
              : assignment
                ? "Save changes"
                : "Create assignment"}
          </button>
        </div>
      </form>
    </>
  );
}
function ReviewForm({
  assignment,
  submission,
  onSaved,
}: {
  assignment: Assignment;
  submission: AssignmentSubmissionRosterEntry;
  onSaved: () => void;
}) {
  const revision = submission.revisions.find(
    (r) => r.id === submission.currentRevisionId,
  );
  const grade = submission.grades.find(
    (g) => g.id === submission.currentGradeId,
  );
  const [score, setScore] = useState(grade ? String(grade.score) : "");
  const [feedback, setFeedback] = useState(grade?.feedback || "");
  const valid =
    score !== "" &&
    Number.isInteger(Number(score)) &&
    Number(score) >= 0 &&
    Number(score) <= assignment.maximumScore &&
    !!feedback.trim();
  const save = useMutation({
    mutationFn: () =>
      gradeAssignmentSubmission(submission.id, {
        expectedRevisionId: submission.currentRevisionId,
        expectedCurrentGradeId: submission.currentGradeId || undefined,
        score: Number(score),
        feedback: feedback.trim(),
      }),
    onSuccess: onSaved,
  });
  return (
    <>
      <DialogTitle>{assignment.title}</DialogTitle>
      <DialogDescription>
        Submission from{" "}
        {`${submission.learner.firstName} ${submission.learner.lastName}`.trim() ||
          `Learner ${(submission.userId || submission.id).slice(0, 8)}`}
      </DialogDescription>
      <div className="mt-5 grid gap-5 lg:grid-cols-[1.15fr_.85fr]">
        <section className="lg:border-r lg:border-border-default lg:pr-5">
          <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
            Learner submission
          </p>
          <p className="mt-1 text-xs text-text-muted">
            Submitted {date(submission.submittedAt)}
          </p>
          <div className="mt-4 rounded-xl border border-border-default bg-surface-soft p-4">
            {revision?.repositoryUrl && (
              <a
                className="break-all text-xs font-bold text-text-accent hover:underline"
                href={revision.repositoryUrl}
                target="_blank"
                rel="noreferrer"
              >
                Open repository ↗
              </a>
            )}
            {revision?.files.map((file) => (
              <div key={file.id} className="mt-3">
                <DocumentPreview file={file} submissionId={submission.id} />
              </div>
            ))}
            <div className="mt-4 rounded-lg border border-border-default bg-surface-card p-4">
              <b className="text-xs font-semibold">Learner note</b>
              <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-text-muted">
                {revision?.comment || "No note provided."}
              </p>
            </div>
            <h3 className="mt-4 text-xs font-bold">Assignment brief</h3>
            <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-text-muted">
              {assignment.instructions}
            </p>
          </div>
          <details className="mt-4 rounded-lg border border-border-default p-3 text-xs">
            <summary>
              Previous attempts · {submission.revisionCount} revisions
            </summary>
            {submission.revisions.map((r) => (
              <div
                key={r.id}
                className="mt-3 border-t border-border-default pt-3"
              >
                <b>Revision {r.revisionNumber}</b>
                <p className="mt-1 text-text-muted">{date(r.submittedAt)}</p>
                {r.repositoryUrl && (
                  <a
                    className="mt-1 block text-text-accent"
                    href={r.repositoryUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open repository ↗
                  </a>
                )}
                {r.files.map((file) => (
                  <div key={file.id} className="mt-3">
                    <DocumentPreview file={file} submissionId={submission.id} />
                  </div>
                ))}
                {submission.grades
                  .filter((g) => g.revisionId === r.id)
                  .map((g) => (
                    <p
                      key={g.id}
                      className="mt-2 whitespace-pre-wrap leading-4"
                    >
                      {g.score} / {assignment.maximumScore} · {g.outcome}
                      <br />
                      {g.feedback}
                    </p>
                  ))}
              </div>
            ))}
          </details>
        </section>
        <form
          className="space-y-4 text-xs sm:text-sm"
          onSubmit={(e) => {
            e.preventDefault();
            if (valid) save.mutate();
          }}
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
              Assignment score
            </p>
            <p className="mt-1 text-xs text-text-muted">
              Enter a score for the learner’s latest submission.
            </p>
          </div>
          <section className="rounded-lg border border-border-default p-3">
            <label className="font-bold">
              Score
              <div className="mt-2 flex items-center gap-2">
                <input
                  className="instructor-input w-24"
                  type="number"
                  min={0}
                  max={assignment.maximumScore}
                  required
                  value={score}
                  placeholder="—"
                  onChange={(e) => setScore(e.target.value)}
                />
                <span>/ {assignment.maximumScore}</span>
                <span className="ml-auto rounded bg-surface-gold px-2 py-1 text-xs font-semibold">
                  {score === ""
                    ? "Enter a score"
                    : Number(score) >= assignment.passingScore
                      ? "Pass"
                      : "Below threshold"}
                </span>
              </div>
            </label>
            <p className="mt-2 text-xs text-text-muted">
              Pass at {assignment.passingScore}. The outcome is calculated from
              this assignment’s threshold.
            </p>
          </section>
          <label className="block font-bold">
            Feedback for the learner · required
            <textarea
              className="instructor-input mt-2"
              rows={5}
              required
              maxLength={4000}
              value={feedback}
              placeholder="Tell the learner what worked and what to improve next…"
              onChange={(e) => setFeedback(e.target.value)}
            />
            <small className="mt-1 flex justify-between font-normal text-text-muted">
              <span>Visible after you publish.</span>
              <span>{feedback.length} / 4000</span>
            </small>
          </label>
          {save.isError && (
            <p role="alert" className="text-status-danger">
              Unable to publish this grade. The submission may have changed.
              Close this review and refresh the roster before trying again.
            </p>
          )}
          <div className="border-t border-border-default pt-4">
            <button
              className="academy-dark-button instructor-gold-button"
              disabled={!valid || save.isPending}
            >
              {save.isPending ? "Publishing…" : "Publish grade"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
