"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { listTeachingCohorts, listTeachingCourses } from "@/lib/api/academy";
import { useAuth } from "@/hooks/use-auth";
import { ErrorState } from "@/components/feedback/error-state";

export function useTeachingCourse(initial?: {
  cohortId?: string;
  courseId?: string;
}) {
  const { isAuthenticated } = useAuth();
  const params = useSearchParams();
  const [cohortChoice, setCohortChoice] = useState<string | undefined>(
    undefined,
  );
  const [courseChoice, setCourseChoice] = useState<string | undefined>(
    undefined,
  );
  const cohorts = useQuery({
    queryKey: ["teaching", "cohorts"],
    queryFn: () => listTeachingCohorts(),
    enabled: isAuthenticated,
  });
  const cohortId =
    cohortChoice ??
    (initial?.cohortId ||
      params.get("cohort") ||
      cohorts.data?.data[0]?.id ||
      "");
  const courses = useQuery({
    queryKey: ["teaching", "cohort", cohortId, "courses"],
    queryFn: () => listTeachingCourses(cohortId),
    enabled: isAuthenticated && !!cohortId,
  });
  const courseId =
    courseChoice === undefined
      ? initial?.courseId ||
        params.get("course") ||
        courses.data?.data[0]?.id ||
        ""
      : courseChoice || courses.data?.data[0]?.id || "";
  return {
    cohorts,
    courses,
    cohortId,
    courseId,
    course: courses.data?.data.find((c) => c.id === courseId),
    setCourse: setCourseChoice,
    setCohort: (id: string) => {
      setCohortChoice(id);
      setCourseChoice("");
    },
  };
}
export function CourseSelection({
  selection,
  beforeChange,
  compact = false,
}: {
  selection: ReturnType<typeof useTeachingCourse>;
  beforeChange?: () => boolean;
  compact?: boolean;
}) {
  const s = selection;
  return (
    <div
      className={`flex flex-wrap gap-3 text-xs ${compact ? "max-w-[380px]" : ""}`}
    >
      <label className="min-w-0 flex-1">
        <span
          className={
            compact
              ? "sr-only"
              : "block text-xs font-semibold uppercase tracking-wider text-text-muted mb-1"
          }
        >
          Cohort
        </span>
        <select
          aria-label="Cohort"
          className="instructor-input academy-select"
          value={s.cohortId}
          onChange={(e) => {
            if (!beforeChange || beforeChange()) s.setCohort(e.target.value);
          }}
        >
          {!s.cohorts.data?.data.length && (
            <option value="">No cohorts available</option>
          )}
          {s.cohorts.data?.data.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label className="min-w-0 flex-1">
        <span
          className={
            compact
              ? "sr-only"
              : "block text-xs font-semibold uppercase tracking-wider text-text-muted mb-1"
          }
        >
          Course
        </span>
        <select
          aria-label="Course"
          className="instructor-input academy-select"
          value={s.courseId}
          onChange={(e) => {
            if (!beforeChange || beforeChange()) s.setCourse(e.target.value);
          }}
        >
          {!s.courses.data?.data.length && (
            <option value="">No courses available</option>
          )}
          {s.courses.data?.data.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
export function TeachingCourseError({
  selection,
}: {
  selection: ReturnType<typeof useTeachingCourse>;
}) {
  return (
    <ErrorState
      title="Unable to load teaching courses"
      message="Check your teaching access and try again."
      onRetry={() => {
        void selection.cohorts.refetch();
        void selection.courses.refetch();
      }}
    />
  );
}
