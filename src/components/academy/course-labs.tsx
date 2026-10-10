"use client";
import { useState } from "react";
import { LabCard } from "@/components/academy/lab-card";
import { LabInvestigation } from "@/components/academy/lab-investigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  useEnrollments,
  QueryState,
  NoEnrollments,
} from "@/components/academy/workspace";
import {
  listCourseLabs,
  getMyLabSubmission,
  submitLabFix,
  type BreakItLab,
} from "@/lib/api/academy";
import { isKybernApiError } from "@/lib/errors";
import { formatDate } from "@/lib/format";
import { CheckCircle2 } from "lucide-react";
export function CourseLabs({
  onDetailChange,
}: {
  onDetailChange?: (open: boolean) => void;
}) {
  const cache = useQueryClient(),
    enrollments = useEnrollments();
  const [courseId, setCourseId] = useState("");
  const [selected, setSelected] = useState<BreakItLab | null>(null);
  const [fix, setFix] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const items = enrollments.data?.data.enrollments ?? [];
  const enrollment =
    items.find((e) => e.courseId === courseId) ??
    items.find((e) => e.status === "active") ??
    items[0];
  const labs = useQuery({
    queryKey: ["course", enrollment?.courseId, "labs"],
    queryFn: () => listCourseLabs(enrollment!.courseId),
    enabled: !!enrollment,
  });
  const submission = useQuery({
    queryKey: ["lab", selected?.id, "submission", "me"],
    queryFn: async () => {
      try {
        return await getMyLabSubmission(selected!.id);
      } catch (error) {
        if (isKybernApiError(error) && error.status === 404) return null;
        throw error;
      }
    },
    enabled: !!selected,
  });
  const submit = useMutation({
    mutationFn: () => submitLabFix(selected!.id, { proposedFix: fix.trim() }),
    onSuccess: () => {
      void cache.invalidateQueries({
        queryKey: ["lab", selected?.id, "submission", "me"],
      });
    },
  });
  const review = submission.data?.data?.reviews.find(
    (r) => r.id === submission.data?.data?.currentReviewId,
  );
  const published = labs.data?.data ?? [];
  const filtered = published.filter(
    (l) =>
      (filter === "all" || l.phase === filter) &&
      l.title.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <section id="scenarios" className="mt-6 space-y-5">
      <QueryState
        pending={enrollments.isLoading}
        error={enrollments.error}
        retry={() => {
          void enrollments.refetch();
        }}
      >
        {!items.length || !enrollment ? (
          <NoEnrollments />
        ) : selected ? (
          <>
            <button
              className="academy-link"
              onClick={() => {
                setSelected(null);
                onDetailChange?.(false);
                submit.reset();
              }}
            >
              ← All Break-It Labs
            </button>
            <LabInvestigation
              lab={selected}
              subtitle={`${enrollment.course.name} · ${enrollment.cohort.name}`}
              aside={
                <>
                  <section className="academy-card p-4">
                    <div className="flex justify-between text-[7px] font-bold uppercase">
                      <span className="text-text-muted">Incident status</span>
                      <span className="text-text-accent">{selected.phase}</span>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      {[
                        ["Opens", selected.opensAt],
                        ["Closes", selected.closesAt],
                      ].map(([label, date]) => (
                        <div
                          key={label}
                          className="rounded-lg bg-surface-soft p-2.5"
                        >
                          <span className="text-[7px] text-text-muted">
                            {label}
                          </span>
                          <b className="mt-1 block text-[9px]">
                            {formatDate(date)}
                          </b>
                        </div>
                      ))}
                    </div>
                  </section>
                  <section className="academy-card p-4">
                    <h2 className="font-display text-[10px] font-bold">
                      Submit a repair
                    </h2>
                    <p className="mt-1 text-[8px] leading-4 text-text-muted">
                      Share your root-cause analysis and patch for review.
                    </p>
                    {submit.isSuccess ? (
                      <div
                        role="status"
                        className="mt-4 rounded-lg bg-surface-sage p-3"
                      >
                        <CheckCircle2 className="h-4 w-4 text-text-sage" />
                        <b className="mt-2 block text-[9px]">
                          Patch queued for review
                        </b>
                        <button
                          className="academy-link mt-3"
                          onClick={() => submit.reset()}
                        >
                          Submit another revision
                        </button>
                      </div>
                    ) : (
                      <form
                        className="mt-4 space-y-3"
                        onSubmit={(e) => {
                          e.preventDefault();
                          submit.mutate();
                        }}
                      >
                        <label className="block text-[8px] font-semibold">
                          Your proposed fix · Required
                          <textarea
                            required
                            rows={9}
                            value={fix}
                            onChange={(e) => setFix(e.target.value)}
                            className="mt-1.5 w-full rounded-lg border border-border-default bg-surface-soft p-2.5 font-mono text-[8px] leading-4"
                          />
                        </label>
                        <p className="text-[7px] leading-4 text-text-muted">
                          Explain the root cause and include the corrected
                          configuration or code.
                        </p>
                        <button
                          disabled={
                            submit.isPending ||
                            selected.phase !== "open" ||
                            enrollment.status !== "active" ||
                            !fix.trim()
                          }
                          className="academy-button w-full"
                          type="submit"
                        >
                          {submit.isPending
                            ? "Submitting…"
                            : "Submit fix for review"}
                        </button>
                        {selected.phase !== "open" && (
                          <p className="text-[8px] text-text-muted">
                            This lab is not accepting fixes.
                          </p>
                        )}
                        {enrollment.status !== "active" && (
                          <p className="text-[8px] text-text-muted">
                            An active enrollment is required to submit fixes.
                          </p>
                        )}
                        {submit.isError && (
                          <p
                            role="alert"
                            className="text-[8px] text-status-danger"
                          >
                            {submit.error.message}
                          </p>
                        )}
                      </form>
                    )}
                  </section>
                  <section className="academy-card bg-surface-soft p-4">
                    <h3 className="text-[8px] font-bold uppercase">
                      Lab rules
                    </h3>
                    <p className="mt-2 text-[7px] leading-4 text-text-secondary">
                      Submit a revision to update your fix. Keep reviews
                      constructive and focused on the code.
                    </p>
                  </section>
                </>
              }
            >
              <section className="academy-card p-5">
                <p className="academy-eyebrow">Your repair history</p>
                <h2 className="font-display mt-1 text-[13px] font-bold">
                  Submission & review
                </h2>
                <QueryState
                  pending={submission.isLoading}
                  error={submission.error}
                  retry={() => {
                    void submission.refetch();
                  }}
                >
                  {submission.data?.data ? (
                    <>
                      <p className="mt-3 text-[8px] text-text-muted">
                        {submission.data.data.status} ·{" "}
                        {submission.data.data.revisionCount} revisions
                      </p>
                      {review && (
                        <p className="mt-2 whitespace-pre-wrap text-[9px] leading-5 text-text-secondary">
                          {review.feedback}
                        </p>
                      )}
                      {submission.data.data.revisions.map((r) => (
                        <details className="mt-3 text-[9px]" key={r.id}>
                          <summary className="cursor-pointer">
                            Revision {r.revisionNumber} ·{" "}
                            {formatDate(r.submittedAt)}
                          </summary>
                          <pre className="mt-2 overflow-auto whitespace-pre-wrap rounded-lg bg-surface-soft p-3 text-[8px] leading-4">
                            {r.proposedFix}
                          </pre>
                        </details>
                      ))}
                    </>
                  ) : (
                    <p className="mt-3 text-[8px] text-text-muted">
                      You haven’t submitted a repair yet.
                    </p>
                  )}
                </QueryState>
              </section>
            </LabInvestigation>
          </>
        ) : (
          <>
            <header className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="academy-eyebrow">Your incident board</p>
                <h1 className="font-display mt-2 text-[26px] font-bold tracking-[-.05em]">
                  Break-It Labs.
                </h1>
                <p className="mt-1.5 text-[10px] text-text-secondary">
                  Choose a system to investigate.
                </p>
              </div>
              <select
                className="academy-outline max-w-full"
                aria-label="Course"
                value={enrollment.courseId}
                onChange={(e) => setCourseId(e.target.value)}
              >
                {items.map((e) => (
                  <option key={e.id} value={e.courseId}>
                    {e.course.name}
                  </option>
                ))}
              </select>
            </header>
            <div className="flex flex-wrap gap-2">
              {["all", "open", "closed", "archived"].map((phase) => (
                <button
                  className="academy-filter capitalize"
                  aria-pressed={filter === phase}
                  key={phase}
                  onClick={() => setFilter(phase)}
                >
                  {phase === "all" ? "All labs" : phase}
                </button>
              ))}
              <input
                className="academy-input ml-auto !w-auto"
                aria-label="Search labs"
                placeholder="Search scenarios…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <QueryState
              pending={labs.isLoading}
              error={labs.error}
              retry={() => {
                void labs.refetch();
              }}
            >
              <div className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-3">
                {filtered.map((l) => (
                  <LabCard
                    key={l.id}
                    lab={l}
                    onInspect={() => {
                      setSelected(l);
                      onDetailChange?.(true);
                      setFix("");
                      submit.reset();
                    }}
                  />
                ))}
              </div>
              {!filtered.length && (
                <p className="academy-card p-8 text-center text-[10px] text-text-muted">
                  No labs in this view yet.
                </p>
              )}
            </QueryState>
          </>
        )}
      </QueryState>
    </section>
  );
}
