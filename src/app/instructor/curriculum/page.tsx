"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import {
  listCohorts,
  listCohortCourses,
  createCurriculum,
  getCurriculumContent,
  replaceCurriculumContent,
  submitCurriculum,
  type Cohort,
  type Course,
  type CurriculumVersion,
  type CurriculumWeekInput,
} from "@/lib/api/academy";
import { InstructorNav } from "@/components/instructor/instructor-nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Layers,
  Send,
  Plus,
  CheckCircle2,
  AlertCircle,
  FileText,
  BookOpen,
  Link2,
  Video,
  Code2,
  Save,
  Clock,
  Sparkles,
  ArrowRight,
  Info,
} from "lucide-react";
import { isKybernApiError } from "@/lib/errors";

export default function InstructorCurriculumPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();

  const [selectedCohortId, setSelectedCohortId] = React.useState<string>("");
  const [selectedCourseId, setSelectedCourseId] = React.useState<string>("");
  const [activeVersion, setActiveVersion] = React.useState<CurriculumVersion | null>(null);

  // Editable curriculum weeks state
  const [weeks, setWeeks] = React.useState<CurriculumWeekInput[]>([
    {
      title: "Week 1: Core System Architecture & Concurrency",
      summary: "Foundational Go runtime, Goroutines, channels, and race detectors.",
      materials: [
        {
          kind: "repository",
          title: "Starter Repository & Test Harness",
          url: "https://github.com/kybern-nexus/core-systems-starter",
          description: "Base project files and benchmark harness.",
        },
        {
          kind: "document",
          title: "Specification & Concurrency Primer",
          url: "https://docs.kybernnexus.com/academy/concurrency",
          description: "Required architectural reading before live clinic.",
        },
      ],
    },
    {
      title: "Week 2: PostgreSQL Indexing & Storage Engines",
      summary: "B-Trees, WAL logs, MVCC concurrency, and EXPLAIN query analysis.",
      materials: [
        {
          kind: "document",
          title: "PostgreSQL Internals Guide",
          url: "https://docs.kybernnexus.com/academy/postgres-internals",
        },
      ],
    },
  ]);

  const [feedbackSuccess, setFeedbackSuccess] = React.useState<string | null>(null);
  const [feedbackError, setFeedbackError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login?redirect=/instructor/curriculum");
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

  // Automatically select first cohort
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

  // Automatically select first course
  React.useEffect(() => {
    if (courses && courses.length > 0 && !selectedCourseId) {
      setSelectedCourseId(courses[0].id);
    }
  }, [courses, selectedCourseId]);

  const selectedCourse: Course | undefined = React.useMemo(() => {
    return courses?.find((c) => c.id === selectedCourseId);
  }, [courses, selectedCourseId]);

  // Update active version when course changes
  React.useEffect(() => {
    if (selectedCourse?.publishedCurriculumVersionId) {
      setActiveVersion({
        id: selectedCourse.publishedCurriculumVersionId,
        courseId: selectedCourse.id,
        versionNumber: 1,
        createdByUserId: selectedCourse.leadInstructorAssignmentId,
        status: "approved",
        createdAt: selectedCourse.createdAt,
        updatedAt: selectedCourse.updatedAt,
      });
    }
  }, [selectedCourse]);

  // Create Draft Curriculum Version Mutation
  const createCurriculumMutation = useMutation({
    mutationFn: async (courseId: string) => {
      return await createCurriculum(courseId);
    },
    onSuccess: (res) => {
      setActiveVersion(res.data);
      setFeedbackSuccess("Draft curriculum version initialized successfully.");
      setFeedbackError(null);
    },
    onError: (err) => {
      setFeedbackError(
        isKybernApiError(err) ? err.message : "Failed to initialize curriculum version."
      );
    },
  });

  // Save Curriculum Content Mutation
  const saveContentMutation = useMutation({
    mutationFn: async ({
      versionId,
      expectedUpdatedAt,
    }: {
      versionId: string;
      expectedUpdatedAt: string;
    }) => {
      return await replaceCurriculumContent(versionId, {
        expectedUpdatedAt,
        weeks,
      });
    },
    onSuccess: () => {
      setFeedbackSuccess("Curriculum schedule and learning materials saved.");
      setFeedbackError(null);
      if (activeVersion) {
        setActiveVersion({
          ...activeVersion,
          updatedAt: new Date().toISOString(),
        });
      }
    },
    onError: (err) => {
      setFeedbackError(
        isKybernApiError(err) ? err.message : "Failed to save curriculum content."
      );
    },
  });

  // Submit Curriculum for Administrative Review Mutation
  const submitForReviewMutation = useMutation({
    mutationFn: async (versionId: string) => {
      return await submitCurriculum(versionId);
    },
    onSuccess: (res) => {
      setActiveVersion(res.data);
      setFeedbackSuccess(
        "Curriculum successfully submitted to administrator for quality review. Status is now In Review."
      );
      setFeedbackError(null);
      queryClient.invalidateQueries({
        queryKey: ["academy", "cohort", selectedCohortId, "courses"],
      });
    },
    onError: (err) => {
      setFeedbackError(
        isKybernApiError(err)
          ? err.message
          : "Failed to submit curriculum for review."
      );
    },
  });

  const isEditable =
    !activeVersion ||
    activeVersion.status === "draft" ||
    activeVersion.status === "changes_requested";

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      <InstructorNav />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border-default">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-primary flex items-center gap-2.5">
            <Layers className="h-6 w-6 text-action-primary" />
            <span>Curriculum Design & Administrative Review</span>
          </h1>
          <p className="text-sm text-text-muted mt-1">
            Author weekly course modules, assign technical resources, and submit drafts to platform administrators for official approval.
          </p>
        </div>
      </div>

      {feedbackSuccess && (
        <div
          role="status"
          className="flex items-center justify-between p-4 rounded-card border border-status-success/30 bg-status-success/10 text-xs text-status-success"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedbackSuccess}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackSuccess(null)}
            className="text-status-success hover:opacity-75"
          >
            ✕
          </button>
        </div>
      )}

      {feedbackError && (
        <div
          role="alert"
          className="flex items-center justify-between p-4 rounded-card border border-status-danger/30 bg-status-danger/10 text-xs text-status-danger"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{feedbackError}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackError(null)}
            className="text-status-danger hover:opacity-75"
          >
            ✕
          </button>
        </div>
      )}

      {/* Cohort & Course Selector Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-card border border-border-default bg-surface-raised text-xs">
        <div>
          <label className="block font-semibold text-text-muted uppercase tracking-wider mb-1.5">
            Active Cohort
          </label>
          <select
            className="w-full rounded-control border border-border-default bg-surface-base px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-action-primary/20"
            value={selectedCohortId}
            onChange={(e) => {
              setSelectedCohortId(e.target.value);
              setSelectedCourseId("");
              setActiveVersion(null);
            }}
          >
            {cohorts?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} — {c.name} ({c.status})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-semibold text-text-muted uppercase tracking-wider mb-1.5">
            Assigned Course
          </label>
          <select
            className="w-full rounded-control border border-border-default bg-surface-base px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-action-primary/20"
            value={selectedCourseId}
            onChange={(e) => {
              setSelectedCourseId(e.target.value);
              setActiveVersion(null);
            }}
            disabled={!courses || courses.length === 0}
          >
            {courses && courses.length > 0 ? (
              courses.map((cr) => (
                <option key={cr.id} value={cr.id}>
                  {cr.code} — {cr.name} ({cr.status})
                </option>
              ))
            ) : (
              <option value="">No courses available</option>
            )}
          </select>
        </div>
      </div>

      {/* Curriculum Version Status Card */}
      {selectedCourse && (
        <div className="rounded-card border border-border-default bg-surface-raised p-6 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border-default">
            <div>
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-surface-subtle text-action-primary border border-border-default">
                {selectedCourse.code}
              </span>
              <h2 className="text-lg font-bold text-text-primary mt-1">
                {selectedCourse.name}
              </h2>
              <p className="text-xs text-text-muted">{selectedCourse.description}</p>
            </div>

            {/* Version Status Badge */}
            {activeVersion && (
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
                    activeVersion.status === "approved"
                      ? "bg-status-success/15 text-status-success border border-status-success/30"
                      : activeVersion.status === "in_review"
                      ? "bg-status-info/15 text-status-info border border-status-info/30"
                      : activeVersion.status === "changes_requested"
                      ? "bg-status-danger/15 text-status-danger border border-status-danger/30"
                      : "bg-status-warning/15 text-status-warning border border-status-warning/30"
                  }`}
                >
                  {activeVersion.status.replace("_", " ")}
                </span>
              </div>
            )}
          </div>

          {!activeVersion ? (
            <div className="p-10 text-center space-y-4 rounded-card border border-border-dashed border-border-default bg-surface-base">
              <Layers className="h-10 w-10 text-text-muted mx-auto opacity-50" />
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-text-primary">
                  No Active Curriculum Draft
                </h3>
                <p className="text-xs text-text-muted max-w-md mx-auto">
                  Initialize a new curriculum draft to begin structuring weekly topics, assignments, and learning resources.
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => createCurriculumMutation.mutate(selectedCourse.id)}
                disabled={createCurriculumMutation.isPending}
                className="gap-2"
              >
                <Plus className="h-4 w-4" />
                <span>
                  {createCurriculumMutation.isPending
                    ? "Initializing..."
                    : "Create Curriculum Draft Version"}
                </span>
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Notification Banner based on review state */}
              {activeVersion.status === "in_review" && (
                <div className="p-4 rounded-card border border-status-info/30 bg-status-info/10 text-xs text-status-info flex items-start gap-3">
                  <Info className="h-4 w-4 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block font-semibold">
                      Curriculum Submitted For Review
                    </strong>
                    <p className="text-[11px] mt-0.5">
                      This curriculum version is currently awaiting administrative sign-off from platform operations. It is locked from further edits until the review is concluded.
                    </p>
                  </div>
                </div>
              )}

              {activeVersion.status === "approved" && (
                <div className="p-4 rounded-card border border-status-success/30 bg-status-success/10 text-xs text-status-success flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block font-semibold">
                      Curriculum Approved By Administration
                    </strong>
                    <p className="text-[11px] mt-0.5">
                      This curriculum meets all engineering quality standards and has been approved for learner delivery.
                    </p>
                  </div>
                </div>
              )}

              {activeVersion.status === "changes_requested" && (
                <div className="p-4 rounded-card border border-status-danger/30 bg-status-danger/10 text-xs text-status-danger flex items-start gap-3">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block font-semibold">
                      Changes Requested by Administration
                    </strong>
                    <p className="text-[11px] mt-0.5">
                      Please review the requested adjustments below, update your curriculum weeks, and resubmit for review.
                    </p>
                  </div>
                </div>
              )}

              {/* Weekly Modules & Materials Editor */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-text-primary">
                    Curriculum Modules & Materials ({weeks.length} Weeks)
                  </h3>
                  {isEditable && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setWeeks([
                          ...weeks,
                          {
                            title: `Week ${weeks.length + 1}: Applied Engineering Clinic`,
                            summary: "Core deliverables, hands-on lab, and review session.",
                            materials: [
                              {
                                kind: "document",
                                title: "Weekly Spec & Problem Statement",
                                url: "https://docs.kybernnexus.com/academy/module-spec",
                              },
                            ],
                          },
                        ]);
                      }}
                      className="gap-1 text-xs"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Week</span>
                    </Button>
                  )}
                </div>

                <div className="space-y-4">
                  {weeks.map((week, wIdx) => (
                    <div
                      key={wIdx}
                      className="p-4 rounded-card border border-border-default bg-surface-base space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex-1">
                          <input
                            type="text"
                            value={week.title}
                            disabled={!isEditable}
                            onChange={(e) => {
                              const updated = [...weeks];
                              updated[wIdx].title = e.target.value;
                              setWeeks(updated);
                            }}
                            className="font-bold text-sm text-text-primary bg-transparent border-b border-border-default/40 pb-1 focus:outline-none focus:border-action-primary w-full max-w-lg"
                          />
                        </div>
                        {isEditable && weeks.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setWeeks(weeks.filter((_, i) => i !== wIdx))}
                            className="text-xs text-status-danger hover:underline self-end sm:self-center"
                          >
                            Remove Week
                          </button>
                        )}
                      </div>

                      <div>
                        <input
                          type="text"
                          value={week.summary || ""}
                          disabled={!isEditable}
                          placeholder="Focus areas, learning goals, and core outcomes..."
                          onChange={(e) => {
                            const updated = [...weeks];
                            updated[wIdx].summary = e.target.value;
                            setWeeks(updated);
                          }}
                          className="w-full text-xs text-text-muted bg-transparent focus:outline-none"
                        />
                      </div>

                      {/* Materials under this week */}
                      <div className="space-y-2 pt-2 border-t border-border-default/50">
                        <div className="flex items-center justify-between text-xs font-semibold text-text-muted">
                          <span>Learning Materials ({week.materials?.length || 0})</span>
                          {isEditable && (
                            <button
                              type="button"
                              onClick={() => {
                                const updated = [...weeks];
                                if (!updated[wIdx].materials) updated[wIdx].materials = [];
                                updated[wIdx].materials!.push({
                                  kind: "document",
                                  title: "New Reference Resource",
                                  url: "https://docs.kybernnexus.com/academy/resource",
                                });
                                setWeeks(updated);
                              }}
                              className="text-action-primary hover:underline text-[11px]"
                            >
                              + Add Resource
                            </button>
                          )}
                        </div>

                        <div className="space-y-2">
                          {week.materials?.map((mat, mIdx) => (
                            <div
                              key={mIdx}
                              className="flex items-center gap-3 p-2.5 rounded bg-surface-subtle/50 text-xs"
                            >
                              <div className="text-action-primary">
                                {mat.kind === "repository" ? (
                                  <Code2 className="h-4 w-4" />
                                ) : mat.kind === "video" ? (
                                  <Video className="h-4 w-4" />
                                ) : (
                                  <FileText className="h-4 w-4" />
                                )}
                              </div>
                              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <input
                                  type="text"
                                  value={mat.title}
                                  disabled={!isEditable}
                                  onChange={(e) => {
                                    const updated = [...weeks];
                                    updated[wIdx].materials![mIdx].title = e.target.value;
                                    setWeeks(updated);
                                  }}
                                  className="text-text-primary font-medium bg-transparent focus:outline-none"
                                />
                                <input
                                  type="text"
                                  value={mat.url}
                                  disabled={!isEditable}
                                  onChange={(e) => {
                                    const updated = [...weeks];
                                    updated[wIdx].materials![mIdx].url = e.target.value;
                                    setWeeks(updated);
                                  }}
                                  className="text-text-muted text-[11px] font-mono bg-transparent focus:outline-none"
                                />
                              </div>
                              {isEditable && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const updated = [...weeks];
                                    updated[wIdx].materials = updated[wIdx].materials!.filter(
                                      (_, i) => i !== mIdx
                                    );
                                    setWeeks(updated);
                                  }}
                                  className="text-text-muted hover:text-status-danger text-xs"
                                >
                                  ✕
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions & Submit for Review Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-border-default">
                <div className="text-xs text-text-muted">
                  Last updated:{" "}
                  <strong className="text-text-primary">
                    {new Date(activeVersion.updatedAt).toLocaleTimeString()}
                  </strong>
                </div>

                <div className="flex items-center gap-3">
                  {isEditable && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        saveContentMutation.mutate({
                          versionId: activeVersion.id,
                          expectedUpdatedAt: activeVersion.updatedAt,
                        })
                      }
                      disabled={saveContentMutation.isPending}
                      className="gap-1.5"
                    >
                      <Save className="h-4 w-4" />
                      <span>
                        {saveContentMutation.isPending
                          ? "Saving..."
                          : "Save Draft Content"}
                      </span>
                    </Button>
                  )}

                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => submitForReviewMutation.mutate(activeVersion.id)}
                    disabled={
                      submitForReviewMutation.isPending ||
                      activeVersion.status === "in_review" ||
                      activeVersion.status === "approved"
                    }
                    className="gap-2"
                  >
                    <Send className="h-4 w-4" />
                    <span>
                      {submitForReviewMutation.isPending
                        ? "Submitting to Admin..."
                        : activeVersion.status === "in_review"
                        ? "Submitted for Admin Review"
                        : activeVersion.status === "approved"
                        ? "Approved & Ready"
                        : "Submit to Admin for Review"}
                    </span>
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
