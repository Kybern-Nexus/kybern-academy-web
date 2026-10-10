"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  Info,
  KeyRound,
  Lock,
  MailCheck,
  Presentation,
  ShieldCheck,
} from "lucide-react";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";

const steps = [
  [
    MailCheck,
    "Invitation from Academy",
    "A Kybern administrator initiates your invite.",
  ],
  [
    KeyRound,
    "Accept & create first password",
    "Use the private link within 7 days.",
  ],
  [
    ShieldCheck,
    "Set your permanent password",
    "A one-time security step at first sign-in.",
  ],
  [
    Presentation,
    "Open your teaching workspace",
    "See only the courses assigned to you.",
  ],
] as const;

export function InstructorAccessLayout({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="instructor-access min-h-screen lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(420px,.82fr)]">
      <section className="flex min-h-screen flex-col px-5 py-5 sm:px-9 lg:px-14 xl:px-20">
        <header className="flex h-11 items-center justify-between">
          <Link
            href="/"
            aria-label="Kybern Academy home"
            className="flex items-center gap-2.5 rounded-lg"
          >
            <span className="access-brand grid h-9 w-9 place-items-center rounded-[11px] text-sm font-extrabold">
              K
            </span>
            <span>
              <b className="font-display block text-[14px] font-extrabold tracking-[-.06em]">
                kybern
              </b>
              <small className="block text-[8px] font-semibold uppercase tracking-[.17em] text-text-muted">
                Academy
              </small>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="hidden rounded-full border border-border-default px-3 py-1.5 text-[10px] text-text-muted sm:inline-flex">
              Instructor access
            </span>
            <ThemeSwitcher size="sm" />
          </div>
        </header>
        <div className="mx-auto flex w-full max-w-[490px] flex-1 flex-col justify-center py-12">
          <div className="mb-7">
            <p className="font-mono text-[9px] font-medium uppercase tracking-[.13em] text-action-primary">
              Academy · Instructor access
            </p>
            <h1 className="font-display mt-2 text-[26px] font-bold tracking-[-.045em] sm:text-[30px]">
              {title}
            </h1>
          </div>
          <div className="access-card rounded-[18px] border border-border-default bg-surface-raised p-5 sm:p-7">
            {children}
          </div>
        </div>
        <footer className="mx-auto flex w-full max-w-[490px] items-center justify-between border-t border-border-default py-4 text-[9px] text-text-muted">
          <span>© {new Date().getFullYear()} Kybern Academy</span>
          <span className="flex items-center gap-1.5">
            <Lock className="h-3 w-3" />
            Secure instructor access
          </span>
        </footer>
      </section>
      <aside className="access-aside relative hidden overflow-hidden border-l border-border-default px-10 py-12 lg:flex lg:flex-col lg:justify-between xl:px-16">
        <div
          aria-hidden="true"
          className="absolute -right-32 -top-28 h-[440px] w-[440px] rounded-full border border-white/[.06]"
        />
        <div
          aria-hidden="true"
          className="absolute -right-14 -top-10 h-[300px] w-[300px] rounded-full border border-white/[.06]"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-40 -left-28 h-[430px] w-[430px] rounded-full border border-action-primary/15"
        />
        <div className="relative z-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[.04] px-3 py-1.5 text-[9px] font-semibold tracking-wide">
            <span className="h-1.5 w-1.5 rounded-full bg-action-primary" />
            Teach the work that moves us forward
          </span>
          <h2 className="font-display mt-8 max-w-[470px] text-[38px] font-bold leading-[1.12] tracking-[-.05em] xl:text-[46px]">
            Build the next generation of{" "}
            <span className="access-highlight">cloud talent.</span>
          </h2>
          <p className="access-aside-copy mt-4 max-w-[420px] text-[12px] leading-6">
            Your instructor workspace brings your courses, live sessions,
            learner submissions, and cohort conversations together.
          </p>
        </div>
        <div className="relative z-10 my-10 rounded-2xl border border-white/10 bg-white/[.045] p-5 backdrop-blur-sm">
          <div className="mb-5 flex items-center justify-between">
            <p className="access-aside-muted text-[9px] font-semibold uppercase tracking-[.13em]">
              Your access, at a glance
            </p>
            <span className="rounded-full border border-white/20 px-2 py-1 text-[8px] font-semibold">
              Instructor
            </span>
          </div>
          <div className="space-y-4">
            {steps.map(([Icon, heading, description], index) => (
              <div className="relative flex gap-3.5" key={heading}>
                <span className="relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[.04]">
                  <Icon className="h-3.5 w-3.5" />
                  {index < steps.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute left-[15px] top-[34px] h-8 w-px bg-white/10"
                    />
                  )}
                </span>
                <div className="pb-1">
                  <p className="text-[10px] font-semibold">{heading}</p>
                  <p className="access-aside-muted mt-1 text-[9px] leading-4">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 flex items-start gap-2.5 border-t border-white/10 pt-4">
            <Info className="access-highlight mt-0.5 h-3.5 w-3.5 shrink-0" />
            <p className="access-aside-muted text-[9px] leading-4">
              Course assignments and teaching permissions are managed centrally.
              This page activates your instructor identity; it does not assign
              courses.
            </p>
          </div>
        </div>
        <div className="access-aside-muted relative z-10 flex items-center justify-between text-[9px]">
          <span>Thoughtful learning. Practical skills.</span>
          <a
            className="rounded px-2 py-1 hover:text-white"
            href="mailto:academy@kybernnexus.com"
          >
            Need help?
          </a>
        </div>
      </aside>
    </div>
  );
}
