"use client";

import React, { useState, useCallback } from "react";
import Link from "next/link";
import {
  AttachmentComposer,
  type AttachmentState,
} from "@/components/assignments/attachment-composer";
import { DocumentPreview } from "@/components/assignments/document-preview";
import { ErrorState } from "@/components/feedback/error-state";
import {
  useQuery,
  useQueries,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import {
  listMyEnrollments,
  listCourseAssignments,
  getMyAssignmentSubmission,
  submitAssignment,
  type Assignment,
  type LearnerEnrollment,
  type SubmitAssignmentRequest,
} from "@/lib/api/academy";
import { Field, Label, Input } from "@/components/ui/field";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { isKybernApiError } from "@/lib/errors";
import { formatDate } from "@/lib/format";

async function loadSubmission(id: string) {
  try {
    return await getMyAssignmentSubmission(id);
  } catch (error) {
    if (isKybernApiError(error) && error.status === 404) return null;
    throw error;
  }
}

export default function LearnerAssignmentsPage() {
  const queryClient = useQueryClient();
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();

  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [selectedAssignment, setSelectedAssignment] =
    useState<Assignment | null>(null);
  const [attachments, setAttachments] = useState<AttachmentState>({
    files: [],
    blocked: false,
  });
  const handleAttachments = useCallback(
    (state: AttachmentState) => setAttachments(state),
    [],
  );
  const [repositoryUrl, setRepositoryUrl] = useState("");
  const [comment, setComment] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSuccessModal, setIsSuccessModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState<
    "All" | "To do" | "In review" | "Completed"
  >("All");

  // 1. Fetch user enrollments
  const {
    data: enrollmentsData,
    isLoading: isEnrollmentsLoading,
    error: enrollmentsError,
    refetch: refetchEnrollments,
  } = useQuery({
    queryKey: ["enrollments", "me"],
    queryFn: () => listMyEnrollments(),
    enabled: isAuthenticated,
    staleTime: 60 * 1000,
  });

  const enrollments: LearnerEnrollment[] =
    enrollmentsData?.data?.enrollments || [];
  const activeEnrollment =
    enrollments.find((e) => e.courseId === activeCourseId) ||
    enrollments.find((e) => e.status === "active") ||
    enrollments[0];

  const currentCourseId = activeEnrollment?.courseId;

  // 2. Fetch assignments for active course
  const {
    data: assignmentsData,
    isLoading: isAssignmentsLoading,
    error: assignmentsError,
    refetch: refetchAssignments,
  } = useQuery({
    queryKey: ["course", currentCourseId, "assignments"],
    queryFn: () => listCourseAssignments(currentCourseId!),
    enabled: Boolean(isAuthenticated && currentCourseId),
    staleTime: 60 * 1000,
  });

  const assignments: Assignment[] = assignmentsData?.data || [];
  const submissions = useQueries({
    queries: assignments.map((assignment) => ({
      queryKey: ["assignment", assignment.id, "submission", "me"],
      queryFn: () => loadSubmission(assignment.id),
      staleTime: 60000,
    })),
  });
  const statusFor = (index: number) => {
    const result = submissions[index];
    if (!result || result.isLoading || result.error) return null;
    const submission = result.data?.data;
    return submission?.status === "passed"
      ? "Completed"
      : submission?.status === "pending"
        ? "In review"
        : "To do";
  };
  const statuses = assignments.map((_, index) => statusFor(index));
  const countsReady = submissions.every(
    (result) => !result.isLoading && !result.error,
  );
  const filteredAssignments = assignments.filter(
    (_, index) => statusFilter === "All" || statuses[index] === statusFilter,
  );

  // Submit Assignment Mutation
  const submitMutation = useMutation({
    mutationFn: ({
      assignmentId,
      payload,
    }: {
      assignmentId: string;
      payload: SubmitAssignmentRequest;
    }) => submitAssignment(assignmentId, payload),
    onSuccess: (result, variables) => {
      queryClient.setQueryData(
        ["assignment", variables.assignmentId, "submission", "me"],
        result,
      );
      if (selectedAssignment?.id === variables.assignmentId)
        setIsSuccessModal(true);
      setSubmitError(null);
      queryClient.invalidateQueries({
        queryKey: ["assignment", variables.assignmentId, "submission", "me"],
      });
    },
    onError: (err) => {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to submit assignment. Please try again.";
      setSubmitError(msg);
    },
  });

  const handleOpenSubmitModal = (assignment: Assignment) => {
    setSelectedAssignment(assignment);
    setAttachments({ files: [], blocked: false });
    setRepositoryUrl("");
    setComment("");
    setSubmitError(null);
    setIsSuccessModal(false);
  };

  const handleCloseModal = () => {
    setSelectedAssignment(null);
    setIsSuccessModal(false);
    setSubmitError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment) return;

    if (attachments.blocked) {
      setSubmitError(
        "Wait for uploads to finish, or retry/remove failed documents.",
      );
      return;
    }
    if (!repositoryUrl.trim() && attachments.files.length === 0) {
      setSubmitError(
        "Add a repository link or upload a document before submitting.",
      );
      return;
    }

    if (selectedAssignment.repositoryRequired && !repositoryUrl.trim()) {
      setSubmitError("Git repository URL is required for this assignment.");
      return;
    }

    submitMutation.mutate({
      assignmentId: selectedAssignment.id,
      payload: {
        repositoryUrl: repositoryUrl.trim(),
        comment: comment.trim(),
        files: attachments.files,
      },
    });
  };

  if (enrollmentsError || assignmentsError) {
    return (
      <div className="academy-workspace">
        <ErrorState
          title="Unable to load assignments"
          onRetry={() => {
            void refetchEnrollments();
            void refetchAssignments();
          }}
        />
      </div>
    );
  }

  if (isAuthLoading || (isAuthenticated && isEnrollmentsLoading)) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 pb-12 pt-7 sm:px-7 sm:pt-9 space-y-6 animate-pulse">
        <div className="h-6 w-36 rounded bg-surface-subtle dark:bg-[#20231f]" />
        <div className="h-10 w-64 rounded bg-surface-subtle dark:bg-[#20231f]" />
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="h-24 rounded-xl bg-surface-subtle dark:bg-[#20231f]" />
          <div className="h-24 rounded-xl bg-surface-subtle dark:bg-[#20231f]" />
          <div className="h-24 rounded-xl bg-surface-subtle dark:bg-[#20231f]" />
        </div>
      </div>
    );
  }

  // Empty state if learner has no enrollments
  if (enrollments.length === 0) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 pb-12 pt-7 sm:px-7 sm:pt-9">
        <div className="rounded-2xl border border-dashed border-[#dedbd3] bg-[#fffefa] p-12 text-center dark:border-[#34362f] dark:bg-[#1a1d18] shadow-xs">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#f1ead7] text-[#80672d] dark:bg-[#302b1d] dark:text-[#e4c676] mb-4">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="font-display text-xl font-bold tracking-tight text-[#20231f] dark:text-[#f1efe8]">
            No Course Enrollments Found
          </h2>
          <p className="mt-2 text-xs text-[#77776f] dark:text-[#b5b4aa] max-w-md mx-auto">
            You must be enrolled in an active cohort to view course assignments.
          </p>
          <div className="mt-6">
            <Link
              href="/#programmes"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#c39a3b] px-4 text-xs font-bold text-[#20231f] hover:bg-[#d0a94e] transition-colors"
            >
              <span>Explore Academy Catalogue</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const selectedIndex = assignments.findIndex(
    (a) => a.id === selectedAssignment?.id,
  );
  const selectedQuery = submissions[selectedIndex];
  const selectedSubmission = selectedQuery?.data?.data;
  const grade = selectedSubmission?.grades.find(
    (g) => g.id === selectedSubmission.currentGradeId,
  );

  if (selectedAssignment)
    return (
      <div className="academy-workspace space-y-5">
        <button className="academy-link" onClick={handleCloseModal}>
          ← All assignments
        </button>
        <header>
          <p className="academy-eyebrow">
            Assignment {selectedAssignment.position} ·{" "}
            {activeEnrollment.course.name}
          </p>
          <h1 className="font-display mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            {selectedAssignment.title}
          </h1>
          <p className="mt-2 text-xs text-text-muted sm:text-sm">
            Due {formatDate(selectedAssignment.dueAt)} ·{" "}
            {selectedAssignment.maximumScore} points
          </p>
        </header>
        <div className="grid items-start gap-4 xl:grid-cols-[1.35fr_.65fr]">
          <div className="space-y-4">
            <section className="academy-card p-5">
              <h2 className="font-display text-base font-bold">
                Assignment overview
              </h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-text-secondary">
                {selectedAssignment.instructions}
              </p>
            </section>
            <section className="academy-card p-5">
              <h2 className="font-display text-base font-bold">
                Grading criteria
              </h2>
              <div className="mt-4 flex justify-between border-b border-border-default pb-3 text-xs sm:text-sm">
                <span>Maximum score</span>
                <b>{selectedAssignment.maximumScore} points</b>
              </div>
              <div className="mt-3 flex justify-between text-xs sm:text-sm">
                <span>Passing score</span>
                <b>{selectedAssignment.passingScore} points</b>
              </div>
            </section>
            <section className="academy-card p-5">
              <h2 className="font-display text-base font-bold">
                Submission instructions
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                {selectedAssignment.repositoryRequired
                  ? "Provide your repository URL with the implementation and supporting evidence."
                  : "Add your implementation notes and any repository link for your reviewer."}
              </p>
            </section>
            {selectedSubmission && (
              <section className="academy-card p-5">
                <h2 className="font-display text-base font-bold">
                  Submission & feedback
                </h2>
                <p className="mt-3 text-xs text-text-muted">
                  Revision {selectedSubmission.revisionCount} ·{" "}
                  {selectedSubmission.status} ·{" "}
                  {formatDate(selectedSubmission.submittedAt)}
                </p>
                <div className="mt-4 space-y-3">
                  {selectedSubmission.revisions
                    .filter(
                      (r) => r.id === selectedSubmission.currentRevisionId,
                    )
                    .map((r) => (
                      <div key={r.id} className="space-y-3">
                        {r.repositoryUrl && (
                          <a
                            href={r.repositoryUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="academy-link"
                          >
                            Open submitted repository ↗
                          </a>
                        )}
                        {r.comment && (
                          <p className="whitespace-pre-wrap text-sm text-text-secondary">
                            {r.comment}
                          </p>
                        )}
                        {r.files.map((file) => (
                          <DocumentPreview
                            key={file.id}
                            file={file}
                            submissionId={selectedSubmission.id}
                          />
                        ))}
                      </div>
                    ))}
                </div>
                {selectedSubmission.revisions.length > 1 && (
                  <details className="mt-4 rounded-lg border border-border-default p-3">
                    <summary className="cursor-pointer text-sm font-semibold">
                      Previous revisions
                    </summary>
                    {selectedSubmission.revisions
                      .filter(
                        (r) => r.id !== selectedSubmission.currentRevisionId,
                      )
                      .map((r) => (
                        <div key={r.id} className="mt-4 space-y-3">
                          <p className="text-xs text-text-muted">
                            Revision {r.revisionNumber} ·{" "}
                            {formatDate(r.submittedAt)}
                          </p>
                          {r.files.map((file) => (
                            <DocumentPreview
                              key={file.id}
                              file={file}
                              submissionId={selectedSubmission.id}
                            />
                          ))}
                        </div>
                      ))}
                  </details>
                )}
                {grade && (
                  <>
                    <p className="mt-3 text-sm font-bold">
                      {grade.score} / {selectedAssignment.maximumScore} points
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-text-secondary">
                      {grade.feedback}
                    </p>
                  </>
                )}
              </section>
            )}
          </div>
          <aside className="space-y-3 xl:sticky xl:top-24">
            <section className="academy-card p-5">
              <h2 className="font-display text-base font-bold">
                Your submission
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-text-muted">
                Submit your work for instructor review.
              </p>
              {selectedQuery?.error ? (
                <div className="mt-4">
                  <ErrorState
                    title="Unable to load your submission"
                    onRetry={() => void selectedQuery.refetch()}
                  />
                </div>
              ) : selectedQuery?.isLoading ? (
                <p role="status" className="mt-4 text-sm text-text-muted">
                  Loading your submission…
                </p>
              ) : selectedSubmission?.status === "passed" ? (
                <p className="mt-4 text-sm text-text-sage">
                  This assignment has passed. Further revisions are closed.
                </p>
              ) : isSuccessModal ? (
                <div
                  className="mt-4 rounded-lg bg-surface-sage p-4"
                  role="status"
                >
                  <CheckCircle2 className="h-5 w-5 text-text-sage" />
                  <h3 className="mt-2 text-sm font-bold">
                    Assignment Submitted Successfully!
                  </h3>
                  <p className="mt-2 text-xs text-text-secondary">
                    Your revision has been received for review.
                  </p>
                  <button
                    className="academy-outline mt-3"
                    onClick={handleCloseModal}
                  >
                    All assignments
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                  <Field>
                    <Label htmlFor="assignmentRepo">
                      Git Repository HTTPS URL{" "}
                      {selectedAssignment.repositoryRequired && "*"}
                    </Label>
                    <Input
                      id="assignmentRepo"
                      type="url"
                      required={selectedAssignment.repositoryRequired}
                      placeholder="https://github.com/…"
                      value={repositoryUrl}
                      onChange={(e) => setRepositoryUrl(e.target.value)}
                    />
                  </Field>
                  {selectedAssignment.filesAllowed && (
                    <AttachmentComposer
                      key={selectedAssignment.id}
                      assignmentId={selectedAssignment.id}
                      maximumFiles={selectedAssignment.maximumFiles}
                      disabled={
                        submitMutation.isPending ||
                        selectedAssignment.status !== "open"
                      }
                      onChange={handleAttachments}
                    />
                  )}
                  <Field>
                    <Label htmlFor="assignmentComment">
                      Notes & Implementation Comments (Optional)
                    </Label>
                    <textarea
                      id="assignmentComment"
                      rows={5}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      className="mt-2 w-full rounded-lg border border-border-default bg-surface-soft p-3 text-sm"
                    />
                  </Field>
                  {submitError && (
                    <p role="alert" className="text-xs text-status-danger">
                      {submitError}
                    </p>
                  )}
                  <button
                    className="academy-dark-button w-full justify-center"
                    disabled={
                      submitMutation.isPending ||
                      attachments.blocked ||
                      activeEnrollment.status !== "active" ||
                      activeEnrollment.paymentLocked ||
                      selectedAssignment.status !== "open"
                    }
                    type="submit"
                  >
                    {submitMutation.isPending
                      ? "Submitting..."
                      : "Submit Revision"}
                  </button>
                </form>
              )}
            </section>
            <section className="academy-card bg-surface-soft p-4">
              <h3 className="text-sm font-bold">Before you submit</h3>
              <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                Check that your repository is accessible and your work meets the
                published instructions.
              </p>
            </section>
          </aside>
        </div>
      </div>
    );

  return (
    <div className="academy-workspace space-y-5">
      <Link href="/learn" className="academy-link">
        ← Back to overview
      </Link>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="academy-eyebrow">
            {activeEnrollment.course.name} · {activeEnrollment.cohort.code}
          </p>
          <h1 className="font-display mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Assignments<span className="text-action-primary">.</span>
          </h1>
          <p className="mt-1.5 text-sm text-text-secondary">
            Weekly deliverables, submissions, and instructor feedback.
          </p>
        </div>
        {enrollments.length > 1 && (
          <select
            aria-label="Course"
            value={currentCourseId}
            onChange={(e) => setActiveCourseId(e.target.value)}
            className="academy-outline max-w-full"
          >
            {enrollments.map((e) => (
              <option key={e.id} value={e.courseId}>
                {e.course.name}
              </option>
            ))}
          </select>
        )}
      </header>
      <div className="grid gap-3 sm:grid-cols-3">
        {(["To do", "In review", "Completed"] as const).map((status) => (
          <article key={status} className="academy-card !p-3.5">
            <p className="text-xs font-semibold text-text-muted">{status}</p>
            <b className="font-display mt-1 block text-xl">
              {countsReady ? statuses.filter((s) => s === status).length : "—"}
            </b>
          </article>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {(["All", "To do", "In review", "Completed"] as const).map((filter) => (
          <button
            key={filter}
            className="academy-filter"
            aria-pressed={statusFilter === filter}
            onClick={() => setStatusFilter(filter)}
          >
            {filter === "All" ? "All assignments" : filter}
          </button>
        ))}
      </div>
      {isAssignmentsLoading ? (
        <p className="text-sm text-text-muted">Loading assignments…</p>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {filteredAssignments.map((assignment) => (
            <article className="academy-card p-5" key={assignment.id}>
              <div className="flex justify-between gap-3">
                <p className="academy-eyebrow">
                  Assignment #{assignment.position}
                </p>
                <span className="text-xs font-semibold text-text-accent">
                  {statuses[assignments.indexOf(assignment)] ||
                    "Status unavailable"}
                </span>
              </div>
              <h2 className="font-display mt-3 text-base font-bold">
                {assignment.title}
              </h2>
              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-text-secondary">
                {assignment.instructions}
              </p>
              <p className="mt-3 text-xs text-text-muted">
                Due {formatDate(assignment.dueAt)} · {assignment.maximumScore}{" "}
                points
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-border-default pt-3">
                <span className="text-xs text-text-muted">
                  {assignment.repositoryRequired
                    ? "Repo Required"
                    : "Implementation notes"}
                </span>
                <button
                  className="academy-outline"
                  onClick={() => handleOpenSubmitModal(assignment)}
                >
                  {statuses[assignments.indexOf(assignment)] === "To do"
                    ? "Submit Assignment"
                    : "View assignment"}{" "}
                  →
                </button>
              </div>
            </article>
          ))}
          {!filteredAssignments.length && (
            <p className="academy-card text-sm text-text-muted lg:col-span-2">
              No assignments in this view yet.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
