"use client";
import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { listPublicAlumni } from "@/lib/api/academy";
import { QueryState } from "@/components/academy/workspace";
import { EmptyState } from "@/components/feedback/empty-state";
import { ApprovedAlumniHero } from "@/components/academy/approved-public-heroes";
import { Search, Sparkles, HeartHandshake, ArrowRight } from "lucide-react";
export default function Page() {
  const [course, setCourse] = useState("");
  const [search, setSearch] = useState("");
  const [offset, setOffset] = useState(0);
  const query = useQuery({
    queryKey: ["public-alumni", offset],
    queryFn: () => listPublicAlumni({ limit: 24, offset }),
  });
  const people =
    query.data?.data.filter(
      (p) =>
        (!course || p.courseName === course) &&
        `${p.displayName} ${p.courseName} ${p.cohortName} ${p.capstoneTitle}`
          .toLowerCase()
          .includes(search.toLowerCase()),
    ) ?? [];
  return (
    <div>
      <ApprovedAlumniHero people={query.data?.data ?? []} />
      <section className="mx-auto max-w-[1320px] px-4 py-9 sm:px-7 sm:py-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[8px] font-bold uppercase tracking-[.16em] text-text-accent">
              Browse the community
            </p>
            <h2 className="font-display mt-2 text-[22px] font-extrabold tracking-[-.045em] sm:text-[27px]">
              Alumni profiles
            </h2>
            <p className="mt-1.5 text-[9px] leading-4 text-text-secondary">
              Get to know the people, their learning paths, and the capstone
              work they chose to share.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-border-default bg-surface-card px-2.5 py-1.5 text-[7px] font-bold uppercase tracking-wider text-text-muted">
            <Sparkles className="h-3 w-3 text-text-accent" />
            Public profiles
          </span>
        </div>
        <div className="mt-5 flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <label className="flex h-10 w-full items-center gap-2.5 rounded-lg border border-border-default bg-surface-card px-3 text-text-muted lg:max-w-[390px]">
            <Search className="h-3.5 w-3.5" />
            <input
              className="w-full bg-transparent text-[9px] outline-none"
              aria-label="Search alumni on this page"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, programme, or capstone"
            />
          </label>
          <div
            className="flex gap-1.5 overflow-x-auto pb-1"
            role="group"
            aria-label="Filter alumni by programme"
          >
            {["", ...new Set(query.data?.data.map((p) => p.courseName))].map(
              (c) => (
                <button
                  key={c}
                  className="academy-filter"
                  aria-pressed={course === c}
                  onClick={() => setCourse(c)}
                >
                  {c || "All programmes"}
                </button>
              ),
            )}
          </div>
        </div>
        <p className="mt-4 border-b border-border-default pb-2.5 text-[8px] text-text-muted">
          <b>{people.length} profiles</b> · Published graduate projects
        </p>
        <QueryState
          pending={query.isLoading}
          error={query.error}
          retry={() => {
            void query.refetch();
          }}
        >
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {people.map((p, index) => (
              <Link
                key={p.id}
                href={`/alumni/${p.slug}`}
                className="academy-card group p-3 text-left transition hover:-translate-y-0.5 hover:border-action-primary"
              >
                <div
                  className={`relative h-[128px] overflow-hidden rounded-lg ${index % 2 ? "bg-surface-sage" : "bg-surface-illustration"}`}
                >
                  <span className="absolute -right-4 -top-8 h-32 w-32 rounded-full border border-border-illustration" />
                  <span className="absolute right-4 top-5 h-20 w-20 rounded-full border border-border-illustration" />
                  <div className="absolute bottom-3 left-3 flex items-center gap-2.5">
                    <span className="grid h-11 w-11 place-items-center rounded-full border-2 border-surface-card bg-surface-gold text-[10px] font-bold text-text-accent">
                      {p.displayName
                        .split(" ")
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join("")}
                    </span>
                    <span className="rounded-full bg-surface-card/85 px-2 py-1 text-[7px] font-bold text-text-secondary">
                      {p.cohortName}
                    </span>
                  </div>
                  <span className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full bg-surface-card/90 text-text-secondary">
                    ↗
                  </span>
                </div>
                <div className="px-1 pb-1 pt-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-display truncate text-[12px] font-extrabold tracking-[-.025em]">
                        {p.displayName}
                      </h3>
                      <p className="mt-1 text-[8px] font-semibold text-text-accent">
                        {p.courseName}
                      </p>
                    </div>
                    <span className="mt-0.5 rounded-md bg-surface-soft px-1.5 py-1 text-[6px] font-bold uppercase tracking-wide text-text-muted">
                      Graduate
                    </span>
                  </div>
                  <div className="mt-3 border-t border-border-default pt-2.5">
                    <p className="text-[7px] font-bold uppercase tracking-[.11em] text-text-muted">
                      Capstone
                    </p>
                    <p className="mt-1 line-clamp-2 text-[9px] font-semibold leading-4 text-text-secondary">
                      {p.capstoneTitle}
                    </p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-[8px] font-bold text-text-accent">
                    Alumni profile →
                  </span>
                </div>
              </Link>
            ))}
          </div>
          {people.length === 0 && (
            <EmptyState
              title={
                search || course
                  ? "No alumni match that search"
                  : "No alumni profiles published yet"
              }
              description={
                search || course || course
                  ? "Try a different name, programme, or project."
                  : "Published graduate profiles will appear here."
              }
            />
          )}
        </QueryState>
        <div className="mt-8 flex gap-4">
          <button
            className="academy-link"
            disabled={offset === 0}
            onClick={() => setOffset(Math.max(0, offset - 24))}
          >
            Previous
          </button>
          <button
            className="academy-link"
            disabled={!query.data || offset + 24 >= query.data.meta.total}
            onClick={() => setOffset(offset + 24)}
          >
            Next
          </button>
        </div>
        <div className="mt-8 flex flex-col items-center justify-between gap-3 rounded-xl border border-border-default bg-surface-soft p-4 sm:flex-row sm:px-5">
          <div className="flex items-start gap-3">
            <span className="academy-icon bg-surface-card">
              <HeartHandshake className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[9px] font-bold">Your path could be next.</p>
              <p className="mt-1 text-[8px] leading-4 text-text-secondary">
                Explore a programme, practise with a cohort, and build work
                you’re ready to share.
              </p>
            </div>
          </div>
          <Link href="/#programmes" className="academy-dark-button text-[8px]">
            Explore programmes <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </section>
    </div>
  );
}
