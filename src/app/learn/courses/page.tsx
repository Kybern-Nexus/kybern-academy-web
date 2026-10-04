"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  getPublishedCourseCurriculum,
  type LearnerEnrollment,
} from "@/lib/api/academy";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import {
  useEnrollments,
  QueryState,
  NoEnrollments,
  Panel,
} from "@/components/academy/workspace";
function CourseWeeks({ enrollment }: { enrollment: LearnerEnrollment }) {
  const query = useQuery({
    queryKey: ["course", enrollment.courseId, "curriculum"],
    queryFn: () => getPublishedCourseCurriculum(enrollment.courseId),
  });
  return (
    <Panel
      title={enrollment.course.name}
      action={
        <Link
          className="academy-link"
          href={`/learn/courses/${enrollment.courseId}`}
        >
          Course & sessions ↗
        </Link>
      }
    >
      <p className="mb-5 text-xs text-text-secondary">
        {enrollment.cohort.name} · {enrollment.status.replaceAll("_", " ")}
      </p>
      <QueryState
        pending={query.isLoading}
        error={query.error}
        retry={() => {
          void query.refetch();
        }}
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {(query.data?.data?.weeks ?? [])
            .slice()
            .sort((a, b) => a.position - b.position)
            .map((w) => (
              <Link
                className="week-card"
                key={w.id}
                href={`/learn/courses/${enrollment.courseId}?week=${w.position}`}
              >
                <span className="academy-eyebrow">
                  Week {String(w.position).padStart(2, "0")}
                </span>
                <h3 className="font-display mt-3 text-base font-bold">
                  {w.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                  {w.summary}
                </p>
                <p className="academy-link mt-4 text-xs sm:text-sm font-medium">Open week →</p>
              </Link>
            ))}
        </div>
        {query.data?.data?.weeks?.length === 0 && (
          <p className="text-sm text-text-secondary">
            Your curriculum has not been published yet.
          </p>
        )}
      </QueryState>
    </Panel>
  );
}
export default function Page() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/login?redirect=/learn/courses");
    }
  }, [authLoading, isAuthenticated, router]);
  const query = useEnrollments();
  if (!authLoading && !isAuthenticated) {
    return null;
  }
  return (
    <div className="academy-workspace">
      <p className="academy-eyebrow">Courses & sessions</p>
      <h1 className="font-display mt-3 text-3xl font-bold tracking-tight">
        Your learning<span className="text-action-primary">.</span>
      </h1>
      <p className="mb-8 mt-2 text-sm text-text-secondary">
        Choose a week to see its sessions, recordings, and materials together.
      </p>
      <QueryState
        pending={query.isLoading}
        error={query.error}
        retry={() => {
          void query.refetch();
        }}
      >
        <div className="space-y-6">
          {query.data?.data.enrollments.map((e) => (
            <CourseWeeks key={e.id} enrollment={e} />
          ))}
        </div>
        {query.isSuccess && query.data?.data.enrollments.length === 0 && (
          <NoEnrollments />
        )}
      </QueryState>
    </div>
  );
}
