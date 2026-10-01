import Link from "next/link";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  ShieldCheck,
  Cpu,
  Layers,
  ArrowRight,
  Sparkles,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border-default bg-surface-canvas py-20 md:py-28">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--color-surface-subtle)_0%,_transparent_70%)] pointer-events-none" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center">
            <StatusBadge status="brand" size="md" className="mb-6">
              <Sparkles className="h-3 w-3 mr-1" aria-hidden="true" />
              Kybern Academy V2
            </StatusBadge>

            <h1 className="max-w-4xl text-4xl font-extrabold tracking-tight text-text-primary sm:text-5xl md:text-6xl leading-[1.1]">
              Rigorous, evidence-led education for{" "}
              <span className="text-action-primary">modern software engineers</span>.
            </h1>

            <p className="mt-6 max-w-2xl text-base sm:text-lg text-text-secondary leading-relaxed">
              Master distributed systems, cloud-native architecture, and production resilience.
              No toy applications — build, verify, and operate real software under actual constraints.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link href="/academy">
                <Button variant="primary" size="lg">
                  <span>Explore Cohorts</span>
                  <ArrowRight className="h-4 w-4 ml-1" aria-hidden="true" />
                </Button>
              </Link>
              <Link href="/curriculum">
                <Button variant="secondary" size="lg">
                  View Syllabus
                </Button>
              </Link>
            </div>

            {/* Platform Metrics */}
            <div className="mt-16 grid grid-cols-2 gap-4 sm:grid-cols-4 w-full max-w-4xl">
              <div className="rounded-card border border-border-default bg-surface-raised p-5 text-left shadow-xs">
                <p className="text-2xl font-bold tracking-tight text-text-primary">12 Weeks</p>
                <p className="text-xs text-text-muted mt-1">Immersive Capstone Track</p>
              </div>
              <div className="rounded-card border border-border-default bg-surface-raised p-5 text-left shadow-xs">
                <p className="text-2xl font-bold tracking-tight text-text-primary">1 : 8</p>
                <p className="text-xs text-text-muted mt-1">Learner-to-Lead Ratio</p>
              </div>
              <div className="rounded-card border border-border-default bg-surface-raised p-5 text-left shadow-xs">
                <p className="text-2xl font-bold tracking-tight text-text-primary">100%</p>
                <p className="text-xs text-text-muted mt-1">Code Review by Staff</p>
              </div>
              <div className="rounded-card border border-border-default bg-surface-raised p-5 text-left shadow-xs">
                <p className="text-2xl font-bold tracking-tight text-text-primary">V2 API</p>
                <p className="text-xs text-text-muted mt-1">Auditable Academic Ledger</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Curriculum Pillars */}
      <section className="py-20 bg-surface-subtle border-b border-border-default">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-action-primary">
              Core Architecture
            </h2>
            <p className="mt-2 text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
              Engineered like real systems, not classroom homework.
            </p>
            <p className="mt-4 text-base text-text-secondary leading-relaxed">
              Every assignment runs in real sandboxed environments with automated testing,
              benchmark evaluations, and architectural reviews.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="rounded-card bg-surface-raised border border-border-default p-8 shadow-xs flex flex-col justify-between">
              <div>
                <div className="h-10 w-10 rounded-control bg-action-primary/10 text-action-primary flex items-center justify-center mb-6">
                  <Cpu className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-bold text-text-primary">
                  Distributed Systems & Concurrency
                </h3>
                <p className="mt-2.5 text-sm text-text-secondary leading-relaxed">
                  Design partition-tolerant consensus engines, write lock-free data structures,
                  and manage distributed state machines under network failures.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-border-default text-xs text-text-muted">
                Go &bull; Rust &bull; Raft &bull; gRPC
              </div>
            </div>

            <div className="rounded-card bg-surface-raised border border-border-default p-8 shadow-xs flex flex-col justify-between">
              <div>
                <div className="h-10 w-10 rounded-control bg-action-primary/10 text-action-primary flex items-center justify-center mb-6">
                  <Layers className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-bold text-text-primary">
                  Cloud Infrastructure & Kubernetes
                </h3>
                <p className="mt-2.5 text-sm text-text-secondary leading-relaxed">
                  Operate declarative infrastructure with Terraform, write custom Kubernetes operators,
                  and establish automated CI/CD pipelines with zero-downtime deployment.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-border-default text-xs text-text-muted">
                Kubernetes &bull; Terraform &bull; Envoy &bull; AWS
              </div>
            </div>

            <div className="rounded-card bg-surface-raised border border-border-default p-8 shadow-xs flex flex-col justify-between">
              <div>
                <div className="h-10 w-10 rounded-control bg-action-primary/10 text-action-primary flex items-center justify-center mb-6">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-bold text-text-primary">
                  Security, Observability & SRE
                </h3>
                <p className="mt-2.5 text-sm text-text-secondary leading-relaxed">
                  Instrument production telemetry using OpenTelemetry, manage rate limiters,
                  enforce cryptographic security boundaries, and resolve simulated outages.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-border-default text-xs text-text-muted">
                OpenTelemetry &bull; Prometheus &bull; mTLS &bull; SLOs
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Admissions Banner */}
      <section className="py-20 bg-surface-canvas">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-panel border border-border-default bg-surface-raised p-8 sm:p-12 shadow-sm flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="max-w-xl space-y-3">
              <div className="flex items-center gap-2">
                <StatusBadge status="success">Applications Open</StatusBadge>
                <span className="text-xs text-text-muted">Upcoming Cohort 2026.Q4</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
                Ready to accelerate your engineering career?
              </h2>
              <p className="text-sm text-text-secondary leading-relaxed">
                Applications take approximately 10 minutes. Submit your engineering background
                and complete the technical intake assessment.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Link href="/apply">
                <Button variant="primary" size="lg">
                  Start Application
                </Button>
              </Link>
              <Link href="/academy">
                <Button variant="secondary" size="lg">
                  Review Cohort Details
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
