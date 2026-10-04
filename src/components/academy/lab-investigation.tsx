import type { ReactNode } from "react";
import type { BreakItLab } from "@/lib/api/academy";

export function LabInvestigation({
  lab,
  subtitle,
  children,
  aside,
}: {
  lab: Pick<
    BreakItLab,
    "title" | "phase" | "scenario" | "brokenArtifact" | "officialSolution"
  >;
  subtitle: string;
  children: ReactNode;
  aside: ReactNode;
}) {
  return (
    <>
      <section className="relative isolate overflow-hidden rounded-[20px] bg-surface-inverse p-5 text-text-inverse sm:p-7 lg:p-8">
        <span
          aria-hidden="true"
          className="absolute -right-20 -top-36 -z-10 h-72 w-72 rounded-full border border-white/10"
        />
        <span className="rounded-md bg-action-primary/15 px-2 py-1 text-[7px] font-bold uppercase tracking-[.13em] text-action-highlight">
          {lab.phase}
        </span>
        <h1 className="font-display mt-4 text-[24px] font-bold leading-tight tracking-[-.045em] sm:text-[32px]">
          {lab.title}
          <span className="text-action-highlight">.</span>
        </h1>
        <p className="mt-2 text-[9px] leading-5 text-white/60">{subtitle}</p>
      </section>
      <div className="mt-4 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-5">
          <section className="academy-card p-4 sm:p-5">
            <p className="academy-eyebrow">Scenario outline</p>
            <h2 className="font-display mt-1 text-[12px] font-bold">
              Understand the system failure.
            </h2>
            <p className="mt-2 whitespace-pre-wrap text-[9px] leading-5 text-text-secondary">
              {lab.scenario}
            </p>
          </section>
          <section className="academy-card overflow-hidden">
            <div className="border-b border-border-default px-5 py-3">
              <p className="academy-eyebrow">Broken system architecture</p>
              <h2 className="font-display mt-1 text-[12px] font-bold">
                Inspect the supplied artifact
              </h2>
            </div>
            <pre
              tabIndex={0}
              aria-label="Read-only supplied artifact"
              className="min-h-[260px] overflow-auto whitespace-pre-wrap bg-surface-inverse p-4 font-mono text-[9px] leading-[1.8] text-text-inverse"
            >
              {lab.brokenArtifact}
            </pre>
          </section>
          <section className="academy-card p-4 sm:p-5">
            <p className="academy-eyebrow">Official solution</p>
            <h2 className="font-display mt-1 text-[13px] font-bold">
              What needed to be repaired
            </h2>
            <p className="mt-3 whitespace-pre-wrap text-[9px] leading-5 text-text-secondary">
              {lab.officialSolution || "No solution has been published yet."}
            </p>
          </section>
          {children}
        </div>
        <aside className="space-y-3 xl:sticky xl:top-[88px]">{aside}</aside>
      </div>
    </>
  );
}
