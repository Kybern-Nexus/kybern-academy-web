"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";
import { HeaderAuth } from "@/components/layout/header-auth";
import { useAuth } from "@/hooks/use-auth";

interface MainHeaderProps {
  bannerText?: string;
  bannerCtaText?: string;
  bannerCtaHref?: string;
}

export function MainHeader({
  bannerText = "Applications for the November 2026 cohort are open",
  bannerCtaText = "Explore programmes",
  bannerCtaHref = "/#programmes",
}: MainHeaderProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const { isAuthenticated } = useAuth();

  if (pathname?.startsWith("/learn")) {
    return null;
  }

  return (
    <>
      {/* Top Banner Announcement */}
      <div className="bg-[#20231f] px-4 py-2 text-center text-[11px] font-medium tracking-wide text-white sm:text-xs">
        <span>{bannerText}</span>{" "}
        <span className="mx-1 text-[#e4c676]">·</span>
        <a
          href={bannerCtaHref}
          className="underline decoration-white/40 underline-offset-4 hover:text-[#e4c676] transition-colors"
        >
          {bannerCtaText} <span aria-hidden="true">↗</span>
        </a>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-[#e9e6df] bg-[#f8f7f4]/95 backdrop-blur-xl dark:border-[#34362f] dark:bg-[#141612]/95 transition-colors">
        <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between px-5 sm:px-8">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b48b32] rounded-lg p-1 -ml-1"
            aria-label="Kybern Academy homepage"
          >
            <span className="brand-k grid h-9 w-9 place-items-center rounded-[11px] bg-[#20231f] text-white dark:bg-white dark:text-[#20231f] transition-colors">
              <span className="font-display text-sm font-extrabold">K</span>
            </span>
            <span className="leading-tight">
              <span className="font-display block text-[15px] font-extrabold tracking-[-0.06em] text-[#20231f] dark:text-[#f1efe8]">
                kybern
              </span>
              <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.17em] text-[#8b887f] dark:text-[#aaa99f]">
                Academy
              </span>
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
            <Link
              className="text-xs font-medium text-[#696a62] transition hover:text-[#20231f] dark:text-[#b5b4aa] dark:hover:text-white"
              href="/#programmes"
            >
              Programmes
            </Link>
            <Link
              className="text-xs font-medium text-[#696a62] transition hover:text-[#20231f] dark:text-[#b5b4aa] dark:hover:text-white"
              href="/#labs"
            >
              Labs
            </Link>
            <Link
              className="text-xs font-medium text-[#696a62] transition hover:text-[#20231f] dark:text-[#b5b4aa] dark:hover:text-white"
              href="/#approach"
            >
              Our approach
            </Link>
            <Link
              className="text-xs font-medium text-[#696a62] transition hover:text-[#20231f] dark:text-[#b5b4aa] dark:hover:text-white"
              href="/#alumni"
            >
              Alumni
            </Link>
            <Link
              className="text-xs font-medium text-[#696a62] transition hover:text-[#20231f] dark:text-[#b5b4aa] dark:hover:text-white"
              href="/#faq"
            >
              FAQs
            </Link>
          </nav>

          {/* Desktop Actions */}
          <div className="hidden items-center gap-4 lg:flex">
            <ThemeSwitcher />
            
            {isAuthenticated ? (
              <HeaderAuth />
            ) : (
              <Link
                href="/login"
                className="text-xs font-semibold text-[#44463f] transition hover:text-[#9a741d] dark:text-[#d8d7ce] dark:hover:text-white"
              >
                Sign in
              </Link>
            )}

            <Link
              href="/apply"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#c39a3b] px-4 text-xs font-bold text-[#20231f] shadow-sm transition duration-150 hover:bg-[#d0a94e] active:scale-[0.98]"
            >
              <span>Apply now</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {/* Mobile Actions */}
          <div className="flex items-center gap-2 lg:hidden">
            <ThemeSwitcher size="sm" />
            <button
              type="button"
              id="mobileOpen"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="grid h-9 w-9 place-items-center rounded-lg border border-[#e5e2db] text-[#30322c] hover:bg-white dark:border-[#383a32] dark:text-[#d8d7ce] dark:hover:bg-[#1d201b]"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <nav
            id="mobileMenu"
            className="flex flex-col gap-1 border-t border-[#e9e6df] bg-[#f8f7f4] px-5 py-3 lg:hidden dark:border-[#34362f] dark:bg-[#141612]"
            aria-label="Mobile navigation"
          >
            <Link
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm hover:bg-white dark:hover:bg-[#1d201b] transition-colors"
              href="/#programmes"
            >
              Programmes
            </Link>
            <Link
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm hover:bg-white dark:hover:bg-[#1d201b] transition-colors"
              href="/#labs"
            >
              Labs
            </Link>
            <Link
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm hover:bg-white dark:hover:bg-[#1d201b] transition-colors"
              href="/#approach"
            >
              Our approach
            </Link>
            <Link
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm hover:bg-white dark:hover:bg-[#1d201b] transition-colors"
              href="/#alumni"
            >
              Alumni
            </Link>
            <Link
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm hover:bg-white dark:hover:bg-[#1d201b] transition-colors"
              href="/#faq"
            >
              FAQs
            </Link>
            <div className="pt-2 border-t border-[#e9e6df] dark:border-[#34362f] flex flex-col gap-2">
              {isAuthenticated ? (
                <div className="px-3 py-1.5">
                  <HeaderAuth />
                </div>
              ) : (
                <Link
                  onClick={() => setMobileMenuOpen(false)}
                  href="/login"
                  className="rounded-lg px-3 py-2.5 text-sm font-semibold hover:bg-white dark:hover:bg-[#1d201b] transition-colors"
                >
                  Sign in
                </Link>
              )}
              <Link
                onClick={() => setMobileMenuOpen(false)}
                href="/apply"
                className="rounded-lg bg-[#c39a3b] px-3 py-3 text-center text-sm font-bold text-[#20231f] hover:bg-[#d0a94e]"
              >
                Apply now ↗
              </Link>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
