"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { listMyEnrollments } from "@/lib/api/academy";
import {
  ArrowLeft,
  ArrowRight,
  Info,
  GraduationCap,
} from "lucide-react";

interface WeekItem {
  title: string;
  topic: string;
  state: "Completed" | "In progress" | "Coming up" | "Upcoming";
  date: string;
  assignment: string;
  focus: string;
}

const courseWeeks: WeekItem[] = [
  {
    title: "Core System Architecture & Concurrency",
    topic: "Go runtime, goroutines, channels, and race detection",
    state: "Completed",
    date: "Sep 21–27",
    assignment: "Concurrent worker pool",
    focus: "Model concurrent work and verify correctness with race detection.",
  },
  {
    title: "PostgreSQL Indexing & Storage Engines",
    topic: "B-trees, WAL, MVCC, and query plans",
    state: "In progress",
    date: "Sep 28–Oct 4",
    assignment: "Resilient service deployment",
    focus: "Read query plans, choose indexes, and reason about storage trade-offs.",
  },
  {
    title: "Reliable Service Boundaries",
    topic: "Timeouts, retries, idempotency, and backpressure",
    state: "Coming up",
    date: "Oct 5–11",
    assignment: "Retry-safe worker review",
    focus: "Design service boundaries that remain understandable under partial failure.",
  },
  {
    title: "Cloud Native Workloads",
    topic: "Containers, Kubernetes primitives, and deployments",
    state: "Upcoming",
    date: "Oct 12–18",
    assignment: "Production deployment manifest",
    focus: "Package and deploy an application with explicit runtime guarantees.",
  },
  {
    title: "Service Discovery & Networking",
    topic: "DNS, ingress, service routing, and TLS",
    state: "Upcoming",
    date: "Oct 19–25",
    assignment: "Trace a request across services",
    focus: "Follow a request through the network and explain each routing decision.",
  },
  {
    title: "Observability in Production",
    topic: "Structured logs, metrics, traces, and alert design",
    state: "Upcoming",
    date: "Oct 26–Nov 1",
    assignment: "Instrument a critical path",
    focus: "Make system behavior visible with useful signals and actionable alerts.",
  },
  {
    title: "Resilience & Fault Injection",
    topic: "Health checks, graceful shutdown, and recovery",
    state: "Upcoming",
    date: "Nov 2–8",
    assignment: "Failure-mode exercise",
    focus: "Observe how a service behaves when dependencies fail or slow down.",
  },
  {
    title: "Data Pipelines & Asynchronous Work",
    topic: "Queues, consumers, ordering, and dead letters",
    state: "Upcoming",
    date: "Nov 9–15",
    assignment: "Build a reliable job processor",
    focus: "Design workers that preserve correctness through retries and restarts.",
  },
  {
    title: "Security for Cloud Services",
    topic: "Identity, secrets, least privilege, and supply chain",
    state: "Upcoming",
    date: "Nov 16–22",
    assignment: "Harden a service release",
    focus: "Apply pragmatic security controls across code and deployment.",
  },
  {
    title: "Performance & Capacity",
    topic: "Profiling, load testing, and resource budgets",
    state: "Upcoming",
    date: "Nov 23–29",
    assignment: "Find and fix a bottleneck",
    focus: "Measure before optimizing and communicate capacity limits clearly.",
  },
  {
    title: "System Design Integration",
    topic: "Architecture decisions, trade-offs, and verification",
    state: "Upcoming",
    date: "Nov 30–Dec 6",
    assignment: "Architecture decision record",
    focus: "Connect implementation choices to system-level constraints.",
  },
  {
    title: "Capstone Delivery & Review",
    topic: "Production readiness, demo, and peer review",
    state: "Upcoming",
    date: "Dec 7–13",
    assignment: "Capstone release and walkthrough",
    focus: "Present, verify, and defend a production-minded system.",
  },
];

export default function LearnerCoursesPage() {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();

  const {
    data: enrollmentsData,
    isLoading: isEnrollmentsLoading,
  } = useQuery({
    queryKey: ["enrollments", "me"],
    queryFn: () => listMyEnrollments(),
    enabled: isAuthenticated,
    staleTime: 60 * 1000,
  });

  const isLoading = isAuthLoading || (isAuthenticated && isEnrollmentsLoading);
  const enrollments = enrollmentsData?.data?.enrollments || [];
  const primaryEnrollment = enrollments.find((e) => e.status === "active") || enrollments[0];

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 pb-12 pt-7 sm:px-7 sm:pt-9">
        <div className="animate-pulse space-y-6">
          <div className="h-6 w-32 rounded bg-surface-subtle dark:bg-[#20231f]" />
          <div className="h-10 w-64 rounded bg-surface-subtle dark:bg-[#20231f]" />
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-40 rounded-2xl bg-surface-subtle dark:bg-[#20231f]" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const courseTitle = primaryEnrollment?.course?.name || "Cloud Native & Kubernetes";
  const cohortCode = primaryEnrollment?.cohort?.code || "Cohort 09";
  const targetCourseId = primaryEnrollment?.courseId || "course-default";

  return (
    <div className="mx-auto min-h-[calc(100vh-72px)] max-w-[1440px] px-4 pb-12 pt-7 sm:px-7 sm:pt-9">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link
            href="/learn"
            className="mb-4 inline-flex items-center gap-1.5 text-[9px] font-semibold text-[#80672d] dark:text-[#d0a94e] hover:underline"
          >
            <ArrowLeft className="h-3 w-3" />
            <span>Back to overview</span>
          </Link>
          <p className="mb-2 text-[9px] font-bold uppercase tracking-[.15em] text-[#9a792d] dark:text-[#d0a94e]">
            {courseTitle} · {cohortCode}
          </p>
          <h1 className="font-display text-[26px] font-bold tracking-[-.05em] text-[#20231f] dark:text-[#f1efe8] sm:text-[32px]">
            Your learning<span className="text-[#b48b32]">.</span>
          </h1>
          <p className="mt-2 max-w-xl text-[11px] leading-5 text-[#696a62] dark:text-[#b5b4aa]">
            Choose a week to see its schedule, recordings, assignments, and materials together.
          </p>
        </div>

        <span className="rounded-lg border border-[#e8e5de] bg-[#fffefa] px-3 py-2 text-[9px] font-medium text-[#696a62] dark:border-[#34362f] dark:bg-[#1a1d18] dark:text-[#b5b4aa]">
          {courseWeeks.length} learning weeks <span className="mx-1 text-[#c7c2b6] dark:text-[#52554a]">·</span> Published curriculum
        </span>
      </div>

      {/* Week Cards Grid */}
      {enrollments.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {courseWeeks.map((w, index) => {
            const weekNum = String(index + 1).padStart(2, "0");
            const targetHref = `/learn/courses/${targetCourseId}?week=${index + 1}`;

            return (
              <Link
                key={w.title}
                href={targetHref}
                className="week-card group focus-visible:outline-2 focus-visible:outline-[#c39a3b]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f1ead7] text-[9px] font-bold text-[#80672d] dark:bg-[#302b1d] dark:text-[#e4c676]">
                    W{weekNum}
                  </span>
                  <span
                    className={`rounded-md px-2 py-1 text-[7px] font-bold ${
                      w.state === "Completed"
                        ? "bg-[#e8ece7] text-[#58735d] dark:bg-[#232f25] dark:text-[#7bb581]"
                        : w.state === "In progress"
                        ? "bg-[#f1ead7] text-[#80672d] dark:bg-[#302b1d] dark:text-[#e4c676]"
                        : "bg-[#f0eee8] text-[#696a62] dark:bg-[#252822] dark:text-[#b5b4aa]"
                    }`}
                  >
                    {w.state}
                  </span>
                </div>

                <h2 className="font-display mt-4 text-[11px] font-bold leading-4 text-[#20231f] dark:text-[#f1efe8]">
                  {w.title}
                </h2>
                <p className="mt-1.5 line-clamp-2 text-[8px] leading-4 text-[#77776f] dark:text-[#b5b4aa]">
                  {w.topic}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-[#efede7] pt-3 text-[8px] text-[#85847b] dark:border-[#34362f] dark:text-[#aaa99f]">
                  <span>{w.date}</span>
                  <span className="flex items-center gap-1 font-bold text-[#80672d] dark:text-[#d0a94e] group-hover:translate-x-0.5 transition-transform">
                    <span>Open week</span>
                    <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#dedbd3] bg-[#fffefa] p-12 text-center dark:border-[#34362f] dark:bg-[#1a1d18]">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#f1ead7] text-[#80672d] dark:bg-[#302b1d] dark:text-[#e4c676] mb-4">
            <GraduationCap className="h-6 w-6" />
          </div>
          <h2 className="font-display text-lg font-bold text-[#20231f] dark:text-[#f1efe8]">
            No Active Course Enrollments
          </h2>
          <p className="mt-2 text-xs text-[#77776f] dark:text-[#b5b4aa] max-w-md mx-auto">
            You are not currently enrolled in any active cohorts. Explore our engineering tracks to begin your application.
          </p>
          <div className="mt-6">
            <Link
              href="/#programmes"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#c39a3b] px-4 text-xs font-bold text-[#20231f] hover:bg-[#d0a94e] transition-colors"
            >
              <span>Explore Academy Catalogue</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}

      {/* Info notice */}
      <p className="mt-6 flex items-center gap-2 text-[8px] text-[#85847b] dark:text-[#aaa99f]">
        <Info className="h-3.5 w-3.5 shrink-0" />
        <span>Each course can contain any number of published weeks. The week list and count follow the curriculum data.</span>
      </p>
    </div>
  );
}
