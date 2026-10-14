import type { Course, Cohort } from "@/lib/api/academy";
export function canApplyToCourse(
  course: Course,
  cohort: Cohort,
  at = new Date(),
): boolean {
  return (
    course.status === "published" &&
    course.applicationsOpen === true &&
    course.tuitionAmountMinor > 0 &&
    cohort.status === "accepting_applications" &&
    at.getTime() >= new Date(cohort.applicationsOpenAt).getTime() &&
    at.getTime() < new Date(cohort.applicationsCloseAt).getTime()
  );
}
