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
import { formatCurrency, formatDate, formatInstallmentTerms } from "@/lib/format";
import {
  CheckCircle2,
  ArrowRight,
  Shield,
  Layers,
  FileCode,
  CreditCard,
} from "lucide-react";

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
  } catch (err) {
    console.error("Failed to fetch courses for cohort:", err);
  }

  const isAccepting = cohort.status === "accepting_applications";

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
          <Link href={`/apply?cohort=${cohort.id}`}>
            <Button variant="primary">
              <span>Apply for Cohort</span>
              <ArrowRight className="h-4 w-4 ml-1" aria-hidden="true" />
            </Button>
          </Link>
        }
      />

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left Column: Courses & Curriculum */}
        <div className="lg:col-span-2 space-y-12">
          {/* Published Courses Section */}
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold tracking-tight text-text-primary flex items-center gap-2">
                <Layers className="h-5 w-5 text-action-primary" aria-hidden="true" />
                <span>Available Courses in this Cohort ({courses.length})</span>
              </h2>
            </div>

            {courses.length === 0 ? (
              <div className="rounded-card border border-dashed border-border-default p-8 text-center text-sm text-text-muted">
                Courses for this cohort are currently being prepared for publication.
              </div>
            ) : (
              <div className="space-y-6">
                {courses.map((course) => {
                  const tuition = formatCurrency(
                    course.tuitionAmountMinor,
                    course.currency
                  );
                  const installmentText = formatInstallmentTerms(
                    course.installmentTerms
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
                            12-Week Intensive
                          </StatusBadge>
                        </div>

                        <div className="text-right">
                          <span className="text-xs text-text-muted block">Tuition</span>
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
                          <CreditCard className="h-4 w-4 text-status-success shrink-0 mt-0.5" aria-hidden="true" />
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
                          Admission includes live lectures, graded code reviews & capstone defense.
                        </span>
                        <Link href={`/apply?cohort=${cohort.id}&course=${course.id}`}>
                          <Button variant="primary" size="sm">
                            <span>Apply for this course</span>
                            <ArrowRight className="h-3.5 w-3.5 ml-1" aria-hidden="true" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Curriculum Structure Highlight */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold tracking-tight text-text-primary flex items-center gap-2">
              <FileCode className="h-5 w-5 text-action-primary" aria-hidden="true" />
              <span>Curriculum Architecture</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-card border border-border-default bg-surface-raised p-5 shadow-xs space-y-2">
                <span className="text-xs font-bold text-action-primary uppercase tracking-wide">
                  Weeks 1–3
                </span>
                <h4 className="text-sm font-bold text-text-primary">
                  Foundations & Concurrency Models
                </h4>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Memory barriers, synchronization primitives, lock-free queues, and asynchronous runtimes.
                </p>
              </div>

              <div className="rounded-card border border-border-default bg-surface-raised p-5 shadow-xs space-y-2">
                <span className="text-xs font-bold text-action-primary uppercase tracking-wide">
                  Weeks 4–6
                </span>
                <h4 className="text-sm font-bold text-text-primary">
                  Consensus & Partition Tolerance
                </h4>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Building Raft consensus from scratch, state machine replication, and chaos network tests.
                </p>
              </div>

              <div className="rounded-card border border-border-default bg-surface-raised p-5 shadow-xs space-y-2">
                <span className="text-xs font-bold text-action-primary uppercase tracking-wide">
                  Weeks 7–9
                </span>
                <h4 className="text-sm font-bold text-text-primary">
                  Cloud Infrastructure & Operators
                </h4>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Custom Kubernetes controllers, Envoy mesh configuration, and declarative zero-trust networks.
                </p>
              </div>

              <div className="rounded-card border border-border-default bg-surface-raised p-5 shadow-xs space-y-2">
                <span className="text-xs font-bold text-action-primary uppercase tracking-wide">
                  Weeks 10–12
                </span>
                <h4 className="text-sm font-bold text-text-primary">
                  Production Capstone & Defense
                </h4>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Build and operate an end-to-end distributed platform under load, followed by formal staff defense.
                </p>
              </div>
            </div>
          </section>

          {/* Admission Guidelines */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold tracking-tight text-text-primary flex items-center gap-2">
              <Shield className="h-5 w-5 text-action-primary" aria-hidden="true" />
              <span>Admission Standards</span>
            </h2>
            <div className="rounded-card border border-border-default bg-surface-raised p-6 shadow-xs space-y-3 text-sm text-text-secondary">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-status-success shrink-0 mt-0.5" aria-hidden="true" />
                <span>Working fluency with typed backend or systems languages (Go, Rust, TypeScript, or C++).</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-status-success shrink-0 mt-0.5" aria-hidden="true" />
                <span>Basic familiarity with Linux systems, networking concepts (HTTP, TCP, gRPC), and Git workflows.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-status-success shrink-0 mt-0.5" aria-hidden="true" />
                <span>Dedication of 15–20 hours weekly for lectures, collaborative labs, and assignment deadlines.</span>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Key Details & Actions */}
        <div className="space-y-6">
          <div className="rounded-card border border-border-default bg-surface-raised p-6 shadow-xs space-y-6 sticky top-24">
            <div>
              <span className="text-xs text-text-muted uppercase font-semibold">Admission Status</span>
              <div className="mt-1.5">
                <StatusBadge status={isAccepting ? "success" : "neutral"} size="md">
                  {isAccepting ? "Accepting Applications" : cohort.status}
                </StatusBadge>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-border-default text-xs text-text-secondary">
              <div>
                <span className="text-text-muted block">Applications Close</span>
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
                Applications are reviewed on a rolling basis. Early submission secures seat reservations upon admission approval.
              </p>
              <Link href={`/apply?cohort=${cohort.id}`} className="block pt-2">
                <Button variant="primary" size="lg" className="w-full">
                  <span>Start Admission Process</span>
                  <ArrowRight className="h-4 w-4 ml-1" aria-hidden="true" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
