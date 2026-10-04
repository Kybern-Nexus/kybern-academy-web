import Link from "next/link";
import { ArrowUpRight, CircleCheck } from "lucide-react";
import { formatDate } from "@/lib/format";
import type { BreakItLab } from "@/lib/api/academy";
export function LabCard({
  lab,
  href,
  onInspect,
}: {
  lab: Pick<BreakItLab, "id" | "title" | "phase" | "closesAt">;
  href?: string;
  onInspect?: () => void;
}) {
  const content = (
    <>
      <div className="flex items-center justify-between">
        <span
          className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[7px] font-bold uppercase tracking-[.1em] ${lab.phase === "closed" ? "bg-surface-sage text-text-sage" : "bg-surface-gold text-text-accent"}`}
        >
          <CircleCheck className="h-3 w-3" />
          {lab.phase}
        </span>
        <span className="font-mono text-[7px] text-text-muted">LAB</span>
      </div>
      <h3 className="font-display mt-4 text-[12px] font-bold leading-5">
        {lab.title}
      </h3>
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-border-default pt-3 text-[8px] text-text-muted">
        <span>
          {lab.phase === "closed" ? "Closed" : "Closes"}{" "}
          {formatDate(lab.closesAt)}
        </span>
        <span className="flex items-center gap-1.5 font-bold text-text-accent">
          {href ? "Inspect scenario" : "Inspect failure"}
          <ArrowUpRight className="h-3 w-3" />
        </span>
      </div>
    </>
  );
  const className =
    "academy-card group block w-full p-4 text-left transition hover:-translate-y-0.5 hover:border-action-primary";
  return href ? (
    <Link className={className} href={href}>
      {content}
    </Link>
  ) : (
    <button className={className} onClick={onInspect}>
      {content}
    </button>
  );
}
