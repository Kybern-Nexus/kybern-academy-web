"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import {
  listMyEnrollments,
  listCourseLabs,
  getMyLabSubmission,
  submitLabFix,
  type BreakItLab,
  type LabSubmission,
  type LearnerEnrollment,
} from "@/lib/api/academy";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { Field, Label } from "@/components/ui/field";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Terminal,
  Calendar,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Send,
  Award,
  Flame,
  Bug,
  Code2,
  Check,
  BookOpen,
} from "lucide-react";
import { formatDate } from "@/lib/format";

// Sub-component for an individual Break-It Lab challenge row
function LabChallengeCard({
  lab,
  onOpenSubmitModal,
}: {
  lab: BreakItLab;
  onOpenSubmitModal: (lab: BreakItLab) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  const { data: submissionData, isLoading: isSubmissionLoading } = useQuery({
    queryKey: ["lab", lab.id, "submission", "me"],
    queryFn: () => getMyLabSubmission(lab.id),
    staleTime: 60 * 1000,
  });

  const submission: LabSubmission | undefined = submissionData?.data;
  const latestReview = submission?.reviews?.[0];
  const latestRevision = submission?.revisions?.[0];

  const isOpen = lab.phase === "open";
  const isClosed = lab.phase === "closed" || lab.phase === "archived";

  const getStatusBadge = () => {
    if (isSubmissionLoading) {
      return (
        <span className="text-xs text-text-muted animate-pulse">Checking status...</span>
      );
    }
    if (!submission) {
      if (isOpen) {
        return <StatusBadge status="brand" size="sm">ACTIVE INCIDENT</StatusBadge>;
      }
      return <StatusBadge status="neutral" size="sm">UNSOLVED</StatusBadge>;
    }
    if (submission.status === "accepted") {
      return <StatusBadge status="success" size="sm">SOLUTION ACCEPTED</StatusBadge>;
    }
    if (submission.status === "changes_requested") {
      return <StatusBadge status="danger" size="sm">REVISION REQUESTED</StatusBadge>;
    }
    return <StatusBadge status="warning" size="sm">EVALUATION PENDING</StatusBadge>;
  };

  return (
    <div className="rounded-panel border border-border-default bg-surface-raised p-5 shadow-xs transition-all hover:border-action-primary/40">
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="space-y-2.5 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-status-danger/10 text-status-danger border border-status-danger/20">
              <Flame className="h-3.5 w-3.5 animate-pulse" />
              BREAK-IT LAB
            </span>
            {getStatusBadge()}
            <StatusBadge
              status={isOpen ? "success" : "neutral"}
              size="sm"
            >
              {lab.phase.toUpperCase()}
            </StatusBadge>
          </div>

          <div>
            <h3 className="text-lg font-bold text-text-primary">
              {lab.title}
            </h3>
            <p className="mt-1 text-sm text-text-secondary leading-relaxed">
              {lab.scenario}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-text-muted pt-1">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-text-muted" />
              <span>Closes: {formatDate(lab.closesAt)}</span>
            </span>
            {submission && (
              <span className="flex items-center gap-1 text-status-success font-medium">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Submitted ({submission.revisionCount} revisions)
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Button
            variant={submission ? "secondary" : "primary"}
            size="sm"
            disabled={!isOpen}
            onClick={() => onOpenSubmitModal(lab)}
            className="gap-1.5"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{submission ? "Revise Fix" : "Submit Fix"}</span>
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

      {/* Expanded Broken Artifact & Solution Details */}
      {expanded && (
        <div className="mt-5 pt-5 border-t border-border-subtle space-y-4 text-sm animate-in fade-in-50">
          {/* Broken Artifact Code */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-semibold text-xs text-text-primary flex items-center gap-1.5 uppercase tracking-wider">
                <Bug className="h-3.5 w-3.5 text-status-danger" />
                Faulty / Broken Artifact Snippet
              </span>
              <span className="text-[11px] font-mono text-text-muted">
                Inspect and identify the root cause
              </span>
            </div>
            <pre className="rounded-card bg-surface-canvas border border-border-subtle p-4 text-xs text-text-primary font-mono overflow-x-auto leading-relaxed whitespace-pre-wrap">
              <code>{lab.brokenArtifact}</code>
            </pre>
          </div>

          {/* Official Solution (if available after lab closes) */}
          {lab.officialSolution && isClosed && (
            <div className="rounded-card border border-status-success/30 bg-status-success/5 p-4 space-y-2">
              <span className="font-semibold text-xs text-status-success flex items-center gap-1.5 uppercase tracking-wider">
                <Check className="h-3.5 w-3.5" />
                Official Instructor Post-Mortem & Fix
              </span>
              <pre className="text-xs text-text-primary font-mono whitespace-pre-wrap leading-relaxed">
                <code>{lab.officialSolution}</code>
              </pre>
            </div>
          )}

          {/* Learner's Submission History */}
          {submission && (
            <div className="rounded-card border border-border-subtle bg-surface-subtle p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-xs text-text-primary flex items-center gap-1.5">
                  <Code2 className="h-3.5 w-3.5 text-action-primary" />
                  Your Proposed Fix (Revision #{submission.revisionCount})
                </span>
                <span className="text-[11px] font-mono text-text-muted">
                  {new Date(submission.submittedAt).toLocaleString()}
                </span>
              </div>

              {latestRevision?.proposedFix && (
                <pre className="rounded-control bg-surface-raised border border-border-subtle p-3 text-xs font-mono text-text-primary overflow-x-auto leading-relaxed whitespace-pre-wrap">
                  <code>{latestRevision.proposedFix}</code>
                </pre>
              )}

              {/* Review Feedback */}
              {latestReview && (
                <div className="mt-3 pt-3 border-t border-border-default/50 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-text-primary flex items-center gap-1">
                      <Award className="h-3.5 w-3.5 text-action-primary" />
                      Review Decision
                    </span>
                    <span className={`font-bold uppercase text-[11px] ${
                      latestReview.decision === "accepted" ? "text-status-success" : "text-status-danger"
                    }`}>
                      {latestReview.decision.replace("_", " ")}
                    </span>
                  </div>
                  {latestReview.feedback && (
                    <div className="rounded-control bg-surface-raised p-2.5 text-xs text-text-secondary border border-border-subtle">
                      {latestReview.feedback}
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

export default function LearnerLabsPage() {
  const queryClient = useQueryClient();
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();

  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [selectedLab, setSelectedLab] = useState<BreakItLab | null>(null);
  const [proposedFix, setProposedFix] = useState("");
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

  // 2. Fetch labs for active course
  const {
    data: labsData,
    isLoading: isLabsLoading,
  } = useQuery({
    queryKey: ["course", currentCourseId, "labs"],
    queryFn: () => listCourseLabs(currentCourseId!),
    enabled: Boolean(isAuthenticated && currentCourseId),
    staleTime: 60 * 1000,
  });

  // Submit fix mutation
  const submitMutation = useMutation({
    mutationFn: ({
      labId,
      proposedFix,
    }: {
      labId: string;
      proposedFix: string;
    }) =>
      submitLabFix(labId, {
        proposedFix,
      }),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({
        queryKey: ["lab", vars.labId, "submission", "me"],
      });
      setIsSuccessModal(true);
      setProposedFix("");
      setFormError(null);
    },
    onError: (err) => {
      const msg = err instanceof Error ? err.message : "Failed to submit lab solution.";
      setFormError(msg);
    },
  });

  const handleOpenSubmitModal = (lab: BreakItLab) => {
    setSelectedLab(lab);
    setProposedFix("");
    setFormError(null);
    setIsSuccessModal(false);
  };

  const handleCloseModal = () => {
    setSelectedLab(null);
    setIsSuccessModal(false);
    setFormError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLab) return;

    if (!proposedFix.trim()) {
      setFormError("Proposed fix code or patch is required.");
      return;
    }

    setFormError(null);
    submitMutation.mutate({
      labId: selectedLab.id,
      proposedFix: proposedFix.trim(),
    });
  };

  const isLoading = isAuthLoading || (isAuthenticated && isEnrollmentsLoading);
  const labs: BreakItLab[] = labsData?.data || [];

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
          You must be enrolled in an active cohort to access Break-It production labs.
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
              Workspace / Break-It Labs
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary flex items-center gap-2.5">
            <Flame className="h-7 w-7 text-status-danger" />
            <span>Break-It Production Labs</span>
          </h1>
          <p className="mt-1 text-sm text-text-secondary max-w-2xl leading-relaxed">
            Real distributed systems incident simulations. Diagnose split-brain consensus failures, race conditions, and memory leaks under simulated production constraints.
          </p>
        </div>

        {/* Course Switcher */}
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
            <div className="h-10 w-10 rounded-control bg-status-danger/10 text-status-danger flex items-center justify-center shrink-0">
              <Terminal className="h-5 w-5" />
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
                {labs.length} simulation challenges created for this track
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

      {/* Labs List */}
      <div className="space-y-4">
        {isLabsLoading ? (
          <div className="space-y-3 animate-pulse">
            <div className="h-28 rounded-panel bg-surface-subtle" />
            <div className="h-28 rounded-panel bg-surface-subtle" />
          </div>
        ) : labs.length > 0 ? (
          labs.map((lab) => (
            <LabChallengeCard
              key={lab.id}
              lab={lab}
              onOpenSubmitModal={handleOpenSubmitModal}
            />
          ))
        ) : (
          <div className="rounded-panel border border-border-dashed border-border-default bg-surface-raised p-12 text-center text-text-muted">
            <Terminal className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <h3 className="text-base font-bold text-text-primary">
              No Active Lab Simulations
            </h3>
            <p className="text-xs text-text-secondary mt-1 max-w-sm mx-auto">
              Simulated incident challenges will be launched by instructors during cohort hands-on lab weeks.
            </p>
          </div>
        )}
      </div>

      {/* Submission Fix Dialog */}
      <Dialog open={Boolean(selectedLab)} onOpenChange={handleCloseModal}>
        <DialogContent className="sm:max-w-xl">
          {isSuccessModal ? (
            <div className="text-center py-4 space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-status-success/10 text-status-success">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <DialogTitle className="text-xl font-bold text-text-primary">
                Solution Patch Submitted!
              </DialogTitle>
              <p className="text-xs text-text-secondary leading-relaxed max-w-sm mx-auto">
                Your proposed incident fix has been logged and queued for automated test verification and instructor review.
              </p>
              <div className="pt-2">
                <Button variant="primary" onClick={handleCloseModal} className="w-full">
                  Return to Labs
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <DialogHeader>
                <div className="flex items-center gap-2 mb-1">
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold bg-status-danger/10 text-status-danger px-2 py-0.5 rounded-full">
                    <Flame className="h-3 w-3" />
                    Incident Fix
                  </span>
                  <StatusBadge status="brand" size="sm">
                    {selectedLab?.phase.toUpperCase()}
                  </StatusBadge>
                </div>
                <DialogTitle className="text-lg font-bold text-text-primary">
                  {selectedLab?.title}
                </DialogTitle>
                <DialogDescription className="text-xs text-text-secondary">
                  Provide your patched code, configuration fix, or corrective implementation.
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
                  <Label htmlFor="proposed-fix" className="text-xs">
                    Proposed Fix Code / Patch *
                  </Label>
                  <textarea
                    id="proposed-fix"
                    rows={8}
                    required
                    placeholder={`// Example: Corrected concurrency synchronization or channel close logic:\ndefer func() {\n    close(responseChan)\n}()`}
                    value={proposedFix}
                    onChange={(e) => setProposedFix(e.target.value)}
                    className="w-full rounded-control border border-border-default bg-surface-canvas p-3 font-mono text-xs text-text-primary placeholder:text-text-muted focus:border-action-primary focus:outline-none focus:ring-1 focus:ring-focus-ring leading-relaxed"
                  />
                  <span className="text-[10px] text-text-muted">
                    Provide the exact replacement code or diff that resolves the incident.
                  </span>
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
                      <span>Submitting Fix...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" />
                      <span>Submit Solution Fix</span>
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
