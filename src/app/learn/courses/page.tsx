"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { listMyEnrollments } from "@/lib/api/academy";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  BookOpen,
  Calendar,
  Clock,
  ArrowRight,
  GraduationCap,
  Sparkles,
  Layers,
  ExternalLink,
} from "lucide-react";
import { formatDate } from "@/lib/format";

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

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-48 bg-surface-subtle rounded-control" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-64 rounded-panel bg-surface-subtle" />
          <div className="h-64 rounded-panel bg-surface-subtle" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-mono font-medium text-text-muted">
            Workspace / Courses
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
          Enrolled Courses & Curricula
        </h1>
        <p className="mt-1.5 text-sm text-text-secondary max-w-2xl">
          Access your enrolled course workspaces, view weekly lecture notes, participate in live cohort classes, and review past session recordings.
        </p>
      </div>

      {/* Courses List */}
      {enrollments.length > 0 ? (
        <div className="grid grid-cols-1 gap-6">
          {enrollments.map((enrollment) => {
            const course = enrollment.course;
            const cohort = enrollment.cohort;

            return (
              <div
                key={enrollment.id}
                className="group relative overflow-hidden rounded-panel border border-border-default bg-surface-raised p-6 shadow-xs hover:border-action-primary/40 transition-all"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-3 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status="brand" size="sm">
                        <Sparkles className="h-3 w-3 mr-1" aria-hidden="true" />
                        {cohort.code}
                      </StatusBadge>
                      <StatusBadge
                        status={enrollment.status === "active" ? "success" : "neutral"}
                        size="sm"
                      >
                        {enrollment.status.toUpperCase()}
                      </StatusBadge>
                      <span className="text-xs font-mono text-text-muted">
                        Cohort {cohort.name}
                      </span>
                    </div>

                    <div>
                      <h2 className="text-xl font-bold text-text-primary group-hover:text-action-primary transition-colors">
                        <Link href={`/learn/courses/${enrollment.courseId}`}>
                          {course.name}
                        </Link>
                      </h2>
                      <p className="mt-1 text-sm text-text-secondary line-clamp-2 leading-relaxed">
                        {course.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-text-muted pt-2 border-t border-border-subtle">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-action-primary" />
                        <span>Starts: {formatDate(cohort.startsAt)}</span>
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-action-primary" />
                        <span>Ends: {formatDate(cohort.endsAt)}</span>
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Layers className="h-3.5 w-3.5 text-action-primary" />
                        <span>Live engineering cohort</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-row md:flex-col items-center justify-end gap-3 shrink-0">
                    <Link
                      href={`/learn/courses/${enrollment.courseId}`}
                      className="w-full md:w-auto"
                    >
                      <Button variant="primary" className="w-full gap-2">
                        <span>Open Workspace</span>
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                    <a
                      href="https://discord.gg/kybern"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full md:w-auto"
                    >
                      <Button variant="secondary" className="w-full gap-1.5 text-xs">
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Cohort Discord</span>
                      </Button>
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-panel border border-border-dashed border-border-default bg-surface-raised p-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-control bg-surface-subtle text-text-muted mb-4">
            <GraduationCap className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="text-lg font-bold text-text-primary">
            No Active Course Enrollments
          </h3>
          <p className="mt-2 text-sm text-text-secondary max-w-md mx-auto">
            You are not currently enrolled in any active cohorts. Explore our engineering tracks to begin your application.
          </p>
          <div className="mt-6">
            <Link href="/academy">
              <Button variant="primary" className="gap-2">
                <BookOpen className="h-4 w-4" />
                <span>Explore Academy Catalogue</span>
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
