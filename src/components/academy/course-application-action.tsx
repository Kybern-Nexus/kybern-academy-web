import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { Course, Cohort } from "@/lib/api/academy";
import { canApplyToCourse } from "@/lib/course-admissions";
export function CourseApplicationAction({
  course,
  cohort,
  label = "Apply for this course",
  className,
}: {
  course: Course;
  cohort: Cohort;
  label?: string;
  className?: string;
}) {
  if (!canApplyToCourse(course, cohort))
    return (
      <Button disabled variant="secondary" size="sm" className={className}>
        {course.applicationsOpen &&
        new Date() < new Date(cohort.applicationsOpenAt)
          ? "Opens soon"
          : "Applications closed"}
      </Button>
    );
  return (
    <Link
      href={`/apply?cohort=${cohort.id}&course=${course.id}`}
      className={className}
    >
      <Button variant="primary" size="sm">
        {label} →
      </Button>
    </Link>
  );
}
