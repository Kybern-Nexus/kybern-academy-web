"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { usePathname } from "next/navigation";

export function MainFooter() {
  const pathname = usePathname();

  if (
    pathname?.startsWith("/learn") ||
    pathname?.startsWith("/instructor") ||
    pathname?.startsWith("/apply")
  ) {
    return null;
  }
  return (
    <footer data-marketing-footer className="bg-[#20231f] text-white">
      <div className="mx-auto max-w-[1280px] px-5 py-11 sm:px-8">
        <div className="grid gap-9 sm:grid-cols-2 lg:grid-cols-[1.3fr_.7fr_.7fr_1fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-[11px] bg-white text-[#20231f]">
                <span className="font-display text-sm font-extrabold">K</span>
              </span>
              <span>
                <span className="font-display block text-[15px] font-extrabold tracking-[-0.06em]">
                  kybern
                </span>
                <span className="mt-0.5 block text-[9px] uppercase tracking-[0.17em] text-white/40">
                  Academy
                </span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-[10px] leading-5 text-white/50">
              Practical learning for people ready to make a meaningful next
              move.
            </p>
          </div>

          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-white/40">
              Explore
            </p>
            <div className="mt-4 space-y-3">
              <Link
                className="block text-[10px] text-white/70 hover:text-[#e3c875] transition-colors"
                href="/#programmes"
              >
                Programmes
              </Link>
              <Link
                className="block text-[10px] text-white/70 hover:text-[#e3c875] transition-colors"
                href="/#labs"
              >
                Labs
              </Link>
              <Link
                className="block text-[10px] text-white/70 hover:text-[#e3c875] transition-colors"
                href="/#approach"
              >
                Our approach
              </Link>
              <Link
                className="block text-[10px] text-white/70 hover:text-[#e3c875] transition-colors"
                href="/#alumni"
              >
                Alumni
              </Link>
            </div>
          </div>

          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-white/40">
              Your account
            </p>
            <div className="mt-4 space-y-3">
              <Link
                className="block text-[10px] text-white/70 hover:text-[#e3c875] transition-colors"
                href="/login"
              >
                Student sign in
              </Link>
              <Link
                className="block text-[10px] text-white/70 hover:text-[#e3c875] transition-colors"
                href="/apply"
              >
                Apply to Kybern
              </Link>
            </div>
          </div>

          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-white/40">
              Stay in touch
            </p>
            <p className="mt-4 text-[10px] text-white/60">
              Questions about a programme?
            </p>
            <a
              href="mailto:academy@kybern.io"
              className="mt-2 inline-flex items-center gap-2 text-[11px] font-semibold text-[#e3c875] hover:text-white transition-colors"
            >
              academy@kybern.io{" "}
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-white/10 pt-5 text-[9px] text-white/40 sm:flex-row">
          <span>
            &copy; {new Date().getFullYear()} Kybern Academy. Learn with
            purpose.
          </span>
          <div className="flex gap-5">
            <Link
              className="hover:text-white transition-colors"
              href="/privacy"
            >
              Privacy
            </Link>
            <Link className="hover:text-white transition-colors" href="/terms">
              Terms
            </Link>
            <span>Made for the next version of you.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
