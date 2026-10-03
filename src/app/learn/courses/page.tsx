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

import { COURSE_WEEKS } from "@/lib/academy-weeks";

const courseWeeks = COURSE_WEEKS;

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
