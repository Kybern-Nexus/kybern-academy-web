"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import {
  listCohorts,
  listCohortCourses,
  listCourseAssignments,
  createAssignment,
  listAssignmentSubmissions,
  gradeAssignmentSubmission,
  getPublishedCourseCurriculum,
  type Cohort,
  type Course,
  type Assignment,
  type AssignmentSubmissionRosterEntry,
  type AssignmentDraftRequest,
} from "@/lib/api/academy";
import { InstructorNav } from "@/components/instructor/instructor-nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  ClipboardCheck,
  Plus,
  CheckCircle2,
  AlertCircle,
  Clock,
  Award,
  ExternalLink,
  Code2,
  FileText,
  User,
  X,
  Search,
  BookOpen,
} from "lucide-react";
import { isKybernApiError } from "@/lib/errors";

export default function InstructorAssignmentsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const [selectedCohortId, setSelectedCohortId] = React.useState<string>("");
  const [selectedCourseId, setSelectedCourseId] = React.useState<string>("");
  const [selectedAssignmentId, setSelectedAssignmentId] = React.useState<string>("");

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);
  const [gradingSubmission, setGradingSubmission] =
    React.useState<AssignmentSubmissionRosterEntry | null>(null);

  // Form states for creating assignment
  const [targetWeekId, setTargetWeekId] = React.useState<string>("");
  const [assignmentTitle, setAssignmentTitle] = React.useState<string>("");
  const [instructions, setInstructions] = React.useState<string>("");
  const [position, setPosition] = React.useState<number>(1);
  const [opensAt, setOpensAt] = React.useState<string>("");
  const [dueAt, setDueAt] = React.useState<string>("");
  const [maximumScore, setMaximumScore] = React.useState<number>(100);
  const [passingScore, setPassingScore] = React.useState<number>(70);
  const [repositoryRequired, setRepositoryRequired] = React.useState<boolean>(true);
  const [filesAllowed, setFilesAllowed] = React.useState<boolean>(false);
  const [maximumFiles, setMaximumFiles] = React.useState<number>(0);

  // Form states for grading
  const [gradeScore, setGradeScore] = React.useState<number>(85);
  const [gradeFeedback, setGradeFeedback] = React.useState<string>("");

  const [feedbackSuccess, setFeedbackSuccess] = React.useState<string | null>(null);
  const [feedbackError, setFeedbackError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login?redirect=/instructor/assignments");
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

  // Query published curriculum to select week
  const { data: publishedCurriculum } = useQuery({
    queryKey: ["academy", "course", selectedCourseId, "curriculum"],
    queryFn: async () => {
      const res = await getPublishedCourseCurriculum(selectedCourseId);
      return res.data;
    },
    enabled: isAuthenticated && Boolean(selectedCourseId),
  });

  React.useEffect(() => {
    if (
      publishedCurriculum?.weeks &&
      publishedCurriculum.weeks.length > 0 &&
      !targetWeekId
    ) {
      setTargetWeekId(publishedCurriculum.weeks[0].id);
    }
  }, [publishedCurriculum, targetWeekId]);

  // Query assignments for selected course
  const { data: assignments, isLoading: assignmentsLoading } = useQuery({
    queryKey: ["academy", "course", selectedCourseId, "assignments"],
    queryFn: async () => {
      const res = await listCourseAssignments(selectedCourseId);
      return res.data || [];
    },
    enabled: isAuthenticated && Boolean(selectedCourseId),
  });

  // Default to first assignment
  React.useEffect(() => {
    if (assignments && assignments.length > 0 && !selectedAssignmentId) {
      setSelectedAssignmentId(assignments[0].id);
    }
  }, [assignments, selectedAssignmentId]);

  const activeAssignment = assignments?.find((a) => a.id === selectedAssignmentId);

  // Query submissions for selected assignment
  const { data: submissionsData, isLoading: submissionsLoading } = useQuery({
    queryKey: ["academy", "assignment", selectedAssignmentId, "submissions"],
    queryFn: async () => {
      const res = await listAssignmentSubmissions(selectedAssignmentId);
      return res.data || [];
    },
    enabled: isAuthenticated && Boolean(selectedAssignmentId),
  });

  // Mutation: Create Assignment
  const createAssignmentMutation = useMutation({
    mutationFn: async (payload: AssignmentDraftRequest) => {
      return await createAssignment(selectedCourseId, targetWeekId, payload);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["academy", "course", selectedCourseId, "assignments"],
      });
      setIsCreateModalOpen(false);
      setAssignmentTitle("");
      setInstructions("");
      setFeedbackSuccess("Assignment successfully drafted and added to the curriculum week.");
      setSelectedAssignmentId(data.data.id);
      setTimeout(() => setFeedbackSuccess(null), 4000);
    },
    onError: (err) => {
      setFeedbackError(
        isKybernApiError(err) ? err.message : "Failed to create assignment."
      );
      setTimeout(() => setFeedbackError(null), 5000);
    },
  });

  // Mutation: Grade Assignment Submission
  const gradeSubmissionMutation = useMutation({
    mutationFn: async ({
      submissionId,
      expectedRevisionId,
      expectedCurrentGradeId,
      score,
      feedback,
    }: {
      submissionId: string;
      expectedRevisionId: string;
      expectedCurrentGradeId?: string;
      score: number;
      feedback: string;
    }) => {
      return await gradeAssignmentSubmission(submissionId, {
        expectedRevisionId,
        expectedCurrentGradeId,
        score,
        feedback,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["academy", "assignment", selectedAssignmentId, "submissions"],
      });
      setGradingSubmission(null);
      setGradeFeedback("");
      setFeedbackSuccess("Submission successfully graded and feedback recorded.");
      setTimeout(() => setFeedbackSuccess(null), 4000);
    },
    onError: (err) => {
      setFeedbackError(
        isKybernApiError(err) ? err.message : "Failed to record submission grade."
      );
      setTimeout(() => setFeedbackError(null), 5000);
    },
  });

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-action-primary/10 text-action-primary border border-action-primary/30">
              <ClipboardCheck className="h-3.5 w-3.5" />
              Instructor Evaluation
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary mt-1">
            Assignments & Grading Queue
          </h1>
          <p className="text-sm text-text-muted mt-1">
            Author weekly coding deliverables, inspect learner repositories, and grade student submissions.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            const now = new Date();
            const openIso = now.toISOString().slice(0, 16);
            const due = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
            const dueIso = due.toISOString().slice(0, 16);
            setOpensAt(openIso);
            setDueAt(dueIso);
            setIsCreateModalOpen(true);
          }}
          disabled={!selectedCourseId}
          className="gap-2 shadow-xs"
        >
          <Plus className="h-4 w-4" />
          <span>Create Assignment</span>
        </Button>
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

      {/* Course & Cohort Selector Bar */}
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
                setSelectedAssignmentId("");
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
                setSelectedAssignmentId("");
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

      {/* Main Content Layout: Assignment Selector (Left) & Submissions Queue (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Course Assignments List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold tracking-tight text-text-primary uppercase tracking-wider">
              Course Assignments ({assignments?.length ?? 0})
            </h2>
          </div>

          {assignmentsLoading ? (
            <div className="p-8 text-center text-xs text-text-muted rounded-card border border-border-default bg-surface-raised">
              Loading assignments...
            </div>
          ) : !assignments || assignments.length === 0 ? (
            <div className="p-8 text-center text-xs text-text-muted rounded-card border border-dashed border-border-default bg-surface-raised">
              <ClipboardCheck className="h-8 w-8 mx-auto mb-2 text-text-muted opacity-50" />
              <p className="font-semibold text-text-primary">No assignments found</p>
              <p className="mt-1">Create an assignment against an approved curriculum week.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {assignments.map((assignment) => {
                const isSelected = assignment.id === selectedAssignmentId;
                return (
                  <button
                    key={assignment.id}
                    onClick={() => setSelectedAssignmentId(assignment.id)}
                    className={`w-full text-left p-4 rounded-card border transition-all ${
                      isSelected
                        ? "border-action-primary bg-action-primary/5 shadow-xs"
                        : "border-border-default bg-surface-raised hover:border-action-primary/30"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <p className="text-xs font-bold text-text-primary line-clamp-1">
                        {assignment.title}
                      </p>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-surface-subtle text-text-muted shrink-0">
                        {assignment.maximumScore} pts
                      </span>
                    </div>

                    <p className="text-[11px] text-text-muted line-clamp-2 mb-2">
                      {assignment.instructions}
                    </p>

                    <div className="flex items-center gap-3 text-[10px] text-text-muted">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3 text-action-primary" />
                        <span>Due: {new Date(assignment.dueAt).toLocaleDateString()}</span>
                      </span>
                      <span>Passing: {assignment.passingScore}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Active Assignment Submissions Queue */}
        <div className="lg:col-span-2 space-y-4">
          {activeAssignment ? (
            <div className="rounded-card border border-border-default bg-surface-raised p-6 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-border-default">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-text-primary">
                      {activeAssignment.title}
                    </h2>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-action-primary/10 text-action-primary">
                      Max: {activeAssignment.maximumScore} pts (Pass: {activeAssignment.passingScore})
                    </span>
                  </div>
                  <p className="text-xs text-text-muted mt-1">
                    Opens: {new Date(activeAssignment.opensAt).toLocaleString()} • Due:{" "}
                    {new Date(activeAssignment.dueAt).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="mb-6 bg-surface-base p-4 rounded-control border border-border-default text-xs text-text-muted leading-relaxed">
                <p className="font-semibold text-text-primary mb-1">Instructions:</p>
                <p>{activeAssignment.instructions}</p>
              </div>

              {/* Submissions Roster */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-3">
                  Student Submissions ({submissionsData?.length ?? 0})
                </h3>

                {submissionsLoading ? (
                  <div className="text-center py-8 text-xs text-text-muted">
                    Loading student submissions...
                  </div>
                ) : !submissionsData || submissionsData.length === 0 ? (
                  <div className="p-8 text-center text-xs text-text-muted border border-dashed border-border-default rounded-control bg-surface-base">
                    <User className="h-8 w-8 mx-auto mb-2 text-text-muted opacity-50" />
                    <p className="font-semibold text-text-primary">No submissions yet</p>
                    <p className="mt-1">Enrolled students will appear here once they submit their repositories.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {submissionsData.map((sub) => {
                      const latestGrade =
                        sub.grades && sub.grades.length > 0
                          ? sub.grades[sub.grades.length - 1]
                          : null;
                      const latestRevision =
                        sub.revisions && sub.revisions.length > 0
                          ? sub.revisions[sub.revisions.length - 1]
                          : null;

                      return (
                        <div
                          key={sub.id}
                          className="p-4 rounded-control border border-border-default bg-surface-base flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-text-primary">
                                {sub.learner.firstName} {sub.learner.lastName}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                  sub.status === "passed"
                                    ? "bg-status-success/10 text-status-success"
                                    : sub.status === "failed"
                                    ? "bg-status-danger/10 text-status-danger"
                                    : "bg-status-warning/10 text-status-warning"
                                }`}
                              >
                                {sub.status}
                              </span>
                            </div>

                            <p className="text-[11px] text-text-muted">
                              Submitted: {new Date(sub.submittedAt).toLocaleString()} • Revision #{sub.revisionCount}
                            </p>

                            {latestRevision?.repositoryUrl && (
                              <div className="pt-1">
                                <a
                                  href={latestRevision.repositoryUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 text-[11px] text-action-primary hover:underline font-mono"
                                >
                                  <Code2 className="h-3.5 w-3.5" />
                                  <span>{latestRevision.repositoryUrl}</span>
                                  <ExternalLink className="h-2.5 w-2.5" />
                                </a>
                              </div>
                            )}

                            {latestGrade && (
                              <div className="mt-2 p-2 rounded bg-surface-raised border border-border-default text-[11px]">
                                <span className="font-semibold text-text-primary">
                                  Score: {latestGrade.score} / {activeAssignment.maximumScore}
                                </span>{" "}
                                • <span className="text-text-muted">{latestGrade.feedback}</span>
                              </div>
                            )}
                          </div>

                          <div className="shrink-0 flex items-center gap-2">
                            <Button
                              variant={latestGrade ? "secondary" : "primary"}
                              size="sm"
                              onClick={() => {
                                setGradingSubmission(sub);
                                setGradeScore(latestGrade?.score ?? 85);
                                setGradeFeedback(latestGrade?.feedback ?? "");
                              }}
                              className="gap-1.5"
                            >
                              <Award className="h-3.5 w-3.5" />
                              <span>{latestGrade ? "Update Grade" : "Grade Submission"}</span>
                            </Button>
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
              Select an assignment on the left to inspect submissions and enter grades.
            </div>
          )}
        </div>
      </div>

      {/* Modal: Create Assignment */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="w-full max-w-xl rounded-card border border-border-default bg-surface-raised p-6 shadow-xl space-y-4 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-border-default">
              <h3 className="text-base font-bold text-text-primary flex items-center gap-2">
                <ClipboardCheck className="h-5 w-5 text-action-primary" />
                <span>Create Weekly Assignment</span>
              </h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-text-muted hover:text-text-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                createAssignmentMutation.mutate({
                  position,
                  title: assignmentTitle.trim(),
                  instructions: instructions.trim(),
                  opensAt: new Date(opensAt).toISOString(),
                  dueAt: new Date(dueAt).toISOString(),
                  maximumScore,
                  passingScore,
                  repositoryRequired,
                  filesAllowed,
                  maximumFiles,
                });
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="block font-semibold text-text-muted uppercase tracking-wider mb-1.5">
                  Curriculum Week *
                </label>
                {publishedCurriculum?.weeks && publishedCurriculum.weeks.length > 0 ? (
                  <select
                    value={targetWeekId}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                      setTargetWeekId(e.target.value)
                    }
                    required
                    aria-label="Select Target Curriculum Week"
                    className="w-full h-10 px-3 text-xs rounded-control border border-border-default bg-surface-base text-text-primary focus:outline-none focus:ring-2 focus:ring-action-primary/20"
                  >
                    {publishedCurriculum.weeks.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.title}
                      </option>
                    ))}
                  </select>
                ) : (
                  <Input
                    placeholder="Week UUID (e.g. w0000000-...)"
                    value={targetWeekId}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setTargetWeekId(e.target.value)
                    }
                    required
                  />
                )}
              </div>

              <div>
                <label className="block font-semibold text-text-muted uppercase tracking-wider mb-1.5">
                  Assignment Title *
                </label>
                <Input
                  placeholder="e.g. Distributed Lock Manager Implementation"
                  value={assignmentTitle}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setAssignmentTitle(e.target.value)
                  }
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-text-muted uppercase tracking-wider mb-1.5">
                  Detailed Instructions *
                </label>
                <textarea
                  className="w-full rounded-control border border-border-default bg-surface-base px-3 py-2 text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-action-primary/20 min-h-[90px]"
                  placeholder="Provide detailed criteria, edge cases, and unit testing guidelines."
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-text-muted uppercase tracking-wider mb-1.5">
                    Submissions Open At *
                  </label>
                  <Input
                    type="datetime-local"
                    value={opensAt}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setOpensAt(e.target.value)
                    }
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-text-muted uppercase tracking-wider mb-1.5">
                    Submission Due Date *
                  </label>
                  <Input
                    type="datetime-local"
                    value={dueAt}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setDueAt(e.target.value)
                    }
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-text-muted uppercase tracking-wider mb-1.5">
                    Max Score *
                  </label>
                  <Input
                    type="number"
                    min={1}
                    value={maximumScore}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setMaximumScore(Number(e.target.value))
                    }
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-text-muted uppercase tracking-wider mb-1.5">
                    Pass Score *
                  </label>
                  <Input
                    type="number"
                    min={1}
                    value={passingScore}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setPassingScore(Number(e.target.value))
                    }
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-text-muted uppercase tracking-wider mb-1.5">
                    Position *
                  </label>
                  <Input
                    type="number"
                    min={1}
                    value={position}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setPosition(Number(e.target.value))
                    }
                    required
                  />
                </div>
              </div>

              <div className="flex items-center gap-4 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={repositoryRequired}
                    onChange={(e) => setRepositoryRequired(e.target.checked)}
                    className="rounded border-border-default"
                  />
                  <span>GitHub Repository Required</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filesAllowed}
                    onChange={(e) => setFilesAllowed(e.target.checked)}
                    className="rounded border-border-default"
                  />
                  <span>Allow File Uploads</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border-default">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setIsCreateModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={createAssignmentMutation.isPending}
                  className="gap-1.5"
                >
                  <Plus className="h-4 w-4" />
                  <span>
                    {createAssignmentMutation.isPending
                      ? "Creating..."
                      : "Create Assignment"}
                  </span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Grade Submission */}
      {gradingSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-card border border-border-default bg-surface-raised p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border-default">
              <h3 className="text-base font-bold text-text-primary flex items-center gap-2">
                <Award className="h-5 w-5 text-action-primary" />
                <span>
                  Grade {gradingSubmission.learner.firstName}{" "}
                  {gradingSubmission.learner.lastName}
                </span>
              </h3>
              <button
                onClick={() => setGradingSubmission(null)}
                className="text-text-muted hover:text-text-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const latestGrade =
                  gradingSubmission.grades && gradingSubmission.grades.length > 0
                    ? gradingSubmission.grades[gradingSubmission.grades.length - 1]
                    : null;

                gradeSubmissionMutation.mutate({
                  submissionId: gradingSubmission.id,
                  expectedRevisionId: gradingSubmission.currentRevisionId,
                  expectedCurrentGradeId: latestGrade?.id,
                  score: gradeScore,
                  feedback: gradeFeedback.trim(),
                });
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="block font-semibold text-text-muted uppercase tracking-wider mb-1.5">
                  Score (Max: {activeAssignment?.maximumScore ?? 100}) *
                </label>
                <Input
                  type="number"
                  min={0}
                  max={activeAssignment?.maximumScore ?? 100}
                  value={gradeScore}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setGradeScore(Number(e.target.value))
                  }
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-text-muted uppercase tracking-wider mb-1.5">
                  Instructor Feedback *
                </label>
                <textarea
                  className="w-full rounded-control border border-border-default bg-surface-base px-3 py-2 text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-action-primary/20 min-h-[90px]"
                  placeholder="Provide technical critique, architecture suggestions, and code review observations."
                  value={gradeFeedback}
                  onChange={(e) => setGradeFeedback(e.target.value)}
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border-default">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setGradingSubmission(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={gradeSubmissionMutation.isPending}
                  className="gap-1.5"
                >
                  <Award className="h-4 w-4" />
                  <span>
                    {gradeSubmissionMutation.isPending ? "Submitting..." : "Submit Grade"}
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
