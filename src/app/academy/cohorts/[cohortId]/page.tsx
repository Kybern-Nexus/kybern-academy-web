import { CourseApplicationAction } from "@/components/academy/course-application-action";
import { canApplyToCourse } from "@/lib/course-admissions";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import {
  getCohortById,
  listOpenCohortCourses,
  type Cohort,
  type Course,
} from "@/lib/api/academy";
import {
  formatCurrency,
  formatDate,
  formatInstallmentTerms,
} from "@/lib/format";
import { ArrowRight, Layers, CreditCard } from "lucide-react";

interface CohortPageProps {
  params: Promise<{
    cohortId: string;
  }>;
}

export async function generateMetadata({ params }: CohortPageProps) {
  const { cohortId } = await params;
  const cohort = await getCohortById(cohortId);
  if (!cohort) return { title: "Cohort Not Found" };

  return {
    title: `${cohort.name} | Kybern Academy`,
    description: cohort.description,
  };
}

export default async function CohortDetailPage({ params }: CohortPageProps) {
  const { cohortId } = await params;
  const cohort: Cohort | null = await getCohortById(cohortId);

  if (!cohort) {
    notFound();
  }

  let courses: Course[] = [];
  try {
    const coursesRes = await listOpenCohortCourses(cohort.id);
    courses = coursesRes?.data || [];
  } catch {
    throw new Error("Course details could not be loaded. Please try again.");
  }

  const isAccepting = courses.some((course) =>
    canApplyToCourse(course, cohort),
  );

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 md:py-16">
      <PageHeader
        title={cohort.name}
        description={cohort.description}
        breadcrumbs={
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <Link href="/" className="hover:text-text-primary">
              Home
            </Link>
            <span>/</span>
            <Link href="/academy" className="hover:text-text-primary">
              Catalogue
            </Link>
            <span>/</span>
            <span className="text-text-secondary">{cohort.code}</span>
          </div>
        }
        actions={
          courses.some((item) => canApplyToCourse(item, cohort)) ? (
            <Link href={`/apply?cohort=${cohort.id}`}>
              <Button variant="primary">
                <span>Apply for Cohort</span>
                <ArrowRight className="h-4 w-4 ml-1" aria-hidden="true" />
              </Button>
            </Link>
          ) : (
            <Button disabled variant="secondary">
              Applications closed
            </Button>
          )
        }
      />

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left Column: Courses & Curriculum */}
        <div className="lg:col-span-2 space-y-12">
          {/* Published Courses Section */}
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold tracking-tight text-text-primary flex items-center gap-2">
                <Layers
                  className="h-5 w-5 text-action-primary"
                  aria-hidden="true"
                />
                <span>Available Courses in this Cohort ({courses.length})</span>
              </h2>
            </div>

            {courses.length === 0 ? (
              <div className="rounded-card border border-dashed border-border-default p-8 text-center text-sm text-text-muted">
                Courses for this cohort are currently being prepared for
                publication.
              </div>
            ) : (
              <div className="space-y-6">
                {courses.map((course) => {
                  const tuition = formatCurrency(
                    course.tuitionAmountMinor,
                    course.currency,
                  );
                  const installmentText = formatInstallmentTerms(
                    course.installmentTerms,
                  );

                  return (
                    <div
                      key={course.id}
                      className="rounded-card border border-border-default bg-surface-raised p-6 sm:p-8 shadow-xs space-y-6"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-xs font-bold text-text-muted bg-surface-subtle px-2.5 py-1 rounded-control border border-border-default">
                            {course.code}
                          </span>
                          <StatusBadge status="brand" size="sm">
                            {formatDate(cohort.startsAt)} –{" "}
                            {formatDate(cohort.endsAt)}
                          </StatusBadge>
                        </div>

                        <div className="text-right">
                          <span className="text-xs text-text-muted block">
                            Tuition
                          </span>
                          <span className="text-xl font-extrabold text-text-primary">
                            {tuition}
                          </span>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-xl font-bold text-text-primary">
                          {course.name}
                        </h3>
                        <p className="mt-2 text-sm text-text-secondary leading-relaxed">
                          {course.description}
                        </p>
                      </div>

                      {installmentText && (
                        <div className="rounded-control bg-surface-subtle p-3.5 border border-border-default/60 flex items-start gap-2.5 text-xs text-text-secondary">
                          <CreditCard
                            className="h-4 w-4 text-status-success shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <div>
                            <strong className="text-text-primary block font-medium">
                              Flexible Tuition Installment Schedule
                            </strong>
                            <span>{installmentText}</span>
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-4 border-t border-border-default">
                        <span className="text-xs text-text-muted">
                          Admission includes live lectures, graded code reviews
                          & capstone defense.
                        </span>
                        <CourseApplicationAction
                          course={course}
                          cohort={cohort}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Key Details & Actions */}
        <div className="space-y-6">
          <div className="rounded-card border border-border-default bg-surface-raised p-6 shadow-xs space-y-6 sticky top-24">
            <div>
              <span className="text-xs text-text-muted uppercase font-semibold">
                Admission Status
              </span>
              <div className="mt-1.5">
                <StatusBadge
                  status={isAccepting ? "success" : "neutral"}
                  size="md"
                >
                  {isAccepting
                    ? "Accepting Applications"
                    : "Applications closed"}
                </StatusBadge>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-border-default text-xs text-text-secondary">
              <div>
                <span className="text-text-muted block">
                  Applications Close
                </span>
                <span className="text-sm font-semibold text-text-primary">
                  {formatDate(cohort.applicationsCloseAt)}
                </span>
              </div>
              <div>
                <span className="text-text-muted block">Cohort Starts</span>
                <span className="text-sm font-semibold text-text-primary">
                  {formatDate(cohort.startsAt)}
                </span>
              </div>
              <div>
                <span className="text-text-muted block">Cohort Concludes</span>
                <span className="text-sm font-semibold text-text-primary">
                  {formatDate(cohort.endsAt)}
                </span>
              </div>
              <div>
                <span className="text-text-muted block">Seat Capacity</span>
                <span className="text-sm font-semibold text-text-primary">
                  {cohort.capacity} learners maximum
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-border-default space-y-2">
              <span className="text-xs text-text-muted uppercase font-semibold block">
                Direct Application
              </span>
              <p className="text-xs text-text-secondary">
                Applications are reviewed on a rolling basis. Early submission
                secures seat reservations upon admission approval.
              </p>
              {courses.some((item) => canApplyToCourse(item, cohort)) ? (
                <Link
                  href={`/apply?cohort=${cohort.id}`}
                  className="block pt-2"
                >
                  <Button variant="primary" size="lg" className="w-full">
                    <span>Start Admission Process</span>
                    <ArrowRight className="h-4 w-4 ml-1" aria-hidden="true" />
                  </Button>
                </Link>
              ) : (
                <Button disabled variant="secondary">
                  Applications closed
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
