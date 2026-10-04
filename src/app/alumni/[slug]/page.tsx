"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getPublicAlumni } from "@/lib/api/academy";
import { QueryState } from "@/components/academy/workspace";
export default function Page() {
  const { slug } = useParams<{ slug: string }>();
  const query = useQuery({
    queryKey: ["public-alumni", slug],
    queryFn: () => getPublicAlumni(slug),
  });
  const p = query.data?.data;
  return (
    <div className="mx-auto max-w-[1160px] px-4 pb-14 pt-6 sm:px-7 sm:pt-9">
      <Link href="/alumni" className="academy-link">
        Alumni ›
      </Link>
      <QueryState
        pending={query.isLoading}
        error={query.error}
        retry={() => {
          void query.refetch();
        }}
      >
        {p && (
          <>
            <div className="mt-4 grid gap-5 lg:grid-cols-[.77fr_1.23fr]">
              <aside className="academy-card h-fit overflow-hidden rounded-2xl">
                <div className="relative h-[170px] bg-surface-illustration">
                  <span className="absolute -right-8 -top-16 h-64 w-64 rounded-full border border-border-illustration" />
                  <span className="absolute right-8 top-6 h-44 w-44 rounded-full border border-border-illustration" />
                  <span className="absolute left-7 top-6 rounded-full border border-border-illustration bg-surface-card/45 px-2.5 py-1 text-[7px] font-bold uppercase tracking-[.13em] text-text-secondary">
                    Kybern Academy · Alumni
                  </span>
                  <span className="absolute -bottom-[34px] left-6 grid h-[82px] w-[82px] place-items-center rounded-full border-4 border-surface-card bg-surface-gold text-[19px] font-bold text-text-accent">
                    {p.displayName
                      .split(" ")
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join("")}
                  </span>
                </div>
                <div className="px-6 pb-6 pt-12">
                  <p className="academy-eyebrow">{p.courseName}</p>
                  <h1 className="font-display mt-1.5 text-[24px] font-extrabold tracking-[-.045em]">
                    {p.displayName}
                  </h1>
                  <p className="mt-1.5 text-[9px] text-text-muted">
                    {p.cohortName} graduate
                  </p>
                  <div className="my-5 border-t border-border-default" />
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      ["Programme", p.courseName],
                      ["Cohort", p.cohortName],
                    ].map(([label, value]) => (
                      <div
                        className="rounded-lg border border-border-default bg-surface-canvas p-3"
                        key={label}
                      >
                        <span className="text-[7px] font-bold uppercase tracking-wider text-text-muted">
                          {label}
                        </span>
                        <p className="mt-1.5 text-[9px] font-bold">{value}</p>
                      </div>
                    ))}
                  </div>
                  <p className="mt-5 text-[7px] font-bold uppercase tracking-[.12em] text-text-muted">
                    Find {p.displayName.split(" ")[0]} elsewhere
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {[
                      ["LinkedIn", p.linkedinUrl],
                      ["GitHub", p.githubUrl],
                      ["Repository", p.repositoryUrl],
                      ["Live demo", p.liveDemoUrl],
                    ]
                      .filter(([, url]) => url)
                      .map(([name, url]) => (
                        <a
                          key={name}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="academy-outline h-8 text-[8px]"
                        >
                          {name} ↗
                        </a>
                      ))}
                  </div>
                </div>
              </aside>
              <div className="space-y-4">
                <section className="academy-card rounded-2xl p-5 sm:p-6">
                  <p className="academy-eyebrow">Capstone spotlight</p>
                  <h2 className="font-display mt-3 text-[21px] font-extrabold leading-tight tracking-[-.04em] sm:text-[26px]">
                    {p.capstoneTitle}
                  </h2>
                  <p className="mt-3 whitespace-pre-wrap text-[10px] leading-[1.85] text-text-secondary">
                    {p.capstoneDescription}
                  </p>
                </section>
                {p.architectureDiagramUrl && (
                  <section className="academy-card rounded-2xl p-5 sm:p-6">
                    <div className="flex justify-between">
                      <div>
                        <p className="academy-eyebrow text-text-muted">
                          Architecture
                        </p>
                        <h3 className="font-display mt-1 text-[13px] font-bold">
                          How the pieces fit together
                        </h3>
                      </div>
                      <a
                        className="academy-link"
                        href={p.architectureDiagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Open diagram ↗
                      </a>
                    </div>
                    <a
                      className="mt-4 flex min-h-[140px] items-center justify-center rounded-xl border border-border-default bg-surface-soft text-[8px] font-semibold text-text-muted"
                      href={p.architectureDiagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View the architecture diagram ↗
                    </a>
                  </section>
                )}
                <section className="rounded-xl border border-border-default bg-surface-soft p-4">
                  <h3 className="text-[9px] font-bold">
                    A profile built around the work.
                  </h3>
                  <p className="mt-1 text-[8px] leading-4 text-text-muted">
                    This public profile shares the programme, cohort, and
                    capstone details made available by the graduate.
                  </p>
                </section>
              </div>
            </div>
            <p className="mt-5 border-t border-border-default pt-4 text-[8px] text-text-muted">
              Profile and capstone materials are shared publicly by the
              graduate.
            </p>
          </>
        )}
      </QueryState>
    </div>
  );
}
