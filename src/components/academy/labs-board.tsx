"use client";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { CourseLabs } from "@/components/academy/course-labs";
import { useQuery } from "@tanstack/react-query";
import { listPublicLabs } from "@/lib/api/academy";
import { QueryState } from "@/components/academy/workspace";
import { EmptyState } from "@/components/feedback/empty-state";
import { LabCard } from "@/components/academy/lab-card";
import { ApprovedLabsHero } from "@/components/academy/approved-public-heroes";
import { Search, GraduationCap, ArrowRight } from "lucide-react";
export function LabsBoard({ courseView = false }: { courseView?: boolean }) {
  const auth = useAuth();
  const [inspecting, setInspecting] = useState(false);
  const [search, setSearch] = useState("");
  const [offset, setOffset] = useState(0);
  const query = useQuery({
    queryKey: ["public-labs", offset],
    queryFn: () => listPublicLabs({ limit: 12, offset }),
  });
  return (
    <div className="mx-auto max-w-[1380px] px-4 pb-16 pt-9 sm:px-7 sm:pt-12">
      <div className="mb-5 flex items-center gap-2 text-[8px] font-semibold uppercase tracking-[.15em] text-text-muted">
        <Link href="/">Academy</Link>
        <span>›</span>
        <span className="text-text-primary">Break-It Labs</span>
      </div>
      {(!courseView || !inspecting) && (
        <ApprovedLabsHero total={query.data?.meta.total} />
      )}
      <nav aria-label="Lab catalogue" className="mt-6 flex flex-wrap gap-2">
        <Link
          href="/labs"
          aria-current={!courseView ? "page" : undefined}
          className="academy-filter"
        >
          Published scenarios
        </Link>
        <Link
          href={
            auth.isAuthenticated
              ? "/labs?view=course"
              : "/login?redirect=%2Flabs%3Fview%3Dcourse"
          }
          aria-current={courseView ? "page" : undefined}
          className="academy-filter"
        >
          {auth.isAuthenticated ? "My course labs" : "Sign in to submit a fix"}
        </Link>
      </nav>
      {courseView ? (
        auth.isLoading ? (
          <p className="mt-6 text-xs text-text-muted">Loading account…</p>
        ) : auth.isAuthenticated ? (
          <CourseLabs onDetailChange={setInspecting} />
        ) : (
          <section className="academy-card mt-6 p-6">
            <h2 className="font-display text-base font-bold">
              Sign in to submit a fix
            </h2>
            <p className="mt-2 text-xs text-text-muted">
              Fix submissions require an active enrollment in the lab’s course.
            </p>
            <Link
              className="academy-dark-button mt-4"
              href="/login?redirect=%2Flabs%3Fview%3Dcourse"
            >
              Sign in
            </Link>
          </section>
        )
      ) : (
        <>
          <section id="scenarios" className="mt-9">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-[8px] font-bold uppercase tracking-[.15em] text-text-accent">
                  The incident board
                </p>
                <h2 className="font-display mt-1.5 text-[21px] font-bold tracking-[-.04em] sm:text-[25px]">
                  Choose a system to investigate.
                </h2>
                <p className="mt-1.5 text-[9px] text-text-secondary">
                  Explore published investigations and verified repairs.
                </p>
              </div>
              <span className="text-[8px] text-text-muted">
                {query.data?.meta.total ?? "—"} published scenarios
              </span>
            </div>
            <div className="mt-5 flex flex-col justify-between gap-2.5 md:flex-row">
              <label className="flex h-10 items-center gap-2.5 rounded-lg border border-border-default bg-surface-card px-3 text-text-muted">
                <Search className="h-3.5 w-3.5" />
                <input
                  type="search"
                  aria-label="Search labs on this page"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-transparent text-[9px] outline-none md:w-64"
                  placeholder="Search incidents, systems, or tools"
                />
              </label>
              <span className="academy-filter" aria-current="true">
                All published scenarios
              </span>
            </div>
          </section>
          <QueryState
            pending={query.isLoading}
            error={query.error}
            retry={() => {
              void query.refetch();
            }}
          >
            <div className="mt-4 grid gap-3.5 md:grid-cols-2 xl:grid-cols-3">
              {query.data?.data
                .filter((l) =>
                  l.title.toLowerCase().includes(search.toLowerCase()),
                )
                .map((lab) => (
                  <LabCard key={lab.id} lab={lab} href={`/labs/${lab.id}`} />
                ))}
            </div>
            {query.data &&
              query.data.data.length > 0 &&
              !query.data.data.some((l) =>
                l.title.toLowerCase().includes(search.toLowerCase()),
              ) && (
                <p className="academy-card mt-4 p-8 text-center text-[10px] text-text-muted">
                  No scenarios match your search on this page.
                </p>
              )}
            {query.data?.data.length === 0 && (
              <EmptyState
                title="No public labs published yet"
                description="Published solutions to closed labs will appear here."
              />
            )}
          </QueryState>
          <div className="mt-6 flex gap-4">
            <button
              className="academy-link"
              disabled={offset === 0}
              onClick={() => setOffset(Math.max(0, offset - 12))}
            >
              Previous
            </button>
            <button
              className="academy-link"
              disabled={!query.data || offset + 12 >= query.data.meta.total}
              onClick={() => setOffset(offset + 12)}
            >
              Next
            </button>
          </div>
          <section className="mt-8 grid gap-3 rounded-xl border border-border-default bg-surface-soft p-4 sm:grid-cols-[1fr_auto] sm:items-center sm:p-5">
            <div className="flex items-start gap-3">
              <span className="academy-icon bg-surface-card">
                <GraduationCap className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-display text-[10px] font-bold">
                  Want to submit your own fix?
                </h3>
                <p className="mt-1 max-w-xl text-[8px] leading-4 text-text-secondary">
                  Published scenarios and selected fixes are open to everyone.
                  Sign in to access your course labs and submit fixes for
                  review.
                </p>
              </div>
            </div>
            <Link
              href={
                auth.isAuthenticated
                  ? "/labs?view=course"
                  : "/login?redirect=%2Flabs%3Fview%3Dcourse"
              }
              className="academy-dark-button h-9 text-[8px]"
            >
              {auth.isAuthenticated ? "Open my course labs" : "Sign in"}{" "}
              <ArrowRight className="h-3 w-3" />
            </Link>
          </section>
        </>
      )}
    </div>
  );
}
