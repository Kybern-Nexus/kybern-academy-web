import {
  ArrowDown,
  FolderKanban,
  GraduationCap,
  LockOpen,
  ShieldCheck,
  TerminalSquare,
} from "lucide-react";
import type { components } from "@/lib/api/schema";
export function ApprovedLabsHero({ total }: { total?: number }) {
  return (
    <section className="relative isolate overflow-hidden rounded-[22px] bg-surface-inverse px-6 py-8 text-white shadow-[0_24px_60px_-40px_rgba(32,35,31,.7)] sm:px-9 sm:py-10 lg:px-12">
      <div className="absolute -right-20 -top-40 -z-10 h-[430px] w-[430px] rounded-full border border-white/[.07]"></div>
      <div className="absolute -right-1 -top-24 -z-10 h-[320px] w-[320px] rounded-full border border-white/[.07]"></div>
      <div className="absolute -bottom-28 right-24 -z-10 h-[260px] w-[260px] rounded-full bg-action-primary/15 blur-3xl"></div>
      <div className="grid gap-8 lg:grid-cols-[1.15fr_.85fr] lg:items-center">
        <div>
          <span className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/[.06] px-2.5 py-1.5 font-mono text-[8px] font-medium uppercase tracking-[.16em] text-illustration-e2c877">
            <TerminalSquare className="h-3.5 w-3.5" aria-hidden="true" />
            Communal debugging &amp; infrastructure audits
          </span>
          <h1 className="font-display mt-5 max-w-3xl text-[29px] font-bold leading-[1.08] tracking-[-.05em] sm:text-[39px] lg:text-[46px]">
            Production systems fail.
            <br />
            <span className="text-illustration-e3c875">
              Learn to find out why.
            </span>
          </h1>
          <p className="mt-4 max-w-2xl text-[11px] leading-5 text-white/65 sm:text-[12px] sm:leading-6">
            Break-It Labs are real-world troubleshooting scenarios. Inspect a
            broken production setup, trace the failure across its layers, and
            learn from the fixes the community submits.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="#scenarios"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-action-primary px-4 text-[10px] font-bold text-text-primary hover:bg-illustration-d0a94e"
            >
              Explore scenarios{" "}
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <span className="inline-flex items-center gap-1.5 text-[8px] text-white/55">
              <LockOpen
                className="h-3.5 w-3.5 text-illustration-d3b661"
                aria-hidden="true"
              />
              Read scenarios and fix history for free
            </span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
          <article className="rounded-xl border border-white/10 bg-white/[.045] p-4 sm:p-5">
            <span className="text-[8px] font-bold uppercase tracking-[.14em] text-white/45">
              Scenarios
            </span>
            <div className="font-display mt-3 text-[26px] font-bold tracking-[-.04em] sm:text-[34px]">
              {total ?? "—"}
            </div>
            <p className="mt-1 text-[8px] text-white/50">
              Production failures to investigate
            </p>
          </article>
          <article className="rounded-xl border border-white/10 bg-white/[.045] p-4 sm:p-5">
            <span className="text-[8px] font-bold uppercase tracking-[.14em] text-white/45">
              Published solutions
            </span>
            <div className="font-display mt-3 text-[26px] font-bold tracking-[-.04em] sm:text-[34px]">
              Read fixes
            </div>
            <p className="mt-1 text-[8px] text-white/50">
              Ideas, patches, and verified repairs
            </p>
          </article>
          <div className="col-span-2 flex items-center gap-3 rounded-xl border border-white/10 bg-black/10 p-3.5">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-action-primary/15 text-illustration-e3c875">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <b className="block text-[9px]">Public by design</b>
              <p className="mt-0.5 text-[8px] leading-4 text-white/55">
                Study published scenarios and selected fixes. Enrolled learners
                can submit patches for instructor review.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
export function ApprovedAlumniHero({
  people,
}: {
  people: components["schemas"]["AlumniListSuccess"]["data"];
}) {
  return (
    <section className="relative overflow-hidden border-b border-border-default dark:border-illustration-34362f">
      <div className="pointer-events-none absolute inset-0 opacity-70">
        <div className="absolute -right-24 -top-48 h-[560px] w-[560px] rounded-full border border-illustration-ded9ca"></div>
        <div className="absolute -right-5 -top-28 h-[410px] w-[410px] rounded-full border border-illustration-ded9ca"></div>
        <div className="absolute right-24 top-10 h-[210px] w-[210px] rounded-full border border-illustration-ded9ca"></div>
      </div>
      <div className="relative mx-auto grid max-w-[1320px] items-center gap-8 px-4 py-12 sm:px-7 sm:py-16 lg:grid-cols-[1.1fr_.9fr] lg:py-[76px]">
        <div>
          <div className="mb-4 flex items-center gap-2 text-[8px] font-bold uppercase tracking-[.16em] text-illustration-91732c">
            <span className="h-1.5 w-1.5 rounded-full bg-action-primary"></span>
            Kybern Academy · Alumni community
          </div>
          <h1 className="font-display max-w-[720px] text-[34px] font-extrabold leading-[1.08] tracking-[-.055em] sm:text-[47px] lg:text-[55px]">
            Meet the people
            <br className="hidden sm:block" /> who learned here.
          </h1>
          <p className="muted mt-4 max-w-[560px] text-[12px] leading-[1.9] text-text-secondary sm:text-[13px]">
            A community of people putting their skills to work across the
            region. Explore the paths they’re building, the programmes that
            shaped them, and the work they’re proud to share.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[9px] text-text-secondary dark:text-illustration-aaa99f">
            <span className="flex items-center gap-1.5">
              <GraduationCap
                className="h-3.5 w-3.5 text-illustration-98782e"
                aria-hidden="true"
              />
              Graduates across our programmes
            </span>
            <span className="flex items-center gap-1.5">
              <FolderKanban
                className="h-3.5 w-3.5 text-illustration-98782e"
                aria-hidden="true"
              />
              Work shaped by real practice
            </span>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-[480px]">
          <div className="grid-pattern relative h-[220px] overflow-hidden rounded-2xl border border-illustration-ddd9ce bg-illustration-efede6 sm:h-[270px]">
            <div className="absolute left-[10%] top-[17%] h-[66%] w-[34%] rotate-[-7deg] rounded-[18px] border border-white bg-surface-card p-3 shadow-[0_20px_45px_-24px_rgba(36,39,32,.4)]">
              <div className="flex h-full flex-col justify-between rounded-[12px] bg-illustration-e7e3d7 p-3">
                <span className="text-[7px] font-bold uppercase tracking-[.13em] text-illustration-8c7845">
                  The beginning
                </span>
                <div>
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-illustration-c4b58e text-[10px] font-bold text-illustration-49412c">
                    {people[0]?.displayName.slice(0, 2).toUpperCase() ?? "01"}
                  </span>
                  <p className="mt-2 text-[9px] font-bold">
                    {people[0]?.displayName ?? "Discover"}
                  </p>
                  <p className="mt-1 text-[7px] text-illustration-6f6c62">
                    {people[0]?.courseName ?? "Find your direction"}
                  </p>
                </div>
                <span className="text-[7px] text-illustration-71694e">
                  A new point of view.
                </span>
              </div>
            </div>
            <div className="absolute left-[36%] top-[24%] z-10 h-[65%] w-[37%] rotate-[3deg] rounded-[18px] border border-white bg-surface-card p-3 shadow-[0_20px_45px_-24px_rgba(36,39,32,.4)]">
              <div className="flex h-full flex-col justify-between rounded-[12px] bg-illustration-e4e9e3 p-3">
                <span className="text-[7px] font-bold uppercase tracking-[.13em] text-illustration-647764">
                  The practice
                </span>
                <div>
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-illustration-bac9bb text-[10px] font-bold text-illustration-405a44">
                    {people[1]?.displayName.slice(0, 2).toUpperCase() ?? "02"}
                  </span>
                  <p className="mt-2 text-[9px] font-bold">
                    {people[1]?.displayName ?? "Practise"}
                  </p>
                  <p className="mt-1 text-[7px] text-illustration-626f63">
                    {people[1]?.courseName ?? "Learn through real work"}
                  </p>
                </div>
                <span className="text-[7px] text-illustration-526453">
                  Finding the signal.
                </span>
              </div>
            </div>
            <div className="absolute right-[8%] top-[14%] h-[70%] w-[34%] rotate-[8deg] rounded-[18px] border border-white bg-surface-card p-3 shadow-[0_20px_45px_-24px_rgba(36,39,32,.4)]">
              <div className="flex h-full flex-col justify-between rounded-[12px] bg-illustration-e9e2dc p-3">
                <span className="text-[7px] font-bold uppercase tracking-[.13em] text-illustration-916f60">
                  The next chapter
                </span>
                <div>
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-illustration-cbb7aa text-[10px] font-bold text-illustration-62493e">
                    {people[2]?.displayName.slice(0, 2).toUpperCase() ?? "03"}
                  </span>
                  <p className="mt-2 text-[9px] font-bold">
                    {people[2]?.displayName ?? "Build"}
                  </p>
                  <p className="mt-1 text-[7px] text-illustration-76665e">
                    {people[2]?.courseName ?? "Share what you can do"}
                  </p>
                </div>
                <span className="text-[7px] text-illustration-755b4f">
                  Making it work.
                </span>
              </div>
            </div>
            <span className="absolute bottom-3 right-3 rounded-full border border-illustration-d4d0c5 bg-surface-canvas/90 px-2.5 py-1.5 text-[7px] font-semibold text-illustration-6d6d64">
              Learning that leads somewhere
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
