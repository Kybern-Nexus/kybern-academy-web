"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import {
  listMyEnrollments,
  listCourseAssignments,
  getMyAssignmentSubmission,
  submitAssignment,
  type Assignment,
  type AssignmentSubmission,
  type LearnerEnrollment,
} from "@/lib/api/academy";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { Field, Label, Input } from "@/components/ui/field";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  FileCheck2,
  Calendar,
  ExternalLink,
  GitBranch,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Send,
  Award,
  BookOpen,
} from "lucide-react";
import { formatDate } from "@/lib/format";

// Sub-component to manage a single assignment row with its submission query
function AssignmentRow({
  assignment,
  onOpenSubmitModal,
}: {
  assignment: Assignment;
  onOpenSubmitModal: (assignment: Assignment) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  const { data: submissionData, isLoading: isSubmissionLoading } = useQuery({
    queryKey: ["assignment", assignment.id, "submission", "me"],
    queryFn: () => getMyAssignmentSubmission(assignment.id),
    staleTime: 60 * 1000,
  });

  const submission: AssignmentSubmission | undefined = submissionData?.data;
  const latestGrade = submission?.grades?.[0];
  const latestRevision = submission?.revisions?.[0];

  const isClosed = assignment.status === "closed";
  const isPastDue = new Date(assignment.dueAt) < new Date();

  const getStatusBadge = () => {
    if (isSubmissionLoading) {
      return (
        <span className="text-xs text-text-muted animate-pulse">Checking status...</span>
      );
    }
    if (!submission) {
      if (isPastDue) {
        return <StatusBadge status="danger" size="sm">PAST DUE</StatusBadge>;
      }
      return <StatusBadge status="neutral" size="sm">NOT SUBMITTED</StatusBadge>;
    }
    if (submission.status === "passed") {
      return <StatusBadge status="success" size="sm">PASSED</StatusBadge>;
    }
    if (submission.status === "failed") {
      return <StatusBadge status="danger" size="sm">REVISION REQUESTED</StatusBadge>;
    }
    return <StatusBadge status="warning" size="sm">UNDER REVIEW</StatusBadge>;
  };

  return (
    <div className="rounded-panel border border-border-default bg-surface-raised p-5 shadow-xs transition-all hover:border-action-primary/30">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono font-semibold text-action-primary uppercase tracking-wider">
              Assignment #{assignment.position}
            </span>
            {getStatusBadge()}
            {assignment.repositoryRequired && (
              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-text-muted bg-surface-subtle px-2 py-0.5 rounded-full">
                <GitBranch className="h-3 w-3" />
                Repo Required
              </span>
            )}
          </div>

          <h3 className="text-lg font-bold text-text-primary">
            {assignment.title}
          </h3>

          <div className="flex flex-wrap items-center gap-4 text-xs text-text-secondary">
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-text-muted" />
              <span>Due: {formatDate(assignment.dueAt)}</span>
            </span>
            <span className="flex items-center gap-1">
              <Award className="h-3.5 w-3.5 text-text-muted" />
              <span>
                Max: {assignment.maximumScore} pts (Pass: {assignment.passingScore} pts)
              </span>
            </span>
            {latestGrade && (
              <span className="flex items-center gap-1 font-semibold text-status-success">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Score: {latestGrade.score} / {assignment.maximumScore}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Button
            variant={submission ? "secondary" : "primary"}
            size="sm"
            disabled={isClosed}
            onClick={() => onOpenSubmitModal(assignment)}
            className="gap-1.5"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{submission ? "Submit Revision" : "Submit Assignment"}</span>
          </Button>

          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="p-1.5 text-text-secondary hover:text-text-primary rounded-control hover:bg-surface-subtle"
            aria-label={expanded ? "Collapse details" : "Expand details"}
          >
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Expanded Details */}
      {expanded && (
        <div className="mt-5 pt-5 border-t border-border-subtle space-y-4 text-sm animate-in fade-in-50">
          {/* Instructions */}
          <div>
            <h4 className="font-semibold text-xs text-text-primary uppercase tracking-wider mb-1.5">
              Instructions & Requirements
            </h4>
            <div className="rounded-card bg-surface-subtle p-4 text-xs text-text-secondary leading-relaxed whitespace-pre-line font-mono">
              {assignment.instructions}
            </div>
          </div>

          {/* Submission History / Feedback */}
          {submission && (
            <div className="rounded-card border border-border-subtle bg-surface-subtle p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-xs text-text-primary">
                  Latest Submission (Revision #{submission.revisionCount})
                </span>
                <span className="text-[11px] font-mono text-text-muted">
                  Submitted: {new Date(submission.submittedAt).toLocaleString()}
                </span>
              </div>

              {latestRevision?.repositoryUrl && (
                <div className="flex items-center gap-2 text-xs">
                  <GitBranch className="h-3.5 w-3.5 text-action-primary" />
                  <a
                    href={latestRevision.repositoryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-action-primary hover:underline flex items-center gap-1"
                  >
                    <span>{latestRevision.repositoryUrl}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}

              {latestRevision?.comment && (
                <p className="text-xs text-text-secondary italic">
                  &ldquo;{latestRevision.comment}&rdquo;
                </p>
              )}

              {/* Grade Feedback */}
              {latestGrade && (
                <div className="mt-3 pt-3 border-t border-border-default/50 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-text-primary flex items-center gap-1">
                      <Award className="h-3.5 w-3.5 text-action-primary" />
                      Instructor Review
                    </span>
                    <span className="font-bold text-status-success">
                      {latestGrade.score} / {assignment.maximumScore} ({latestGrade.outcome.toUpperCase()})
                    </span>
                  </div>
                  {latestGrade.feedback && (
                    <div className="rounded-control bg-surface-raised p-2.5 text-xs text-text-secondary border border-border-subtle">
                      {latestGrade.feedback}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function LearnerAssignmentsPage() {
  const queryClient = useQueryClient();
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();

  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [repositoryUrl, setRepositoryUrl] = useState("");
  const [comment, setComment] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSuccessModal, setIsSuccessModal] = useState(false);

  // 1. Fetch user enrollments
  const {
    data: enrollmentsData,
    isLoading: isEnrollmentsLoading,
  } = useQuery({
    queryKey: ["enrollments", "me"],
    queryFn: () => listMyEnrollments(),
    enabled: isAuthenticated,
    staleTime: 60 * 1000,
  });

  const enrollments: LearnerEnrollment[] = enrollmentsData?.data?.enrollments || [];
  const activeEnrollment =
    enrollments.find((e) => e.courseId === activeCourseId) ||
    enrollments.find((e) => e.status === "active") ||
    enrollments[0];

  const currentCourseId = activeCourseId || activeEnrollment?.courseId;

  // 2. Fetch assignments for active course
  const {
    data: assignmentsData,
    isLoading: isAssignmentsLoading,
  } = useQuery({
    queryKey: ["course", currentCourseId, "assignments"],
    queryFn: () => listCourseAssignments(currentCourseId!),
    enabled: Boolean(isAuthenticated && currentCourseId),
    staleTime: 60 * 1000,
  });

  // Submit assignment mutation
  const submitMutation = useMutation({
    mutationFn: ({
      assignmentId,
      repositoryUrl,
      comment,
    }: {
      assignmentId: string;
      repositoryUrl: string;
      comment: string;
    }) =>
      submitAssignment(assignmentId, {
        repositoryUrl,
        comment,
        files: [],
      }),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({
        queryKey: ["assignment", vars.assignmentId, "submission", "me"],
      });
      setIsSuccessModal(true);
      setRepositoryUrl("");
      setComment("");
      setFormError(null);
    },
    onError: (err) => {
      const msg = err instanceof Error ? err.message : "Failed to submit assignment.";
      setFormError(msg);
    },
  });

  const handleOpenSubmitModal = (assignment: Assignment) => {
    setSelectedAssignment(assignment);
    setRepositoryUrl("");
    setComment("");
    setFormError(null);
    setIsSuccessModal(false);
  };

  const handleCloseModal = () => {
    setSelectedAssignment(null);
    setIsSuccessModal(false);
    setFormError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment) return;

    if (selectedAssignment.repositoryRequired && !repositoryUrl.trim()) {
      setFormError("Repository URL is required for this assignment.");
      return;
    }

    if (
      repositoryUrl.trim() &&
      !repositoryUrl.startsWith("https://")
    ) {
      setFormError("Repository URL must be a valid HTTPS URL (e.g. https://github.com/org/repo).");
      return;
    }

    setFormError(null);
    submitMutation.mutate({
      assignmentId: selectedAssignment.id,
      repositoryUrl: repositoryUrl.trim(),
      comment: comment.trim(),
    });
  };

  const isLoading = isAuthLoading || (isAuthenticated && isEnrollmentsLoading);
  const assignments: Assignment[] = assignmentsData?.data || [];

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-48 bg-surface-subtle rounded-control" />
        <div className="h-32 rounded-panel bg-surface-subtle" />
        <div className="space-y-4">
          <div className="h-28 rounded-panel bg-surface-subtle" />
          <div className="h-28 rounded-panel bg-surface-subtle" />
        </div>
      </div>
    );
  }

  if (enrollments.length === 0) {
    return (
      <div className="rounded-panel border border-border-default bg-surface-raised p-8 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-control bg-status-warning/10 text-status-warning mb-4">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="text-xl font-bold tracking-tight text-text-primary">
          No Course Enrollments Found
        </h2>
        <p className="mt-2 text-sm text-text-secondary max-w-md mx-auto">
          You must be enrolled in an active cohort to view course assignments.
        </p>
        <div className="mt-6">
          <Link href="/academy">
            <Button variant="primary">Explore Academy Catalogue</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-mono font-medium text-text-muted">
              Workspace / Assignments
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
            Course Assignments & Projects
          </h1>
          <p className="mt-1 text-sm text-text-secondary max-w-2xl">
            Submit your weekly coding assignments, view automated grading, and read instructor evaluation notes.
          </p>
        </div>

        {/* Course Switcher (if learner is enrolled in multiple tracks) */}
        {enrollments.length > 1 && (
          <div className="shrink-0">
            <select
              value={currentCourseId || ""}
              onChange={(e) => setActiveCourseId(e.target.value)}
              className="rounded-control border border-border-default bg-surface-raised px-3 py-2 text-xs font-medium text-text-primary focus:border-action-primary focus:outline-none"
            >
              {enrollments.map((e) => (
                <option key={e.id} value={e.courseId}>
                  {e.course.name} ({e.cohort.code})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Active Course Banner */}
      {activeEnrollment && (
        <div className="rounded-panel border border-border-default bg-surface-raised p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-control bg-action-primary/10 text-action-primary flex items-center justify-center shrink-0">
              <FileCheck2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-text-primary">
                  {activeEnrollment.course.name}
                </span>
                <StatusBadge status="brand" size="sm">
                  {activeEnrollment.cohort.code}
                </StatusBadge>
              </div>
              <p className="text-xs text-text-secondary mt-0.5">
                {assignments.length} assignments published for this cohort
              </p>
            </div>
          </div>

          <Link href={`/learn/courses/${activeEnrollment.courseId}`}>
            <Button variant="quiet" size="sm" className="gap-1 text-xs">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Course Syllabus</span>
            </Button>
          </Link>
        </div>
      )}

      {/* Assignments List */}
      <div className="space-y-4">
        {isAssignmentsLoading ? (
          <div className="space-y-3 animate-pulse">
            <div className="h-24 rounded-panel bg-surface-subtle" />
            <div className="h-24 rounded-panel bg-surface-subtle" />
          </div>
        ) : assignments.length > 0 ? (
          assignments.map((assignment) => (
            <AssignmentRow
              key={assignment.id}
              assignment={assignment}
              onOpenSubmitModal={handleOpenSubmitModal}
            />
          ))
        ) : (
          <div className="rounded-panel border border-border-dashed border-border-default bg-surface-raised p-12 text-center text-text-muted">
            <FileCheck2 className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <h3 className="text-base font-bold text-text-primary">
              No Assignments Published Yet
            </h3>
            <p className="text-xs text-text-secondary mt-1 max-w-sm mx-auto">
              Weekly assignments will be unlocked by instructors according to the cohort curriculum schedule.
            </p>
          </div>
        )}
      </div>

      {/* Submission Dialog */}
      <Dialog open={Boolean(selectedAssignment)} onOpenChange={handleCloseModal}>
        <DialogContent className="sm:max-w-lg">
          {isSuccessModal ? (
            <div className="text-center py-4 space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-status-success/10 text-status-success">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <DialogTitle className="text-xl font-bold text-text-primary">
                Assignment Submitted Successfully!
              </DialogTitle>
              <p className="text-xs text-text-secondary leading-relaxed max-w-sm mx-auto">
                Your code submission has been received and queued for instructor evaluation and automated grading.
              </p>
              <div className="pt-2">
                <Button variant="primary" onClick={handleCloseModal} className="w-full">
                  Return to Assignments
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <DialogHeader>
                <div className="flex items-center gap-2 mb-1">
                  <StatusBadge status="brand" size="sm">
                    Assignment #{selectedAssignment?.position}
                  </StatusBadge>
                  {selectedAssignment?.repositoryRequired && (
                    <span className="text-[11px] font-mono text-text-muted">
                      Repository required
                    </span>
                  )}
                </div>
                <DialogTitle className="text-lg font-bold text-text-primary">
                  {selectedAssignment?.title}
                </DialogTitle>
                <DialogDescription className="text-xs text-text-secondary">
                  Provide your git repository URL and any implementation notes for the review team.
                </DialogDescription>
              </DialogHeader>

              {formError && (
                <div className="rounded-control bg-status-danger/10 p-3 text-xs text-status-danger flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="space-y-4 py-2">
                <Field>
                  <Label htmlFor="repo-url" className="text-xs">
                    Git Repository HTTPS URL {selectedAssignment?.repositoryRequired ? "*" : "(Optional)"}
                  </Label>
                  <Input
                    id="repo-url"
                    type="url"
                    placeholder="https://github.com/your-username/assignment-repo"
                    value={repositoryUrl}
                    onChange={(e) => setRepositoryUrl(e.target.value)}
                    required={selectedAssignment?.repositoryRequired}
                    className="font-mono text-xs"
                  />
                  <span className="text-[10px] text-text-muted">
                    Ensure repository is public or access is granted to Kybern reviewers.
                  </span>
                </Field>

                <Field>
                  <Label htmlFor="submission-comment" className="text-xs">
                    Notes & Implementation Comments (Optional)
                  </Label>
                  <textarea
                    id="submission-comment"
                    rows={3}
                    placeholder="Mention architecture decisions, test coverage commands, or known limitations..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full rounded-control border border-border-default bg-surface-canvas p-2.5 text-xs text-text-primary placeholder:text-text-muted focus:border-action-primary focus:outline-none focus:ring-1 focus:ring-focus-ring"
                  />
                </Field>
              </div>

              <DialogFooter className="gap-2 sm:gap-0">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleCloseModal}
                  disabled={submitMutation.isPending}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={submitMutation.isPending}
                  className="gap-2"
                >
                  {submitMutation.isPending ? (
                    <>
                      <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" />
                      <span>Submit Revision</span>
                    </>
                  )}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
