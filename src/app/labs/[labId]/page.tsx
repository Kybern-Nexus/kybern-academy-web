"use client";
import Link from "next/link";
import { LabInvestigation } from "@/components/academy/lab-investigation";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getPublicLab } from "@/lib/api/academy";
import { QueryState } from "@/components/academy/workspace";
export default function Page() {
  const { labId } = useParams<{ labId: string }>();
  const query = useQuery({
    queryKey: ["public-lab", labId],
    queryFn: () => getPublicLab(labId),
  });
  const lab = query.data?.data;
  return (
    <main className="mx-auto max-w-[1440px] px-4 pb-14 pt-7 sm:px-7">
      <div className="mb-5 flex items-center justify-between">
        <Link className="academy-link" href="/labs">
          ← All Break-It Labs
        </Link>
        <span className="rounded-md bg-surface-sage px-2 py-1 text-[7px] font-bold uppercase text-text-sage">
          Published · closed
        </span>
      </div>
      <QueryState
        pending={query.isLoading}
        error={query.error}
        retry={() => {
          void query.refetch();
        }}
      >
        {lab && (
          <>
            <LabInvestigation
              lab={lab}
              subtitle="A published system investigation. Inspect the supplied artifact and learn from verified repairs."
              aside={
                <>
                  <section className="academy-card p-4">
                    <div className="flex justify-between">
                      <h2 className="text-[7px] font-bold uppercase tracking-[.14em] text-text-muted">
                        Incident status
                      </h2>
                      <b className="text-[8px] text-text-sage">{lab.phase}</b>
                    </div>
                    <p className="mt-4 text-[8px] text-text-secondary">
                      Public to inspect · Published investigation
                    </p>
                  </section>
                  <section className="academy-card p-4">
                    <h2 className="font-display text-[10px] font-bold">
                      This lab is closed
                    </h2>
                    <p className="mt-1 text-[8px] leading-4 text-text-muted">
                      Inspect the published investigation and selected fixes.
                      Sign in to access open labs in your enrolled course.
                    </p>
                    <Link
                      className="academy-dark-button mt-4 w-full"
                      href="/labs?view=course"
                    >
                      Open my course labs →
                    </Link>
                    <Link
                      href="/#programmes"
                      className="academy-outline mt-2 h-8 w-full text-[8px]"
                    >
                      Explore Academy cohorts
                    </Link>
                  </section>
                  <section className="academy-card bg-surface-soft p-4">
                    <h3 className="text-[8px] font-bold uppercase tracking-wider">
                      Lab rules
                    </h3>
                    <p className="mt-2 text-[7px] leading-4 text-text-secondary">
                      Keep investigations focused on the supplied artifact.
                      Verified fixes may be featured in the lab history.
                    </p>
                  </section>
                </>
              }
            >
              <section className="academy-card p-4 sm:p-5">
                <p className="academy-eyebrow">Community repairs</p>
                <h2 className="font-display mt-1 text-[13px] font-bold">
                  See how other engineers investigated it.
                </h2>
                <div className="mt-4 divide-y divide-border-default">
                  {lab.winners.map((w) => (
                    <article key={w.id} className="py-3">
                      <h3 className="text-[9px] font-bold">
                        {`${w.student.firstName} ${w.student.lastName}`.trim() ||
                          "Selected community repair"}
                      </h3>
                      <p className="mt-1 whitespace-pre-wrap text-[8px] leading-4 text-text-secondary">
                        {w.citation}
                      </p>
                      <details className="mt-2 text-[8px]">
                        <summary className="cursor-pointer font-bold text-text-accent">
                          View fix
                        </summary>
                        <pre className="mt-2 overflow-auto whitespace-pre-wrap rounded-lg bg-surface-soft p-3 text-[8px] leading-4">
                          {w.proposedFix}
                        </pre>
                      </details>
                    </article>
                  ))}
                  {!lab.winners.length && (
                    <p className="text-[8px] text-text-muted">
                      No winning fixes published.
                    </p>
                  )}
                </div>
              </section>
            </LabInvestigation>
          </>
        )}
      </QueryState>
    </main>
  );
}
