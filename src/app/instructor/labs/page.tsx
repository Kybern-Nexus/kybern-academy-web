"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import {
  listCohorts,
  listCohortCourses,
  listCourseLabs,
  listLabSubmissions,
  reviewLabSubmission,
  selectLabWinner,
  type Cohort,
  type Course,
  type BreakItLab,
  type LabSubmissionRosterEntry,
  type ReviewLabRequest,
  type SelectLabWinnerRequest,
} from "@/lib/api/academy";
import { InstructorNav } from "@/components/instructor/instructor-nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Bug,
  Award,
  CheckCircle2,
  AlertCircle,
  Clock,
  ExternalLink,
  Code2,
  FileText,
  User,
  X,
  Trophy,
  Sparkles,
  ShieldAlert,
  HelpCircle,
} from "lucide-react";
import { isKybernApiError } from "@/lib/errors";

export default function InstructorLabsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const [selectedCohortId, setSelectedCohortId] = React.useState<string>("");
  const [selectedCourseId, setSelectedCourseId] = React.useState<string>("");
  const [selectedLabId, setSelectedLabId] = React.useState<string>("");

  // Modals state
  const [reviewingSubmission, setReviewingSubmission] =
    React.useState<LabSubmissionRosterEntry | null>(null);
  const [winnerSubmission, setWinnerSubmission] =
    React.useState<LabSubmissionRosterEntry | null>(null);

  // Review form states
  const [reviewDecision, setReviewDecision] = React.useState<
    "accepted" | "changes_requested"
  >("accepted");
  const [reviewFeedback, setReviewFeedback] = React.useState<string>("");

  // Winner selection state
  const [winnerCitation, setWinnerCitation] = React.useState<string>("");

  const [feedbackSuccess, setFeedbackSuccess] = React.useState<string | null>(null);
  const [feedbackError, setFeedbackError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login?redirect=/instructor/labs");
    }
  }, [authLoading, isAuthenticated, router]);

  // Query cohorts
  const { data: cohorts, isLoading: cohortsLoading } = useQuery({
    queryKey: ["academy", "cohorts"],
    queryFn: async () => {
      const res = await listCohorts();
      return res.data || [];
    },
    enabled: isAuthenticated,
  });

  React.useEffect(() => {
    if (cohorts && cohorts.length > 0 && !selectedCohortId) {
      setSelectedCohortId(cohorts[0].id);
    }
  }, [cohorts, selectedCohortId]);

  // Query courses in selected cohort
  const { data: courses, isLoading: coursesLoading } = useQuery({
    queryKey: ["academy", "cohort", selectedCohortId, "courses"],
    queryFn: async () => {
      const res = await listCohortCourses(selectedCohortId);
      return res.data || [];
    },
    enabled: isAuthenticated && Boolean(selectedCohortId),
  });

  React.useEffect(() => {
    if (courses && courses.length > 0 && !selectedCourseId) {
      setSelectedCourseId(courses[0].id);
    }
  }, [courses, selectedCourseId]);

  // Query Break-It Labs for selected course
  const { data: labs, isLoading: labsLoading } = useQuery({
    queryKey: ["academy", "course", selectedCourseId, "labs"],
    queryFn: async () => {
      const res = await listCourseLabs(selectedCourseId);
      return res.data || [];
    },
    enabled: isAuthenticated && Boolean(selectedCourseId),
  });

  // Default to first lab
  React.useEffect(() => {
    if (labs && labs.length > 0 && !selectedLabId) {
      setSelectedLabId(labs[0].id);
    }
  }, [labs, selectedLabId]);

  const activeLab = labs?.find((l) => l.id === selectedLabId);

  // Query student exploit submissions for active lab
  const { data: submissionsData, isLoading: submissionsLoading } = useQuery({
    queryKey: ["academy", "lab", selectedLabId, "submissions"],
    queryFn: async () => {
      const res = await listLabSubmissions(selectedLabId);
      return res.data || [];
    },
    enabled: isAuthenticated && Boolean(selectedLabId),
  });

  // Mutation: Review Lab Submission
  const reviewMutation = useMutation({
    mutationFn: async ({
      submissionId,
      expectedRevisionId,
      expectedCurrentReviewId,
      decision,
      feedback,
    }: {
      submissionId: string;
      expectedRevisionId: string;
      expectedCurrentReviewId?: string;
      decision: "accepted" | "changes_requested";
      feedback: string;
    }) => {
      return await reviewLabSubmission(submissionId, {
        expectedRevisionId,
        expectedCurrentReviewId,
        decision,
        feedback,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["academy", "lab", selectedLabId, "submissions"],
      });
      setReviewingSubmission(null);
      setReviewFeedback("");
      setFeedbackSuccess("Exploit fix review recorded successfully.");
      setTimeout(() => setFeedbackSuccess(null), 4000);
    },
    onError: (err) => {
      setFeedbackError(
        isKybernApiError(err) ? err.message : "Failed to record lab review."
      );
      setTimeout(() => setFeedbackError(null), 5000);
    },
  });

  // Mutation: Select Lab Winner
  const selectWinnerMutation = useMutation({
    mutationFn: async ({
      submissionId,
      citation,
    }: {
      submissionId: string;
      citation: string;
    }) => {
      return await selectLabWinner(submissionId, { citation });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["academy", "lab", selectedLabId, "submissions"],
      });
      setWinnerSubmission(null);
      setWinnerCitation("");
      setFeedbackSuccess("Official winner selected and citation published to the course hall of fame!");
      setTimeout(() => setFeedbackSuccess(null), 5000);
    },
    onError: (err) => {
      setFeedbackError(
        isKybernApiError(err) ? err.message : "Failed to select lab winner."
      );
      setTimeout(() => setFeedbackError(null), 5000);
    },
  });

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-status-warning/10 text-status-warning border border-status-warning/30">
              <Bug className="h-3.5 w-3.5" />
              Exploit Analysis
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary mt-1">
            Break-It Labs Review
          </h1>
          <p className="text-sm text-text-muted mt-1">
            Evaluate learner exploit solutions, review bug fix PRs, and crown the official winning submission.
          </p>
        </div>
      </div>

      <InstructorNav />

      {/* Global Alerts */}
      {feedbackSuccess && (
        <div className="mb-6 p-4 rounded-card bg-status-success/10 border border-status-success/30 text-status-success flex items-start gap-3">
          <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm font-medium">{feedbackSuccess}</p>
        </div>
      )}
      {feedbackError && (
        <div className="mb-6 p-4 rounded-card bg-status-danger/10 border border-status-danger/30 text-status-danger flex items-start gap-3">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm font-medium">{feedbackError}</p>
        </div>
      )}

      {/* Filter Bar */}
      <div className="rounded-card border border-border-default bg-surface-raised p-4 mb-6 shadow-xs">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <label className="block text-[11px] font-semibold text-text-muted uppercase tracking-wider mb-1">
              Cohort
            </label>
            <select
              value={selectedCohortId}
              onChange={(e) => {
                setSelectedCohortId(e.target.value);
                setSelectedCourseId("");
                setSelectedLabId("");
              }}
              disabled={cohortsLoading}
              aria-label="Filter Cohort"
              className="h-9 px-3 py-1.5 text-xs rounded-control border border-border-default bg-surface-base text-text-primary focus:outline-none focus:ring-2 focus:ring-action-primary/20"
            >
              {cohorts?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-text-muted uppercase tracking-wider mb-1">
              Course
            </label>
            <select
              value={selectedCourseId}
              onChange={(e) => {
                setSelectedCourseId(e.target.value);
                setSelectedLabId("");
              }}
              disabled={coursesLoading || !selectedCohortId}
              aria-label="Filter Course"
              className="h-9 px-3 py-1.5 text-xs rounded-control border border-border-default bg-surface-base text-text-primary focus:outline-none focus:ring-2 focus:ring-action-primary/20 min-w-[220px]"
            >
              {courses?.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.name} ({course.code})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Grid: Lab Selector (Left) & Submissions Queue (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Labs List */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold tracking-tight text-text-primary uppercase tracking-wider">
            Active Labs ({labs?.length ?? 0})
          </h2>

          {labsLoading ? (
            <div className="p-8 text-center text-xs text-text-muted rounded-card border border-border-default bg-surface-raised">
              Loading labs...
            </div>
          ) : !labs || labs.length === 0 ? (
            <div className="p-8 text-center text-xs text-text-muted rounded-card border border-dashed border-border-default bg-surface-raised">
              <Bug className="h-8 w-8 mx-auto mb-2 text-text-muted opacity-50" />
              <p className="font-semibold text-text-primary">No labs configured</p>
              <p className="mt-1">Labs will appear here as scheduled across the course timeline.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {labs.map((lab) => {
                const isSelected = lab.id === selectedLabId;
                return (
                  <button
                    key={lab.id}
                    onClick={() => setSelectedLabId(lab.id)}
                    className={`w-full text-left p-4 rounded-card border transition-all ${
                      isSelected
                        ? "border-action-primary bg-action-primary/5 shadow-xs"
                        : "border-border-default bg-surface-raised hover:border-action-primary/30"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <p className="text-xs font-bold text-text-primary line-clamp-1">
                        {lab.title}
                      </p>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-status-warning/15 text-status-warning border border-status-warning/30 shrink-0 capitalize">
                        {lab.phase}
                      </span>
                    </div>

                    <p className="text-[11px] text-text-muted line-clamp-2 mb-2">
                      {lab.scenario}
                    </p>

                    <div className="flex items-center gap-2 text-[10px] text-text-muted">
                      <Clock className="h-3 w-3 text-action-primary" />
                      <span>Closes: {new Date(lab.closesAt).toLocaleDateString()}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Lab Details & Submissions Evaluation */}
        <div className="lg:col-span-2 space-y-4">
          {activeLab ? (
            <div className="rounded-card border border-border-default bg-surface-raised p-6 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border-default">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-text-primary">
                      {activeLab.title}
                    </h2>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-status-warning/10 text-status-warning capitalize">
                      Phase: {activeLab.phase}
                    </span>
                  </div>
                  <p className="text-xs text-text-muted mt-1">
                    Opens: {new Date(activeLab.opensAt).toLocaleString()} • Closes:{" "}
                    {new Date(activeLab.closesAt).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Lab Scenario & Official Solution (Instructor Privileged View) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-control border border-border-default bg-surface-base space-y-2">
                  <div className="flex items-center gap-2 text-action-primary font-semibold">
                    <ShieldAlert className="h-4 w-4" />
                    <span>Vulnerability Scenario</span>
                  </div>
                  <p className="text-text-muted leading-relaxed">
                    {activeLab.scenario}
                  </p>
                  <div className="pt-2">
                    <span className="text-[10px] font-mono text-text-muted bg-surface-raised px-2 py-1 rounded border border-border-default block truncate">
                      Artifact: {activeLab.brokenArtifact}
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-control border border-border-default bg-surface-base space-y-2">
                  <div className="flex items-center gap-2 text-status-success font-semibold">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Official Solution (Instructor View)</span>
                  </div>
                  <p className="text-text-muted leading-relaxed">
                    {activeLab.officialSolution || "Solution revealed once lab is closed."}
                  </p>
                </div>
              </div>

              {/* Exploit Submissions Queue */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-3">
                  Student Exploit Submissions ({submissionsData?.length ?? 0})
                </h3>

                {submissionsLoading ? (
                  <div className="text-center py-8 text-xs text-text-muted">
                    Loading student exploit fixes...
                  </div>
                ) : !submissionsData || submissionsData.length === 0 ? (
                  <div className="p-8 text-center text-xs text-text-muted border border-dashed border-border-default rounded-control bg-surface-base">
                    <User className="h-8 w-8 mx-auto mb-2 text-text-muted opacity-50" />
                    <p className="font-semibold text-text-primary">No submissions yet</p>
                    <p className="mt-1">Learners testing exploits will appear here as they submit patches.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {submissionsData.map((sub) => {
                      const latestReview =
                        sub.reviews && sub.reviews.length > 0
                          ? sub.reviews[sub.reviews.length - 1]
                          : null;
                      const latestRevision =
                        sub.revisions && sub.revisions.length > 0
                          ? sub.revisions[sub.revisions.length - 1]
                          : null;
                      const isWinner = Boolean(sub.winner);

                      return (
                        <div
                          key={sub.id}
                          className={`p-4 rounded-control border text-xs flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
                            isWinner
                              ? "border-status-warning bg-status-warning/5"
                              : "border-border-default bg-surface-base"
                          }`}
                        >
                          <div className="space-y-1.5 max-w-xl">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-text-primary">
                                {sub.student.firstName} {sub.student.lastName}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                  sub.status === "accepted"
                                    ? "bg-status-success/10 text-status-success"
                                    : sub.status === "changes_requested"
                                    ? "bg-status-danger/10 text-status-danger"
                                    : "bg-status-warning/10 text-status-warning"
                                }`}
                              >
                                {sub.status}
                              </span>
                              {isWinner && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-status-warning text-black">
                                  <Trophy className="h-3 w-3" />
                                  <span>Official Winner</span>
                                </span>
                              )}
                            </div>

                            <p className="text-[11px] text-text-muted">
                              Submitted: {new Date(sub.submittedAt).toLocaleString()} • Revision #{sub.revisionCount}
                            </p>

                            {latestRevision && (
                              <div className="p-2.5 rounded bg-surface-raised border border-border-default text-[11px] font-mono whitespace-pre-wrap max-h-28 overflow-y-auto">
                                {latestRevision.proposedFix}
                              </div>
                            )}

                            {latestReview && (
                              <div className="text-[11px] text-text-muted">
                                <span className="font-semibold text-text-primary">
                                  Review Feedback:
                                </span>{" "}
                                {latestReview.feedback}
                              </div>
                            )}

                            {sub.winner && (
                              <div className="p-2 rounded bg-status-warning/10 border border-status-warning/30 text-[11px] text-status-warning">
                                <span className="font-semibold">Citation:</span> {sub.winner.citation}
                              </div>
                            )}
                          </div>

                          <div className="shrink-0 flex items-center gap-2 flex-wrap">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => {
                                setReviewingSubmission(sub);
                                setReviewDecision(
                                  sub.status === "accepted"
                                    ? "accepted"
                                    : "accepted"
                                );
                                setReviewFeedback(latestReview?.feedback ?? "");
                              }}
                              className="gap-1.5"
                            >
                              <Award className="h-3.5 w-3.5" />
                              <span>{latestReview ? "Edit Review" : "Review Fix"}</span>
                            </Button>

                            {!isWinner && sub.status === "accepted" && (
                              <Button
                                variant="primary"
                                size="sm"
                                onClick={() => {
                                  setWinnerSubmission(sub);
                                  setWinnerCitation(
                                    `Awarded for fastest and most elegant root cause remediation of ${activeLab.title}.`
                                  );
                                }}
                                className="gap-1.5 bg-status-warning text-black hover:bg-status-warning/90 border-none"
                              >
                                <Trophy className="h-3.5 w-3.5" />
                                <span>Crown Winner</span>
                              </Button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-12 text-center text-xs text-text-muted rounded-card border border-border-default bg-surface-raised">
              Select a Break-It Lab on the left to evaluate exploit submissions.
            </div>
          )}
        </div>
      </div>

      {/* Modal: Review Lab Submission */}
      {reviewingSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-card border border-border-default bg-surface-raised p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border-default">
              <h3 className="text-base font-bold text-text-primary flex items-center gap-2">
                <Award className="h-5 w-5 text-action-primary" />
                <span>
                  Review Exploit: {reviewingSubmission.student.firstName}{" "}
                  {reviewingSubmission.student.lastName}
                </span>
              </h3>
              <button
                onClick={() => setReviewingSubmission(null)}
                className="text-text-muted hover:text-text-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                reviewMutation.mutate({
                  submissionId: reviewingSubmission.id,
                  expectedRevisionId: reviewingSubmission.currentRevisionId,
                  expectedCurrentReviewId: reviewingSubmission.currentReviewId ?? undefined,
                  decision: reviewDecision,
                  feedback: reviewFeedback.trim(),
                });
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="block font-semibold text-text-muted uppercase tracking-wider mb-1.5">
                  Decision *
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setReviewDecision("accepted")}
                    className={`py-2 px-3 rounded-control text-xs font-semibold border transition-all ${
                      reviewDecision === "accepted"
                        ? "bg-status-success/15 border-status-success text-status-success shadow-xs"
                        : "border-border-default bg-surface-base text-text-muted"
                    }`}
                  >
                    Accept Exploit Fix
                  </button>
                  <button
                    type="button"
                    onClick={() => setReviewDecision("changes_requested")}
                    className={`py-2 px-3 rounded-control text-xs font-semibold border transition-all ${
                      reviewDecision === "changes_requested"
                        ? "bg-status-danger/15 border-status-danger text-status-danger shadow-xs"
                        : "border-border-default bg-surface-base text-text-muted"
                    }`}
                  >
                    Request Changes
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-text-muted uppercase tracking-wider mb-1.5">
                  Evaluation Feedback *
                </label>
                <textarea
                  className="w-full rounded-control border border-border-default bg-surface-base px-3 py-2 text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-action-primary/20 min-h-[90px]"
                  placeholder="Detail whether the patch effectively mitigates the vulnerability without causing regression."
                  value={reviewFeedback}
                  onChange={(e) => setReviewFeedback(e.target.value)}
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border-default">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setReviewingSubmission(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={reviewMutation.isPending}
                  className="gap-1.5"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    {reviewMutation.isPending ? "Saving..." : "Submit Review"}
                  </span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Select Lab Winner */}
      {winnerSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-card border border-border-default bg-surface-raised p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border-default">
              <h3 className="text-base font-bold text-text-primary flex items-center gap-2 text-status-warning">
                <Trophy className="h-5 w-5" />
                <span>Crown Lab Winner</span>
              </h3>
              <button
                onClick={() => setWinnerSubmission(null)}
                className="text-text-muted hover:text-text-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-text-muted">
              Select <strong>{winnerSubmission.student.firstName} {winnerSubmission.student.lastName}</strong> as the official winner for <strong>{activeLab?.title}</strong>. This citation will be pinned publicly.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                selectWinnerMutation.mutate({
                  submissionId: winnerSubmission.id,
                  citation: winnerCitation.trim(),
                });
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="block font-semibold text-text-muted uppercase tracking-wider mb-1.5">
                  Official Winner Citation *
                </label>
                <textarea
                  className="w-full rounded-control border border-border-default bg-surface-base px-3 py-2 text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-action-primary/20 min-h-[90px]"
                  placeholder="e.g. Awarded for cleanest fix under concurrent race conditions."
                  value={winnerCitation}
                  onChange={(e) => setWinnerCitation(e.target.value)}
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border-default">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setWinnerSubmission(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={selectWinnerMutation.isPending}
                  className="gap-1.5 bg-status-warning text-black hover:bg-status-warning/90 border-none"
                >
                  <Trophy className="h-4 w-4" />
                  <span>
                    {selectWinnerMutation.isPending ? "Declaring..." : "Crown Official Winner"}
                  </span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
