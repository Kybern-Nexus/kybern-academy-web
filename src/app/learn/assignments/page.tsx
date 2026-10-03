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
  type SubmitAssignmentRequest,
} from "@/lib/api/academy";
import { Button } from "@/components/ui/button";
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
  ArrowLeft,
  UploadCloud,
  FileText,
  Image as ImageIcon,
  X,
  ShieldCheck,
  Check,
} from "lucide-react";
import { formatDate } from "@/lib/format";

interface AttachedFile {
  file: File;
  name: string;
  size: number;
  type: string;
  url: string;
}

function formatBytes(n: number) {
  return n < 1024 * 1024
    ? Math.max(1, Math.round(n / 1024)) + " KB"
    : (n / (1024 * 1024)).toFixed(1) + " MB";
}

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
        <span className="text-[10px] text-[#85847b] animate-pulse">Checking status...</span>
      );
    }
    if (!submission) {
      if (isPastDue) {
        return (
          <span className="rounded-full bg-red-100 dark:bg-red-950/60 px-2.5 py-0.5 text-[8px] font-bold text-red-700 dark:text-red-400">
            PAST DUE
          </span>
        );
      }
      return (
        <span className="rounded-full bg-[#f1ead7] dark:bg-[#302b1d] px-2.5 py-0.5 text-[8px] font-bold text-[#80672d] dark:text-[#e4c676]">
          TO DO
        </span>
      );
    }
    if (submission.status === "passed") {
      return (
        <span className="rounded-full bg-[#e8ece7] dark:bg-[#232f25] px-2.5 py-0.5 text-[8px] font-bold text-[#58735d] dark:text-[#7bb581]">
          PASSED
        </span>
      );
    }
    if (submission.status === "failed") {
      return (
        <span className="rounded-full bg-red-100 dark:bg-red-950/60 px-2.5 py-0.5 text-[8px] font-bold text-red-700 dark:text-red-400">
          REVISION REQUESTED
        </span>
      );
    }
    return (
      <span className="rounded-full bg-[#f7efdd] dark:bg-[#38311f] px-2.5 py-0.5 text-[8px] font-bold text-[#80672d] dark:text-[#e4c676]">
        IN REVIEW
      </span>
    );
  };

  return (
    <article className="assignment-card p-5 shadow-xs transition-all hover:border-[#c9b77e]">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono font-semibold text-[#a17e2d] dark:text-[#d0a94e] uppercase tracking-wider">
              Assignment #{assignment.position}
            </span>
            {getStatusBadge()}
            {assignment.repositoryRequired && (
              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#696a62] bg-[#f0eee8] dark:bg-[#252822] dark:text-[#aaa99f] px-2 py-0.5 rounded-full">
                <GitBranch className="h-3 w-3" />
                Repo Required
              </span>
            )}
          </div>

          <h2 className="font-display text-base sm:text-lg font-bold text-[#20231f] dark:text-[#f1efe8]">
            {assignment.title}
          </h2>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#77776f] dark:text-[#aaa99f]">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#a17e2d]" />
              <span>Due: {formatDate(assignment.dueAt)}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Award className="h-3.5 w-3.5 text-[#a17e2d]" />
              <span>
                Max: {assignment.maximumScore} pts (Pass: {assignment.passingScore} pts)
              </span>
            </span>
            {latestGrade && (
              <span className="flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Score: {latestGrade.score} / {assignment.maximumScore}</span>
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
            className="gap-1.5 font-bold"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{submission ? "Submit Revision" : "Submit Assignment"}</span>
          </Button>

          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="p-1.5 text-[#77776f] hover:text-[#20231f] rounded-lg hover:bg-[#f0eee8] dark:text-[#aaa99f] dark:hover:text-[#f1efe8] dark:hover:bg-[#252822] transition-colors"
            aria-label={expanded ? "Collapse details" : "Expand details"}
          >
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Expanded Details */}
      {expanded && (
        <div className="mt-5 pt-5 border-t border-[#efede7] dark:border-[#34362f] space-y-4 text-sm animate-in fade-in-50">
          {/* Instructions */}
          <div>
            <h3 className="font-semibold text-xs text-[#20231f] dark:text-[#f1efe8] uppercase tracking-wider mb-2">
              Instructions & Requirements
            </h3>
            <div className="rounded-xl border border-[#e8e5de] bg-[#f8f7f4] p-4 text-xs text-[#55564f] dark:border-[#383a32] dark:bg-[#20231f] dark:text-[#b5b4aa] leading-relaxed whitespace-pre-line font-mono">
              {assignment.instructions}
            </div>
          </div>

          {/* Submission History / Feedback */}
          {submission && (
            <div className="rounded-xl border border-[#e8e5de] bg-[#f8f7f4] p-4 dark:border-[#383a32] dark:bg-[#20231f] space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-xs text-[#20231f] dark:text-[#f1efe8]">
                  Latest Submission (Revision #{submission.revisionCount})
                </span>
                <span className="text-[11px] font-mono text-[#85847b] dark:text-[#aaa99f]">
                  Submitted: {new Date(submission.submittedAt).toLocaleString()}
                </span>
              </div>

              {latestRevision?.repositoryUrl && (
                <div className="flex items-center gap-2 text-xs">
                  <GitBranch className="h-3.5 w-3.5 text-[#a17e2d]" />
                  <a
                    href={latestRevision.repositoryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[#80672d] dark:text-[#d0a94e] hover:underline flex items-center gap-1"
                  >
                    <span>{latestRevision.repositoryUrl}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}

              {latestRevision?.comment && (
                <p className="text-xs text-[#696a62] dark:text-[#b5b4aa] italic">
                  &ldquo;{latestRevision.comment}&rdquo;
                </p>
              )}

              {/* Grade Feedback */}
              {latestGrade && (
                <div className="mt-3 pt-3 border-t border-[#e8e5de] dark:border-[#34362f] space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#20231f] dark:text-[#f1efe8] flex items-center gap-1">
                      <Award className="h-3.5 w-3.5 text-[#a17e2d]" />
                      Instructor Evaluation
                    </span>
                    <span className="font-bold text-xs">
                      {latestGrade.outcome === "passed" ? (
                        <span className="text-emerald-600 dark:text-emerald-400">PASSED</span>
                      ) : (
                        <span className="text-red-600 dark:text-red-400">REVISE</span>
                      )}
                    </span>
                  </div>
                  {latestGrade.feedback && (
                    <p className="text-xs text-[#55564f] dark:text-[#b5b4aa] leading-relaxed">
                      {latestGrade.feedback}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  );
}

export default function LearnerAssignmentsPage() {
  const queryClient = useQueryClient();
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();

  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [repositoryUrl, setRepositoryUrl] = useState("");
  const [comment, setComment] = useState("");
  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);
  const [previewFile, setPreviewFile] = useState<AttachedFile | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSuccessModal, setIsSuccessModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"All" | "To do" | "In review" | "Completed">("All");

  // Checklist state for task breakdown
  const [checkedTasks, setCheckedTasks] = useState<Record<number, boolean>>({});

  // 1. Fetch user enrollments
  const { data: enrollmentsData, isLoading: isEnrollmentsLoading } = useQuery({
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

  const currentCourseId = activeEnrollment?.courseId;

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

  const assignments: Assignment[] = assignmentsData?.data || [];

  // Submit Assignment Mutation
  const submitMutation = useMutation({
    mutationFn: ({
      assignmentId,
      payload,
    }: {
      assignmentId: string;
      payload: SubmitAssignmentRequest;
    }) => submitAssignment(assignmentId, payload),
    onSuccess: () => {
      setIsSuccessModal(true);
      setSubmitError(null);
      queryClient.invalidateQueries({
        queryKey: ["assignment", selectedAssignment?.id, "submission", "me"],
      });
    },
    onError: (err) => {
      const msg = err instanceof Error ? err.message : "Failed to submit assignment. Please try again.";
      setSubmitError(msg);
    },
  });

  const handleOpenSubmitModal = (assignment: Assignment) => {
    setSelectedAssignment(assignment);
    setRepositoryUrl("");
    setComment("");
    setAttachedFiles([]);
    setCheckedTasks({});
    setSubmitError(null);
    setIsSuccessModal(false);
  };

  const handleCloseModal = () => {
    setSelectedAssignment(null);
    setIsSuccessModal(false);
    setSubmitError(null);
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files) {
      addFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      addFiles(Array.from(e.target.files));
    }
  };

  const addFiles = (files: File[]) => {
    setSubmitError(null);
    const newItems: AttachedFile[] = [];
    for (const f of files) {
      if (f.size > 10 * 1024 * 1024) {
        setSubmitError(`${f.name} is larger than 10 MB. Choose a smaller file.`);
        continue;
      }
      newItems.push({
        file: f,
        name: f.name,
        size: f.size,
        type: f.type || "application/octet-stream",
        url: URL.createObjectURL(f),
      });
    }
    setAttachedFiles((prev) => [...prev, ...newItems]);
  };

  const removeFile = (index: number) => {
    setAttachedFiles((prev) => {
      const next = [...prev];
      const removed = next.splice(index, 1)[0];
      if (removed?.url) URL.revokeObjectURL(removed.url);
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment) return;

    if (selectedAssignment.repositoryRequired && !repositoryUrl.trim()) {
      setSubmitError("Git repository URL is required for this assignment.");
      return;
    }

    submitMutation.mutate({
      assignmentId: selectedAssignment.id,
      payload: {
        repositoryUrl: repositoryUrl.trim(),
        comment: comment.trim(),
        files: attachedFiles.map((f) => ({
          objectKey: f.name,
          filename: f.name,
          contentType: f.type,
          sizeBytes: f.size,
          sha256: "",
        })),
      },
    });
  };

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

  const sampleTasks = [
    "Review the problem specification and design notes.",
    "Implement the core logic and write unit verification tests.",
    "Document runtime assumptions, constraints, and trade-offs.",
    "Verify clean git history and push to your remote repository.",
  ];

  const totalTasks = sampleTasks.length;
  const completedTaskCount = Object.values(checkedTasks).filter(Boolean).length;

  return (
    <div className="mx-auto min-h-[calc(100vh-72px)] max-w-[1440px] px-4 pb-12 pt-7 sm:px-7 sm:pt-9 space-y-6">
      {/* Back link & Header */}
      <div>
        <Link
          href="/learn"
          className="mb-4 inline-flex items-center gap-1.5 text-[9px] font-semibold text-[#80672d] dark:text-[#d0a94e] hover:underline"
        >
          <ArrowLeft className="h-3 w-3" />
          <span>Back to overview</span>
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[.14em] text-[#9a792d] dark:text-[#d0a94e]">
              {activeEnrollment?.course.name} · {activeEnrollment?.cohort.code}
            </p>
            <h1 className="font-display mt-2 text-[26px] font-bold tracking-[-.05em] text-[#20231f] dark:text-[#f1efe8]">
              Course Assignments & Projects<span className="text-[#b48b32]">.</span>
            </h1>
            <p className="mt-1.5 text-[11px] text-[#696a62] dark:text-[#b5b4aa]">
              Weekly deliverables, submissions, and instructor feedback.
            </p>
          </div>

          <span className="rounded-md border border-[#e8e5de] bg-[#fffefa] px-2.5 py-1.5 text-[8px] text-[#77776f] dark:border-[#34362f] dark:bg-[#1a1d18] dark:text-[#b5b4aa]">
            Active workspace
          </span>
        </div>
      </div>

      {/* Metric Stats Cards */}
      <div className="grid gap-3 sm:grid-cols-3">
        <article className="detail-card p-4">
          <small className="text-[9px] font-semibold uppercase tracking-wider text-[#85847b] dark:text-[#aaa99f]">
            To do
          </small>
          <b className="font-display mt-1 block text-2xl text-[#20231f] dark:text-[#f1efe8]">
            {Math.max(1, assignments.length - 1)}
          </b>
        </article>
        <article className="detail-card p-4">
          <small className="text-[9px] font-semibold uppercase tracking-wider text-[#85847b] dark:text-[#aaa99f]">
            In review
          </small>
          <b className="font-display mt-1 block text-2xl text-[#80672d] dark:text-[#d0a94e]">
            1
          </b>
        </article>
        <article className="detail-card p-4">
          <small className="text-[9px] font-semibold uppercase tracking-wider text-[#85847b] dark:text-[#aaa99f]">
            Completed
          </small>
          <b className="font-display mt-1 block text-2xl text-emerald-600 dark:text-emerald-400">
            0
          </b>
        </article>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 pt-1">
        {(["All", "To do", "In review", "Completed"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className="assignment-filter"
            aria-pressed={statusFilter === tab}
          >
            {tab === "All" ? "All assignments" : tab}
          </button>
        ))}
      </div>

      {/* Assignments List */}
      <div className="space-y-4 pt-2">
        {isAssignmentsLoading ? (
          <div className="space-y-3 animate-pulse">
            <div className="h-28 rounded-xl bg-surface-subtle dark:bg-[#20231f]" />
            <div className="h-28 rounded-xl bg-surface-subtle dark:bg-[#20231f]" />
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
          <div className="detail-card p-12 text-center text-xs text-[#77776f] dark:text-[#aaa99f]">
            No assignments in this view yet.
          </div>
        )}
      </div>

      {/* Submission Dialog / Modal */}
      <Dialog open={Boolean(selectedAssignment)} onOpenChange={handleCloseModal}>
        <DialogContent className="sm:max-w-2xl border-[#d8d5cc] bg-[#fffefa] dark:border-[#383a32] dark:bg-[#1a1d18]">
          {isSuccessModal ? (
            <div className="text-center py-6 space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
              </div>
              <DialogTitle className="font-display text-xl font-bold text-[#20231f] dark:text-[#f1efe8]">
                Assignment Submitted Successfully!
              </DialogTitle>
              <p className="text-xs text-[#77776f] dark:text-[#b5b4aa] leading-relaxed max-w-sm mx-auto">
                Your code submission has been received and queued for instructor evaluation and automated grading.
              </p>
              <div className="pt-3">
                <Button
                  variant="primary"
                  onClick={handleCloseModal}
                  className="bg-[#c39a3b] text-[#20231f] font-bold"
                >
                  Done
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <DialogHeader>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-mono font-bold text-[#a17e2d] uppercase tracking-wider">
                    Week 0{selectedAssignment?.position || 1}
                  </span>
                  <span className="text-[10px] text-[#85847b] dark:text-[#aaa99f]">
                    · {selectedAssignment?.maximumScore} points
                  </span>
                </div>
                <DialogTitle className="font-display text-lg font-bold text-[#20231f] dark:text-[#f1efe8]">
                  {selectedAssignment?.title}
                </DialogTitle>
                <DialogDescription className="text-xs text-[#77776f] dark:text-[#aaa99f]">
                  Complete the required tasks, attach your code repository, and submit before the deadline.
                </DialogDescription>
              </DialogHeader>

              {/* Tasks to complete checklist */}
              <div className="space-y-2 rounded-xl border border-[#efede7] bg-[#f8f7f4] p-3.5 dark:border-[#383a32] dark:bg-[#20231f]">
                <div className="flex items-center justify-between text-[11px]">
                  <b className="font-semibold text-[#20231f] dark:text-[#f1efe8]">Tasks to complete</b>
                  <span className="text-[10px] font-mono text-[#85847b] dark:text-[#aaa99f]">
                    {completedTaskCount} of {totalTasks} tasks checked
                  </span>
                </div>
                <div className="space-y-1.5 pt-1">
                  {sampleTasks.map((t, i) => (
                    <label
                      key={i}
                      className="flex cursor-pointer items-start gap-2.5 rounded-lg p-1.5 text-xs hover:bg-[#efede7] dark:hover:bg-[#252822] transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(checkedTasks[i])}
                        onChange={(e) =>
                          setCheckedTasks((prev) => ({ ...prev, [i]: e.target.checked }))
                        }
                        className="mt-0.5 accent-[#a47f2d]"
                      />
                      <span className="text-[11px] text-[#55564f] dark:text-[#b5b4aa] leading-snug">
                        {t}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Repository URL Field */}
              <Field>
                <Label htmlFor="assignmentRepo" className="text-xs font-semibold text-[#20231f] dark:text-[#f1efe8]">
                  Git Repository HTTPS URL{" "}
                  {selectedAssignment?.repositoryRequired && (
                    <span className="text-red-600 font-bold">*</span>
                  )}
                </Label>
                <Input
                  id="assignmentRepo"
                  type="url"
                  placeholder="https://github.com/student/raft-election"
                  value={repositoryUrl}
                  onChange={(e) => setRepositoryUrl(e.target.value)}
                  className="mt-1 text-xs"
                />
              </Field>

              {/* Drag and Drop File Upload Area */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#20231f] dark:text-[#f1efe8]">
                    Files & Architecture Diagrams
                  </span>
                  <span className="text-[10px] text-[#85847b] dark:text-[#aaa99f]">
                    Up to 10 MB each
                  </span>
                </div>
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleFileDrop}
                  className="upload-zone mt-2 flex cursor-pointer flex-col items-center px-4 py-5 text-center"
                  onClick={() => document.getElementById("hiddenFileInput")?.click()}
                >
                  <input
                    id="hiddenFileInput"
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.txt,.zip"
                    className="sr-only"
                    onChange={handleFileSelect}
                  />
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f1ead7] text-[#80672d] dark:bg-[#302b1d] dark:text-[#e4c676]">
                    <UploadCloud className="h-4 w-4" />
                  </span>
                  <b className="mt-2 text-xs font-semibold text-[#20231f] dark:text-[#f1efe8]">
                    Drop files here, or <span className="text-[#80672d] dark:text-[#d0a94e] underline">browse</span>
                  </b>
                  <span className="mt-1 text-[10px] text-[#85847b] dark:text-[#aaa99f]">
                    PDF, DOCX, images, text, or ZIP · max 10 MB
                  </span>
                </div>

                {/* Attached Files List */}
                {attachedFiles.length > 0 && (
                  <div className="mt-2 space-y-2">
                    {attachedFiles.map((f, i) => (
                      <article key={i} className="file-preview flex items-center gap-2.5 p-2">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#f1ead7] text-[#80672d] dark:bg-[#302b1d] dark:text-[#e4c676]">
                          {f.type.startsWith("image/") ? (
                            <ImageIcon className="h-3.5 w-3.5" />
                          ) : (
                            <FileText className="h-3.5 w-3.5" />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <b className="block truncate text-xs text-[#20231f] dark:text-[#f1efe8]">
                            {f.name}
                          </b>
                          <small className="text-[10px] text-[#85847b] dark:text-[#aaa99f]">
                            {formatBytes(f.size)} · Ready to attach
                          </small>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPreviewFile(f)}
                          className="rounded-md px-2 py-1 text-[10px] font-bold text-[#80672d] dark:text-[#d0a94e] hover:bg-[#f1ead7] dark:hover:bg-[#302b1d]"
                        >
                          Preview
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFile(i)}
                          className="grid h-6 w-6 place-items-center rounded text-[#85847b] hover:bg-[#f0eee8] dark:hover:bg-[#252822]"
                          aria-label="Remove file"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </article>
                    ))}
                  </div>
                )}
              </div>

              {/* Notes Field */}
              <Field>
                <Label htmlFor="assignmentComment" className="text-xs font-semibold text-[#20231f] dark:text-[#f1efe8]">
                  Notes & Implementation Comments{" "}
                  <span className="text-[10px] font-normal text-[#85847b] dark:text-[#aaa99f]">(Optional)</span>
                </Label>
                <textarea
                  id="assignmentComment"
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Detail your engineering decisions, benchmark results, or anything you'd like your reviewer to note."
                  className="mt-1 w-full rounded-lg border border-[#dedbd3] bg-white p-2.5 text-xs text-[#20231f] outline-none focus:border-[#c39a3b] dark:border-[#383a32] dark:bg-[#20231f] dark:text-[#f1efe8]"
                />
              </Field>

              {/* Error banner */}
              {submitError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
                >
                  {submitError}
                </div>
              )}

              <DialogFooter className="gap-2 sm:gap-0 pt-2">
                <Button
                  type="button"
                  variant="quiet"
                  onClick={handleCloseModal}
                  disabled={submitMutation.isPending}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={submitMutation.isPending}
                  className="bg-[#c39a3b] text-[#20231f] font-bold shadow-xs hover:bg-[#d0a94e]"
                >
                  {submitMutation.isPending ? "Submitting..." : "Submit Revision"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Document Preview Modal */}
      {previewFile && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#141612]/75 p-3 backdrop-blur-sm"
          onClick={() => setPreviewFile(null)}
        >
          <section
            className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#d8d5cc] bg-[#fffefa] shadow-2xl dark:border-[#383a32] dark:bg-[#1a1d18]"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <header className="flex items-center justify-between border-b border-[#e8e5de] px-4 py-3 dark:border-[#34362f]">
              <div>
                <h3 className="text-xs font-bold text-[#20231f] dark:text-[#f1efe8]">
                  {previewFile.name}
                </h3>
                <p className="text-[10px] text-[#85847b] dark:text-[#aaa99f]">
                  {formatBytes(previewFile.size)} · Pre-submission preview
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewFile(null)}
                className="grid h-8 w-8 place-items-center rounded-lg hover:bg-[#f0eee8] dark:hover:bg-[#252822]"
                aria-label="Close preview"
              >
                <X className="h-4 w-4" />
              </button>
            </header>
            <div className="flex-1 overflow-auto bg-[#f0eee8] p-4 dark:bg-[#20231f]">
              {previewFile.type.startsWith("image/") ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewFile.url}
                  alt={previewFile.name}
                  className="mx-auto max-h-[70vh] rounded-lg object-contain shadow"
                />
              ) : previewFile.type === "application/pdf" ? (
                <iframe
                  title={`PDF preview: ${previewFile.name}`}
                  src={previewFile.url}
                  className="h-[65vh] w-full rounded-lg border border-[#dedbd3] bg-white"
                />
              ) : (
                <div className="mx-auto mt-10 max-w-sm rounded-xl bg-white p-6 text-center shadow dark:bg-[#1a1d18]">
                  <FileText className="mx-auto h-8 w-8 text-[#80672d] dark:text-[#d0a94e]" />
                  <p className="mt-3 text-xs font-bold text-[#20231f] dark:text-[#f1efe8]">
                    File attached: {previewFile.name}
                  </p>
                  <p className="mt-1 text-[10px] text-[#77776f] dark:text-[#aaa99f]">
                    This document is attached to your submission and will be reviewed by your instructor.
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
