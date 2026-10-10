import Link from "next/link";
import { connection } from "next/server";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/feedback/empty-state";
import {
  listOpenCohorts,
  listOpenCohortCourses,
  type Cohort,
  type Course,
} from "@/lib/api/academy";
import {
  formatCurrency,
  formatDate,
  formatInstallmentTerms,
} from "@/lib/format";
import {
  Calendar,
  Users,
  ArrowRight,
  BookOpen,
  Clock,
  Sparkles,
  CreditCard,
} from "lucide-react";

export const metadata = {
  title: "Academy Cohort Catalogue",
  description:
    "Explore active Kybern Academy cohorts, courses, tuition schedules, and admission deadlines.",
};

interface CohortWithCourses {
  cohort: Cohort;
  courses: Course[];
}

async function getLiveCatalogue(): Promise<CohortWithCourses[]> {
  try {
    const cohortsRes = await listOpenCohorts({ limit: 50 });
    const cohorts = cohortsRes?.data || [];

    const cohortsWithCourses: CohortWithCourses[] = await Promise.all(
      cohorts.map(async (cohort) => {
        try {
          const coursesRes = await listOpenCohortCourses(cohort.id);
          return {
            cohort,
            courses: coursesRes?.data || [],
          };
        } catch {
          throw new Error(
            "Course details could not be loaded. Please try again.",
          );
        }
      }),
    );

    return cohortsWithCourses;
  } catch {
    throw new Error("Programmes could not be loaded. Please try again.");
  }
}

export default async function AcademyCataloguePage() {
  await connection();
  const catalogue = await getLiveCatalogue();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 md:py-16">
      <PageHeader
        title="Academy Cohort & Course Catalogue"
        description="Find your programme, explore the course details, and choose your next step."
        breadcrumbs={
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <Link href="/" className="hover:text-text-primary">
              Home
            </Link>
            <span>/</span>
            <span className="text-text-secondary">Academy Catalogue</span>
          </div>
        }
        actions={
          <Link href="/apply">
            <Button variant="primary">
              <span>Apply for Admission</span>
              <ArrowRight className="h-4 w-4 ml-1" aria-hidden="true" />
            </Button>
          </Link>
        }
      />

      <div className="mt-10">
        {catalogue.length === 0 ? (
          <EmptyState
            title="No cohorts currently open for enrollment"
            description="Check back for the next admissions cycle."
            action={
              <Link href="/apply">
                <Button variant="secondary" size="sm">
                  Explore admissions
                </Button>
              </Link>
            }
          />
        ) : (
          <div className="space-y-12">
            {catalogue.map(({ cohort, courses }) => {
              const isAccepting = cohort.status === "accepting_applications";

              return (
                <article
                  key={cohort.id}
                  className="rounded-card border border-border-default bg-surface-raised p-6 sm:p-8 shadow-xs transition-all hover:border-action-primary/40 space-y-8"
                >
                  {/* Cohort Header */}
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs font-bold text-action-primary uppercase tracking-wider bg-action-primary/10 px-2.5 py-1 rounded-control border border-action-primary/20">
                          {cohort.code}
                        </span>
                        <StatusBadge
                          status={isAccepting ? "success" : "neutral"}
                          size="sm"
                        >
                          {isAccepting
                            ? "Accepting Applications"
                            : cohort.status}
                        </StatusBadge>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-text-muted font-mono">
                        <Users className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          Capacity:{" "}
                          <strong className="text-text-primary">
                            {cohort.capacity} seats
                          </strong>
                        </span>
                      </div>
                    </div>

                    <div>
                      <h2 className="text-2xl font-bold tracking-tight text-text-primary">
                        <Link
                          href={`/academy/cohorts/${cohort.id}`}
                          className="hover:text-action-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring rounded-control"
                        >
                          {cohort.name}
                        </Link>
                      </h2>
                      <p className="mt-2 text-sm text-text-secondary leading-relaxed max-w-4xl">
                        {cohort.description}
                      </p>
                    </div>

                    {/* Timeline metadata */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-border-default text-xs text-text-secondary">
                      <div className="flex items-center gap-2">
                        <Clock
                          className="h-4 w-4 text-text-muted shrink-0"
                          aria-hidden="true"
                        />
                        <span>
                          Applications Close:{" "}
                          <strong className="text-text-primary">
                            {formatDate(cohort.applicationsCloseAt)}
                          </strong>
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar
                          className="h-4 w-4 text-text-muted shrink-0"
                          aria-hidden="true"
                        />
                        <span>
                          Cohort Starts:{" "}
                          <strong className="text-text-primary">
                            {formatDate(cohort.startsAt)}
                          </strong>
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Sparkles
                          className="h-4 w-4 text-text-muted shrink-0"
                          aria-hidden="true"
                        />
                        <span>
                          Cohort Concludes:{" "}
                          <strong className="text-text-primary">
                            {formatDate(cohort.endsAt)}
                          </strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Associated Courses Section */}
                  <div className="pt-6 border-t border-border-default space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold tracking-wide uppercase text-text-muted flex items-center gap-2">
                        <BookOpen
                          className="h-4 w-4 text-action-primary"
                          aria-hidden="true"
                        />
                        <span>Published Courses ({courses.length})</span>
                      </h3>
                      <Link
                        href={`/academy/cohorts/${cohort.id}`}
                        className="text-xs font-semibold text-action-primary hover:underline flex items-center gap-1"
                      >
                        <span>View cohort details</span>
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </div>

                    {courses.length === 0 ? (
                      <p className="text-xs text-text-muted italic py-2">
                        No courses currently published for this cohort.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {courses.map((course) => {
                          const tuitionFormatted = formatCurrency(
                            course.tuitionAmountMinor,
                            course.currency,
                          );
                          const installmentText = formatInstallmentTerms(
                            course.installmentTerms,
                          );

                          return (
                            <div
                              key={course.id}
                              className="rounded-control border border-border-default bg-surface-subtle p-5 flex flex-col justify-between space-y-4 hover:border-border-default/80 transition-colors"
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-mono text-[11px] font-semibold text-text-muted">
                                    {course.code}
                                  </span>
                                  <StatusBadge status="brand" size="sm">
                                    {formatDate(cohort.startsAt)} –{" "}
                                    {formatDate(cohort.endsAt)}
                                  </StatusBadge>
                                </div>
                                <h4 className="text-base font-bold text-text-primary">
                                  {course.name}
                                </h4>
                                <p className="text-xs text-text-secondary leading-relaxed">
                                  {course.description}
                                </p>
                              </div>

                              <div className="pt-3 border-t border-border-default/60 flex items-center justify-between gap-2">
                                <div>
                                  <span className="text-[11px] text-text-muted block">
                                    Tuition
                                  </span>
                                  <p className="text-base font-bold text-text-primary">
                                    {tuitionFormatted}
                                  </p>
                                  {installmentText && (
                                    <p className="text-[10px] text-status-success font-medium flex items-center gap-1 mt-0.5">
                                      <CreditCard
                                        className="h-3 w-3 shrink-0"
                                        aria-hidden="true"
                                      />
                                      <span>Installments supported</span>
                                    </p>
                                  )}
                                </div>

                                <Link
                                  href={`/apply?cohort=${cohort.id}&course=${course.id}`}
                                >
                                  <Button variant="primary" size="sm">
                                    <span>Select</span>
                                    <ArrowRight
                                      className="h-3 w-3 ml-1"
                                      aria-hidden="true"
                                    />
                                  </Button>
                                </Link>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
