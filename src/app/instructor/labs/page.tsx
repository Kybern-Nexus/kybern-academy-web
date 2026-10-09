"use client";
import { useState } from "react";
import Link from "next/link";
import {
  useQuery,
  useQueries,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { Plus, Eye, Search, Trophy, Globe2, LockKeyhole } from "lucide-react";
import {
  listCourseLabs,
  listLabSubmissions,
  createLab,
  updateLab,
  publishLab,
  archiveLab,
  reviewLabSubmission,
  selectLabWinner,
  type BreakItLab,
  type LabSubmissionRosterEntry,
} from "@/lib/api/academy";
import {
  CourseSelection,
  useTeachingCourse,
} from "@/components/instructor/course-selection";
import {
  InstructorHeader,
  InstructorMetric,
  InstructorRequestState,
  instructorTime,
} from "@/components/instructor/workspace-parts";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import type { components } from "@/lib/api/schema";
const blank = {
  title: "",
  scenario: "",
  brokenArtifact: "",
  officialSolution: "",
  opensAt: "",
  closesAt: "",
};
const localDate = (value: string) => {
  const d = new Date(value);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
};
export default function InstructorLabsPage() {
  const selection = useTeachingCourse(),
    qc = useQueryClient();
  const [search, setSearch] = useState(""),
    [phase, setPhase] = useState("all"),
    [activeId, setActiveId] = useState("");
  const [form, setForm] = useState<typeof blank | null>(null),
    [editing, setEditing] = useState<BreakItLab | null>(null);
  const [review, setReview] = useState<LabSubmissionRosterEntry | null>(null),
    [winner, setWinner] = useState<LabSubmissionRosterEntry | null>(null);
  const [feedback, setFeedback] = useState(""),
    [citation, setCitation] = useState(""),
    [message, setMessage] = useState("");
  const [confirmation, setConfirmation] = useState<{
    id: string;
    action: "publish" | "archive";
  } | null>(null);
  const labs = useQuery({
    queryKey: ["teaching", selection.courseId, "labs"],
    queryFn: async () => {
      const rows: BreakItLab[] = [];
      let offset = 0;
      while (true) {
        const r = await listCourseLabs(selection.courseId, {
          limit: 100,
          offset,
        });
        rows.push(...r.data);
        if (rows.length >= r.meta.total || !r.data.length) return rows;
        offset += r.data.length;
      }
    },
    enabled: !!selection.courseId,
    retry: false,
  });
  const rosters = useQueries({
    queries: (labs.data || []).map((lab) => ({
      queryKey: ["teaching", "lab", lab.id, "submissions"],
      queryFn: async () => {
        const rows: LabSubmissionRosterEntry[] = [];
        let offset = 0;
        while (true) {
          const r = await listLabSubmissions(lab.id, { limit: 100, offset });
          rows.push(...r.data);
          if (rows.length >= r.meta.total || !r.data.length)
            return { ...r, data: rows };
          offset += r.data.length;
        }
      },
      retry: false,
    })),
  });
  const active = labs.data?.find((l) => l.id === activeId),
    roster = rosters[(labs.data || []).findIndex((l) => l.id === activeId)];
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: ["teaching"] });
  };
  const save = useMutation({
    mutationFn: async () => {
      if (!form) throw new Error("Complete the lab details.");
      const opens = new Date(form.opensAt),
        closes = new Date(form.closesAt);
      if (
        !Number.isFinite(opens.getTime()) ||
        !Number.isFinite(closes.getTime()) ||
        closes <= opens
      )
        throw new Error("Choose a closing time after the opening time.");
      const body: components["schemas"]["LabDraftRequest"] = {
        ...form,
        title: form.title.trim(),
        scenario: form.scenario.trim(),
        brokenArtifact: form.brokenArtifact.trim(),
        officialSolution: form.officialSolution.trim(),
        opensAt: opens.toISOString(),
        closesAt: closes.toISOString(),
      };
      return editing
        ? updateLab(editing.id, {
            ...body,
            expectedUpdatedAt: editing.updatedAt,
          })
        : createLab(selection.courseId, body);
    },
    onSuccess: () => {
      setForm(null);
      setMessage("Lab draft saved.");
      refresh();
    },
  });
  const lifecycle = useMutation({
    mutationFn: () =>
      confirmation!.action === "publish"
        ? publishLab(confirmation!.id)
        : archiveLab(confirmation!.id),
    onSuccess: () => {
      setConfirmation(null);
      setActiveId("");
      setMessage("Lab updated.");
      refresh();
    },
  });
  const recordReview = useMutation({
    mutationFn: (decision: "accepted" | "changes_requested") =>
      reviewLabSubmission(review!.id, {
        expectedRevisionId: review!.currentRevisionId,
        ...(review!.currentReviewId
          ? { expectedCurrentReviewId: review!.currentReviewId }
          : {}),
        decision,
        feedback: feedback.trim(),
      }),
    onSuccess: () => {
      setReview(null);
      setFeedback("");
      setMessage("Review saved.");
      refresh();
    },
  });
  const recordWinner = useMutation({
    mutationFn: () =>
      selectLabWinner(winner!.id, { citation: citation.trim() }),
    onSuccess: () => {
      setWinner(null);
      setCitation("");
      setMessage("Showcase winner selected.");
      refresh();
    },
  });
  const visible = (labs.data || []).filter(
    (l) =>
      (phase === "all" ||
        (phase === "active"
          ? ["scheduled", "open"].includes(l.phase)
          : l.phase === phase)) &&
      l.title.toLowerCase().includes(search.toLowerCase()),
  );
  const totalReview = rosters.every((r) => r.isSuccess)
    ? rosters.reduce(
        (n, r) =>
          n + (r.data?.data.filter((s) => s.status === "pending").length || 0),
        0,
      )
    : "—";
  const error =
    selection.cohorts.error || selection.courses.error || labs.error;
  return (
    <main className="instructor-workspace max-w-[1400px]">
      <InstructorHeader
        eyebrow="Hands-on practice"
        title="Break-It Labs"
        description="Give learners a safe system to diagnose, repair, and explain."
      >
        <button
          className="academy-dark-button h-9"
          disabled={!selection.courseId || !!error || labs.isPending}
          onClick={() => {
            setEditing(null);
            setForm({ ...blank });
            save.reset();
          }}
        >
          <Plus className="h-3.5 w-3.5" />
          Create a lab
        </button>
      </InstructorHeader>
      {message && (
        <p role="status" className="mb-4 text-xs text-text-sage">
          {message}
        </p>
      )}
      <section className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <InstructorMetric
          label="Open challenges"
          value={
            labs.isSuccess
              ? labs.data.filter((l) => l.phase === "open").length
              : "—"
          }
          detail="Learners can submit a fix"
        />
        <InstructorMetric
          label="Awaiting review"
          value={labs.isSuccess ? totalReview : "—"}
          detail="Review learner submissions"
        />
        <InstructorMetric
          label="Closed showcases"
          value={
            labs.isSuccess
              ? labs.data.filter((l) =>
                  ["closed", "archived"].includes(l.phase),
                ).length
              : "—"
          }
          detail="Publicly readable labs"
        />
        <InstructorMetric
          label="Winners to select"
          value={
            labs.isSuccess && rosters.every((r) => r.isSuccess)
              ? labs.data.filter(
                  (l, i) =>
                    l.phase === "closed" &&
                    !rosters[i].data?.data.some((s) => s.winner) &&
                    rosters[i].data?.data.some((s) => s.status === "accepted"),
                ).length
              : "—"
          }
          detail="Accepted work from closed labs"
        />
      </section>
      <section className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-border-default bg-surface-sage p-4 sm:p-5">
        <span className="academy-icon bg-surface-card text-text-sage">
          <Eye className="h-4 w-4" />
        </span>
        <div className="flex-1">
          <b className="text-sm font-semibold">Public showcase, by design</b>
          <p className="mt-1 text-xs leading-relaxed text-text-secondary">
            Only closed labs and the solutions you select as winners appear
            publicly. Active challenges, learner submissions, and draft
            solutions stay private.
          </p>
        </div>
        <Link href="/labs" className="text-xs font-bold text-text-sage">
          Preview public Labs ↗
        </Link>
      </section>
      <section className="academy-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-default p-4 sm:p-5">
          <div>
            <h2 className="font-display text-base font-bold">
              Your course labs
            </h2>
            <p className="mt-1 text-xs text-text-muted">
              Draft, schedule, review learner fixes, and close the loop.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="relative">
              <Search className="absolute left-2.5 top-3 h-3.5 w-3.5 text-text-muted" />
              <input
                aria-label="Search labs"
                className="instructor-input max-w-[170px] pl-8 text-xs"
                placeholder="Search labs"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
            <CourseSelection
              selection={selection}
              compact
              beforeChange={() => {
                setActiveId("");
                return true;
              }}
            />
          </div>
        </div>
        <div
          className="flex flex-wrap gap-1 border-b border-border-default px-4 pt-2"
          aria-label="Filter labs"
        >
          {[
            ["all", "All labs"],
            ["draft", "Drafts"],
            ["active", "Scheduled & open"],
            ["closed", "Closed"],
          ].map(([key, label]) => (
            <button
              key={key}
              aria-pressed={phase === key}
              onClick={() => setPhase(key)}
              className={`border-b-2 px-3.5 py-2 text-xs font-bold ${phase === key ? "border-action-primary" : "border-transparent text-text-secondary"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <InstructorRequestState
          error={error}
          loading={
            selection.cohorts.isPending ||
            selection.courses.isPending ||
            labs.isPending
          }
          empty={!visible.length ? "No labs match this selection." : undefined}
          retry={() => {
            void labs.refetch();
            void selection.cohorts.refetch();
            void selection.courses.refetch();
          }}
        >
          {visible.map((lab) => {
            const result =
              rosters[(labs.data || []).findIndex((l) => l.id === lab.id)];
            const received = result?.isSuccess ? result.data.data.length : "—";
            const pending = result?.isSuccess
              ? result.data.data.filter((s) => s.status === "pending").length
              : "—";
            const publicLab =
              lab.phase === "closed" || lab.phase === "archived";
            return (
              <article
                key={lab.id}
                className="grid items-center gap-3 border-b border-border-default px-4 py-4 last:border-0 hover:bg-surface-soft md:grid-cols-[minmax(200px,1.2fr)_150px_130px_minmax(100px,.8fr)_110px] md:px-5"
              >
                <button
                  className="min-w-0 text-left"
                  onClick={() => setActiveId(lab.id)}
                >
                  <span className="flex items-center gap-2">
                    <b className="truncate text-sm font-semibold">
                      {lab.title}
                    </b>
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs font-bold capitalize ${publicLab ? "bg-surface-sage text-text-sage" : lab.phase === "scheduled" ? "bg-surface-gold text-text-accent" : "bg-surface-soft text-text-secondary"}`}
                    >
                      {lab.phase}
                      {publicLab ? " · public" : ""}
                    </span>
                  </span>
                  <span className="mt-1 block text-xs text-text-muted">
                    {selection.course?.name}
                  </span>
                </button>
                <span className="text-xs text-text-secondary">
                  {lab.phase === "draft"
                    ? "Not published"
                    : publicLab
                      ? `Closed ${instructorTime(lab.closesAt)}`
                      : `${instructorTime(lab.opensAt)} – ${instructorTime(lab.closesAt)}`}
                </span>
                <span className="text-xs">
                  <b className="font-semibold">{received} received</b>
                  <small className="ml-1 text-xs text-text-muted">
                    {pending} to review
                  </small>
                </span>
                <span className="flex items-center gap-1.5 text-xs text-text-muted">
                  {publicLab ? (
                    <Globe2 className="h-3.5 w-3.5 text-text-sage" />
                  ) : (
                    <LockKeyhole className="h-3.5 w-3.5" />
                  )}
                  {publicLab ? "Public showcase" : "Private until close"}
                </span>
                <button
                  className="academy-outline h-9 px-3.5 text-xs font-semibold"
                  onClick={() => setActiveId(lab.id)}
                >
                  Manage ↗
                </button>
              </article>
            );
          })}
        </InstructorRequestState>
        <footer className="flex justify-between border-t border-border-default px-4 py-3.5 text-xs text-text-muted">
          <span>
            {labs.isSuccess ? `${visible.length} labs shown` : "Course labs"}
          </span>
          <span>All times Africa/Lagos</span>
        </footer>
      </section>
      <Dialog open={!!active} onOpenChange={() => setActiveId("")}>
        <DialogContent className="max-h-[90vh] max-w-[1000px] overflow-y-auto bg-surface-card">
          <DialogTitle>{active?.title}</DialogTitle>
          <DialogDescription>
            {active?.phase} · {active && instructorTime(active.closesAt)}
          </DialogDescription>
          {active && (
            <>
              <div className="mt-4 flex flex-wrap gap-2">
                {active.phase === "draft" && (
                  <>
                    <button
                      className="academy-outline"
                      onClick={() => {
                        setEditing(active);
                        setForm({
                          title: active.title,
                          scenario: active.scenario,
                          brokenArtifact: active.brokenArtifact,
                          officialSolution: active.officialSolution || "",
                          opensAt: localDate(active.opensAt),
                          closesAt: localDate(active.closesAt),
                        });
                        setActiveId("");
                        save.reset();
                      }}
                    >
                      Edit draft
                    </button>
                    <button
                      className="academy-dark-button"
                      onClick={() => {
                        setConfirmation({ id: active.id, action: "publish" });
                        setActiveId("");
                      }}
                    >
                      Publish lab
                    </button>
                  </>
                )}
                {active.phase === "closed" && (
                  <button
                    className="academy-outline"
                    onClick={() => {
                      setConfirmation({ id: active.id, action: "archive" });
                      setActiveId("");
                    }}
                  >
                    Archive lab
                  </button>
                )}
              </div>
              <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_300px]">
                <div>
                  <h3 className="text-sm font-bold">Scenario</h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">
                    {active.scenario}
                  </p>
                  <h3 className="mt-4 text-sm font-bold">Broken artifact</h3>
                  <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap rounded-lg bg-surface-soft p-3 text-xs font-mono">
                    {active.brokenArtifact}
                  </pre>
                </div>
                <div className="rounded-xl bg-surface-sage p-4 sm:p-5">
                  <h3 className="text-sm font-bold text-text-sage">
                    Official solution · instructor only
                  </h3>
                  <pre className="mt-2 whitespace-pre-wrap text-xs font-mono leading-relaxed">
                    {active.officialSolution ||
                      "The API has not returned the official solution."}
                  </pre>
                </div>
              </div>
              <h3 className="mt-5 text-base font-bold">Learner submissions</h3>
              <InstructorRequestState
                error={roster?.error}
                loading={roster?.isPending}
                empty={
                  roster?.isSuccess && !roster.data.data.length
                    ? "No submissions yet."
                    : undefined
                }
                retry={() => void roster?.refetch()}
              >
                {roster?.data?.data.map((s) => (
                  <div
                    key={s.id}
                    className="flex flex-wrap items-center gap-3 border-b border-border-default py-3.5 text-sm"
                  >
                    <div className="flex-1">
                      <b className="font-semibold text-text-primary">
                        {s.student.firstName} {s.student.lastName}
                      </b>
                      <p className="mt-1 text-xs text-text-muted">
                        Revision {s.revisionCount} ·{" "}
                        {instructorTime(s.submittedAt)}
                      </p>
                    </div>
                    <span className="capitalize text-xs font-medium">
                      {s.status.replaceAll("_", " ")}
                    </span>
                    <button
                      className="academy-outline h-8 px-3 text-xs font-semibold"
                      onClick={() => {
                        setReview(s);
                        setFeedback("");
                        recordReview.reset();
                        setActiveId("");
                      }}
                    >
                      Review fix
                    </button>
                    {active.phase === "closed" &&
                      s.status === "accepted" &&
                      !s.winner && (
                        <button
                          className="academy-outline h-7 text-text-accent"
                          onClick={() => {
                            setWinner(s);
                            setCitation("");
                            recordWinner.reset();
                            setActiveId("");
                          }}
                        >
                          Select winner
                        </button>
                      )}
                    {s.winner && (
                      <span className="flex items-center gap-1 text-text-accent">
                        <Trophy className="h-3 w-3" />
                        Showcase winner
                      </span>
                    )}
                  </div>
                ))}
              </InstructorRequestState>
            </>
          )}
        </DialogContent>
      </Dialog>
      <Dialog open={!!form} onOpenChange={() => setForm(null)}>
        <DialogContent className="max-h-[90vh] max-w-[760px] overflow-y-auto bg-surface-card">
          <DialogTitle>
            {editing ? "Edit lab draft" : "Create a lab draft"}
          </DialogTitle>
          <DialogDescription>
            Publishing freezes the challenge content. Times use your browser’s
            local timezone.
          </DialogDescription>
          {form && (
            <form
              className="mt-4 space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                save.mutate();
              }}
            >
              {(
                [
                  ["title", "Lab title", 200],
                  ["scenario", "Scenario", 30000],
                  ["brokenArtifact", "Broken artifact", 100000],
                  [
                    "officialSolution",
                    "Official solution · private until close",
                    100000,
                  ],
                ] as const
              ).map(([key, label, max]) => (
                <label
                  key={key}
                  className="block text-xs font-semibold text-text-secondary"
                >
                  {label}
                  {key === "title" ? (
                    <input
                      required
                      maxLength={max}
                      className="instructor-input mt-1.5 text-xs"
                      value={form[key]}
                      onChange={(e) =>
                        setForm({ ...form, [key]: e.target.value })
                      }
                    />
                  ) : (
                    <textarea
                      required
                      maxLength={max}
                      rows={4}
                      className="instructor-input mt-1.5 text-xs"
                      value={form[key]}
                      onChange={(e) =>
                        setForm({ ...form, [key]: e.target.value })
                      }
                    />
                  )}
                </label>
              ))}
              <div className="grid gap-3 sm:grid-cols-2">
                {(["opensAt", "closesAt"] as const).map((key) => (
                  <label
                    key={key}
                    className="text-xs font-semibold text-text-secondary"
                  >
                    {key === "opensAt" ? "Opens" : "Closes"}
                    <input
                      type="datetime-local"
                      required
                      className="instructor-input mt-1.5 text-xs"
                      value={form[key]}
                      onChange={(e) =>
                        setForm({ ...form, [key]: e.target.value })
                      }
                    />
                  </label>
                ))}
              </div>
              {save.error && (
                <p role="alert" className="text-xs text-status-danger">
                  {save.error.message}
                </p>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  className="academy-outline h-9 px-3.5 text-xs font-semibold"
                  onClick={() => setForm(null)}
                >
                  Cancel
                </button>
                <button
                  disabled={save.isPending}
                  className="academy-dark-button h-9 px-4 text-xs font-semibold"
                >
                  {save.isPending ? "Saving…" : "Save lab draft"}
                </button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
      <Dialog open={!!review} onOpenChange={() => setReview(null)}>
        <DialogContent className="max-h-[90vh] max-w-[760px] overflow-y-auto bg-surface-card">
          <DialogTitle>Review learner fix</DialogTitle>
          <DialogDescription>
            {review?.student.firstName} {review?.student.lastName} · Revision{" "}
            {review?.revisionCount}
          </DialogDescription>
          <pre className="my-4 max-h-64 overflow-auto whitespace-pre-wrap rounded-lg bg-surface-soft p-4 text-xs font-mono">
            {
              review?.revisions.find((r) => r.id === review.currentRevisionId)
                ?.proposedFix
            }
          </pre>
          {review?.reviews.map((r) => (
            <p key={r.id} className="mb-2 text-xs text-text-secondary">
              {r.decision.replaceAll("_", " ")} · {r.feedback}
            </p>
          ))}
          <label className="text-xs font-semibold text-text-secondary">
            Feedback
            <textarea
              maxLength={4000}
              rows={4}
              className="instructor-input mt-1.5 text-xs"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
            />
          </label>
          {review?.currentReviewId && (
            <p className="mt-2 text-xs text-text-muted">
              Saving appends a correction to the current review.
            </p>
          )}
          {recordReview.error && (
            <p role="alert" className="mt-2 text-xs text-status-danger">
              {recordReview.error.message}
            </p>
          )}
          <div className="mt-4 flex justify-end gap-2">
            <button
              className="academy-outline h-9 px-3.5 text-xs font-semibold"
              disabled={!feedback.trim() || recordReview.isPending}
              onClick={() => recordReview.mutate("changes_requested")}
            >
              Request changes
            </button>
            <button
              className="academy-dark-button instructor-gold-button h-9 px-4 text-xs font-semibold"
              disabled={!feedback.trim() || recordReview.isPending}
              onClick={() => recordReview.mutate("accepted")}
            >
              Accept fix
            </button>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={!!winner} onOpenChange={() => setWinner(null)}>
        <DialogContent className="bg-surface-card">
          <DialogTitle>Select showcase winner</DialogTitle>
          <DialogDescription>
            The accepted fix and your citation will be publicly visible.
          </DialogDescription>
          <label className="mt-4 block text-xs font-semibold text-text-secondary">
            Public citation
            <textarea
              maxLength={500}
              rows={4}
              className="instructor-input mt-1.5 text-xs"
              value={citation}
              onChange={(e) => setCitation(e.target.value)}
            />
          </label>
          {recordWinner.error && (
            <p role="alert" className="text-xs text-status-danger">
              {recordWinner.error.message}
            </p>
          )}
          <button
            className="academy-dark-button mt-4 h-9 px-4 text-xs font-semibold"
            disabled={!citation.trim() || recordWinner.isPending}
            onClick={() => recordWinner.mutate()}
          >
            Confirm winner
          </button>
        </DialogContent>
      </Dialog>
      <Dialog open={!!confirmation} onOpenChange={() => setConfirmation(null)}>
        <DialogContent className="bg-surface-card">
          <DialogTitle>
            {confirmation?.action === "publish"
              ? "Publish and freeze this lab?"
              : "Archive this closed lab?"}
          </DialogTitle>
          <DialogDescription>
            {confirmation?.action === "publish"
              ? "Published challenge content cannot be edited."
              : "Submissions, reviews, and the public showcase will be retained."}
          </DialogDescription>
          {lifecycle.error && (
            <p role="alert" className="text-status-danger">
              {lifecycle.error.message}
            </p>
          )}
          <div className="mt-4 flex gap-2">
            <button
              className="academy-outline"
              onClick={() => setConfirmation(null)}
            >
              Cancel
            </button>
            <button
              className="academy-dark-button"
              disabled={lifecycle.isPending}
              onClick={() => lifecycle.mutate()}
            >
              Confirm {confirmation?.action}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
