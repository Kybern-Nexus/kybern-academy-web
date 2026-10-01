"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { listMyEnrollments, type LearnerEnrollment } from "@/lib/api/academy";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  BookOpen,
  Calendar,
  Clock,
  ExternalLink,
  GraduationCap,
  Layers,
  Sparkles,
  Terminal,
  ArrowRight,
  CheckCircle,
} from "lucide-react";

export default function LearnerDashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<"courses" | "schedule" | "labs">("courses");

  // Fetch enrollments for the logged in learner
  const {
    data: enrollmentsData,
    isLoading: isEnrollmentsLoading,
    error: enrollmentsError,
  } = useQuery({
    queryKey: ["enrollments", "me"],
    queryFn: () => listMyEnrollments(),
    enabled: isAuthenticated,
    staleTime: 60 * 1000,
  });

  // Client-side authentication guard
  React.useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      router.replace("/login?redirect=/learn");
    }
  }, [isAuthenticated, isAuthLoading, router]);

  if (isAuthLoading || (isAuthenticated && isEnrollmentsLoading)) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="animate-pulse space-y-8">
          <div className="h-28 rounded-panel bg-surface-subtle" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="h-40 rounded-card bg-surface-subtle" />
            <div className="h-40 rounded-card bg-surface-subtle" />
            <div className="h-40 rounded-card bg-surface-subtle" />
          </div>
          <div className="h-64 rounded-panel bg-surface-subtle" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const enrollments: LearnerEnrollment[] = enrollmentsData?.data?.enrollments || [];
  const activeEnrollments = enrollments.filter(
    (e) => e.status === "active"
  );

  return (
    <div className="min-h-screen bg-surface-canvas py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Welcome Header */}
        <div className="relative overflow-hidden rounded-panel border border-border-default bg-surface-raised p-6 sm:p-8 shadow-xs">
          <div className="absolute right-0 top-0 -mr-16 -mt-16 h-64 w-64 rounded-full bg-action-primary/10 blur-3xl pointer-events-none" />
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <StatusBadge status="brand" size="sm">
                  <Sparkles className="h-3 w-3 mr-1" aria-hidden="true" />
                  Learner Portal
                </StatusBadge>
                {activeEnrollments.length > 0 && (
                  <StatusBadge status="success" size="sm">
                    Enrolled Student
                  </StatusBadge>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
                Welcome back, {user?.email ? user.email.split("@")[0] : "Learner"}
              </h1>
              <p className="mt-1.5 text-sm text-text-secondary max-w-2xl">
                Track your active cohort progress, access lab runtime environments, and participate in peer code reviews.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Link href="/curriculum">
                <Button variant="secondary" size="sm" className="gap-1.5">
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <span>Syllabus</span>
                </Button>
              </Link>
              <Link href="/academy">
                <Button variant="quiet" size="sm" className="gap-1.5">
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  <span>Catalogue</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Quick Stats Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-card border border-border-default bg-surface-raised p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                Active Courses
              </p>
              <GraduationCap className="h-5 w-5 text-action-primary" aria-hidden="true" />
            </div>
            <p className="mt-2 text-3xl font-extrabold text-text-primary">
              {activeEnrollments.length}
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              {activeEnrollments.length === 1 ? "1 active track in session" : `${activeEnrollments.length} active tracks in session`}
            </p>
          </div>

          <div className="rounded-card border border-border-default bg-surface-raised p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                Total Enrollments
              </p>
              <Layers className="h-5 w-5 text-text-muted" aria-hidden="true" />
            </div>
            <p className="mt-2 text-3xl font-extrabold text-text-primary">
              {enrollments.length}
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              Lifetime admissions
            </p>
          </div>

          <div className="rounded-card border border-border-default bg-surface-raised p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                Cadence
              </p>
              <Calendar className="h-5 w-5 text-text-muted" aria-hidden="true" />
            </div>
            <p className="mt-2 text-3xl font-extrabold text-text-primary">
              Cohort 2026
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              Weekly lab evaluations
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="border-b border-border-default">
          <nav className="flex space-x-6" aria-label="Dashboard Tabs">
            <button
              onClick={() => setActiveTab("courses")}
              className={`pb-3 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === "courses"
                  ? "border-action-primary text-action-primary"
                  : "border-transparent text-text-secondary hover:text-text-primary"
              }`}
            >
              <GraduationCap className="h-4 w-4" />
              <span>My Enrolled Courses</span>
              <span className="ml-1 rounded-full bg-surface-subtle px-2 py-0.5 text-xs text-text-secondary">
                {enrollments.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab("schedule")}
              className={`pb-3 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === "schedule"
                  ? "border-action-primary text-action-primary"
                  : "border-transparent text-text-secondary hover:text-text-primary"
              }`}
            >
              <Calendar className="h-4 w-4" />
              <span>Weekly Schedule</span>
            </button>
            <button
              onClick={() => setActiveTab("labs")}
              className={`pb-3 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === "labs"
                  ? "border-action-primary text-action-primary"
                  : "border-transparent text-text-secondary hover:text-text-primary"
              }`}
            >
              <Terminal className="h-4 w-4" />
              <span>Lab Environments</span>
            </button>
          </nav>
        </div>

        {/* Tab 1: Enrolled Courses */}
        {activeTab === "courses" && (
          <div className="space-y-6">
            {enrollmentsError && (
              <div
                role="alert"
                className="rounded-control border border-status-danger/30 bg-status-danger/10 p-4 text-sm text-status-danger"
              >
                Failed to load enrollments. Please refresh or try again later.
              </div>
            )}

            {enrollments.length === 0 ? (
              <div className="rounded-panel border border-dashed border-border-default bg-surface-raised p-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-control bg-surface-subtle text-text-muted mb-4">
                  <GraduationCap className="h-7 w-7" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-bold text-text-primary">No course enrollments yet</h3>
                <p className="mt-2 text-sm text-text-secondary max-w-md mx-auto">
                  You do not have any confirmed course enrollments under this account yet. Explore our open cohorts and submit an application to begin.
                </p>
                <div className="mt-6">
                  <Link href="/academy">
                    <Button variant="primary" className="gap-2">
                      <span>Explore Open Cohorts</span>
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {enrollments.map((item) => {
                  const { course, cohort } = item;
                  const isActive = item.status === "active";
                  const startsDate = cohort.startsAt
                    ? new Date(cohort.startsAt).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "Scheduled";

                  return (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between rounded-panel border border-border-default bg-surface-raised p-6 shadow-xs hover:border-action-primary/40 transition-colors"
                    >
                      <div>
                        {/* Course Card Top Badges */}
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <StatusBadge
                            status={isActive ? "success" : "neutral"}
                            size="sm"
                          >
                            {isActive ? "Active Enrollment" : item.status}
                          </StatusBadge>
                          <span className="text-xs font-mono font-medium text-text-muted bg-surface-subtle px-2 py-0.5 rounded">
                            {course.code}
                          </span>
                        </div>

                        {/* Title & Description */}
                        <h2 className="text-xl font-bold tracking-tight text-text-primary">
                          {course.name}
                        </h2>
                        <p className="mt-2 text-sm text-text-secondary line-clamp-3 leading-relaxed">
                          {course.description ||
                            "Intensive software engineering curriculum focusing on production-grade systems, automated testing, and verification."}
                        </p>

                        {/* Metadata Box */}
                        <div className="mt-5 grid grid-cols-2 gap-3 rounded-control border border-border-default bg-surface-subtle p-3.5 text-xs">
                          <div>
                            <span className="text-text-muted block">Cohort</span>
                            <span className="font-semibold text-text-primary mt-0.5 block">
                              {cohort.name}
                            </span>
                          </div>
                          <div>
                            <span className="text-text-muted block">Starts</span>
                            <span className="font-semibold text-text-primary mt-0.5 block flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5 text-action-primary" />
                              {startsDate}
                            </span>
                          </div>
                          <div>
                            <span className="text-text-muted block">Format</span>
                            <span className="font-semibold text-text-primary mt-0.5 block">
                              Live &amp; Capstone
                            </span>
                          </div>
                          <div>
                            <span className="text-text-muted block">Track</span>
                            <span className="font-semibold text-text-primary mt-0.5 block flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5 text-text-muted" />
                              Full Capstone
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Card Actions */}
                      <div className="mt-6 pt-4 border-t border-border-default flex items-center justify-between gap-3">
                        <Link href="/curriculum" className="text-xs text-action-primary font-semibold hover:underline">
                          View Track Syllabus &rarr;
                        </Link>
                        <Button
                          variant={isActive ? "primary" : "secondary"}
                          size="sm"
                          className="gap-1.5"
                          onClick={() => alert(`Entering ${course.name} workspace environment...`)}
                        >
                          <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Enter Classroom</span>
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Weekly Schedule */}
        {activeTab === "schedule" && (
          <div className="rounded-panel border border-border-default bg-surface-raised p-6 shadow-xs space-y-6">
            <div>
              <h2 className="text-xl font-bold text-text-primary">Cohort Weekly Cadence</h2>
              <p className="mt-1 text-sm text-text-secondary">
                Weekly schedule of live lectures, office hours, and asynchronous lab reviews.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-4 p-4 rounded-control border border-border-default bg-surface-subtle">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-action-primary text-action-primary-foreground font-bold text-sm">
                  M
                </div>
                <div>
                  <h4 className="font-semibold text-text-primary text-sm">
                    Architecture Lecture &amp; System Walkthrough
                  </h4>
                  <p className="text-xs text-text-secondary mt-1">
                    Mondays • 18:00 - 20:00 UTC • Distributed State &amp; Concurrency
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-control border border-border-default bg-surface-subtle">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-action-primary text-action-primary-foreground font-bold text-sm">
                  W
                </div>
                <div>
                  <h4 className="font-semibold text-text-primary text-sm">
                    Lab Handoff &amp; Verification Checkpoint
                  </h4>
                  <p className="text-xs text-text-secondary mt-1">
                    Wednesdays • 17:00 - 19:00 UTC • Live debugging and trace analysis
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-control border border-border-default bg-surface-subtle">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-action-primary text-action-primary-foreground font-bold text-sm">
                  F
                </div>
                <div>
                  <h4 className="font-semibold text-text-primary text-sm">
                    Peer Code Review &amp; Capstone Demo
                  </h4>
                  <p className="text-xs text-text-secondary mt-1">
                    Fridays • 18:00 - 19:30 UTC • Production resilience &amp; failure injections
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Lab Environments */}
        {activeTab === "labs" && (
          <div className="rounded-panel border border-border-default bg-surface-raised p-6 shadow-xs space-y-6">
            <div>
              <h2 className="text-xl font-bold text-text-primary">Cloud Lab Tooling</h2>
              <p className="mt-1 text-sm text-text-secondary">
                Configure your local development environment to match production benchmarks.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-control border border-border-default bg-surface-subtle space-y-2">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-status-success" />
                  <span className="font-semibold text-sm text-text-primary">Docker &amp; Containerization</span>
                </div>
                <p className="text-xs text-text-secondary">
                  Local Postgres 17, Redis 7, and OpenTelemetry collector images provided in lab repositories.
                </p>
              </div>

              <div className="p-4 rounded-control border border-border-default bg-surface-subtle space-y-2">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-status-success" />
                  <span className="font-semibold text-sm text-text-primary">CLI Diagnostic Suite</span>
                </div>
                <p className="text-xs text-text-secondary">
                  Kybern verification CLI runs contract tests, load scenarios, and chaos injection scripts.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
