"use client";
import Link from "next/link";
import { ArrowUpRight, Terminal, LockOpen } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { listPublicLabs, listPublicAlumni } from "@/lib/api/academy";
import { QueryState } from "./workspace";
import { EmptyState } from "@/components/feedback/empty-state";
export function PublicHighlights({ kind }: { kind: "labs" | "alumni" }) {
  const labs = useQuery({
    queryKey: ["public-labs", "highlights"],
    queryFn: () => listPublicLabs({ limit: 2 }),
    enabled: kind === "labs",
  });
  const alumni = useQuery({
    queryKey: ["public-alumni", "highlights"],
    queryFn: () => listPublicAlumni({ limit: 3 }),
    enabled: kind === "alumni",
  });
  const query = kind === "labs" ? labs : alumni;
  return (
    <div className={kind === "labs" ? "" : "mt-7"}>
      <QueryState
        pending={query.isLoading}
        error={query.error}
        retry={() => {
          void query.refetch();
        }}
      >
        <div
          className={
            kind === "labs"
              ? "grid gap-3 sm:grid-cols-2"
              : "grid gap-4 md:grid-cols-3"
          }
        >
          {kind === "labs"
            ? labs.data?.data.map((lab) => (
                <Link
                  className="rounded-xl border border-border-default bg-surface-canvas p-4 transition hover:border-action-primary"
                  key={lab.id}
                  href={`/labs/${lab.id}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-md bg-surface-gold px-2 py-1 text-[8px] font-bold uppercase tracking-wider text-text-accent">
                      {lab.phase}
                    </span>
                    <Terminal className="h-4 w-4 text-text-accent" />
                  </div>
                  <h3 className="mt-4 text-[12px] font-bold">{lab.title}</h3>
                  <div className="mt-4 flex items-center justify-between border-t border-border-default pt-3 text-[9px] text-text-muted">
                    <span>Inspect scenario →</span>
                    <span className="flex items-center gap-1">
                      <LockOpen className="h-3 w-3" />
                      Public
                    </span>
                  </div>
                </Link>
              ))
            : alumni.data?.data.map((person) => (
                <Link
                  className="group flex items-center gap-4 rounded-xl border border-border-default bg-surface-card p-5 transition hover:-translate-y-0.5 hover:border-action-primary"
                  key={person.id}
                  href={`/alumni/${person.slug}`}
                >
                  <span className="academy-avatar h-12 w-12 shrink-0">
                    {person.displayName
                      .split(" ")
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join("")}
                  </span>
                  <span>
                    <b className="block text-[12px]">{person.displayName}</b>
                    <span className="mt-1 block text-[9px] text-text-muted">
                      {person.courseName} · {person.cohortName}
                    </span>
                    <span className="mt-1.5 block text-[9px] text-text-accent">
                      Alumni profile
                    </span>
                  </span>
                  <ArrowUpRight className="ml-auto h-4 w-4 shrink-0 text-text-muted" />
                </Link>
              ))}
        </div>
        {query.data?.data.length === 0 && (
          <EmptyState
            title={
              kind === "labs"
                ? "No public labs published yet"
                : "Alumni profiles will appear here"
            }
            description={
              kind === "labs"
                ? "Closed labs become available when their solutions are published."
                : "Explore graduate projects once their profiles are published."
            }
          />
        )}
      </QueryState>
    </div>
  );
}
