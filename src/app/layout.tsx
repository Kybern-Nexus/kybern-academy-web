import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { ThemeProvider, ThemeScript } from "@/providers/theme-provider";
import { QueryProvider } from "@/providers/query-provider";
import { AuthProvider } from "@/providers/auth-provider";
import { HeaderAuth } from "@/components/layout/header-auth";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";
import { Button } from "@/components/ui/button";
import { GraduationCap, ArrowUpRight } from "lucide-react";
import "@/styles/globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    template: "%s | Kybern Academy",
    default: "Kybern Academy | Engineering Excellence & Applied Computing",
  },
  description:
    "Intensive, production-grade software engineering curriculum, distributed systems, and real-world applied cloud architecture.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#0f172a" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable}`}>
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-screen bg-surface-canvas text-text-primary antialiased flex flex-col selection:bg-action-primary selection:text-action-primary-foreground">
        {/* Accessible keyboard skip link */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-action-primary focus:px-4 focus:py-2 focus:font-semibold focus:text-action-primary-foreground focus:shadow-lg focus:outline-none"
        >
          Skip to main content
        </a>

        <ThemeProvider>
          <QueryProvider>
            <AuthProvider>
              {/* Global Academy Header */}
            <header className="sticky top-0 z-40 w-full border-b border-border-default bg-surface-canvas/90 backdrop-blur-md">
              <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                <div className="flex items-center gap-8">
                  <Link
                    href="/"
                    className="flex items-center gap-2.5 font-bold tracking-tight text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring rounded-control py-1 px-1.5 -ml-1.5"
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-control bg-action-primary text-action-primary-foreground">
                      <GraduationCap className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="text-lg">
                      Kybern <span className="text-action-primary">Academy</span>
                    </span>
                  </Link>

                  <nav aria-label="Main Navigation" className="hidden md:flex items-center gap-6">
                    <Link
                      href="/academy"
                      className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring rounded-control px-2 py-1"
                    >
                      Catalogue
                    </Link>
                    <Link
                      href="/curriculum"
                      className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring rounded-control px-2 py-1"
                    >
                      Curriculum
                    </Link>
                    <Link
                      href="/about"
                      className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring rounded-control px-2 py-1"
                    >
                      About
                    </Link>
                  </nav>
                </div>

                <div className="flex items-center gap-3">
                  <ThemeSwitcher />
                  <div className="h-4 w-px bg-border-default hidden sm:block" aria-hidden="true" />
                  <HeaderAuth />
                  <Link href="/apply">
                    <Button variant="primary" size="sm">
                      <span>Apply</span>
                      <ArrowUpRight className="h-3.5 w-3.5 ml-0.5" aria-hidden="true" />
                    </Button>
                  </Link>
                </div>
              </div>
            </header>

            {/* Main Page Slot */}
            <main id="main-content" className="flex-1">
              {children}
            </main>

            {/* Global Footer */}
            <footer className="border-t border-border-default bg-surface-subtle py-12">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-status-success" aria-hidden="true" />
                      <span className="text-xs font-medium text-text-secondary">
                        Kybern Platform V2 Online
                      </span>
                    </div>
                    <p className="text-xs text-text-muted">
                      Calm, evidence-led engineering education & cloud workforce training.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-6 text-xs text-text-secondary">
                    <Link href="/privacy" className="hover:text-text-primary transition-colors">
                      Privacy Policy
                    </Link>
                    <Link href="/terms" className="hover:text-text-primary transition-colors">
                      Terms of Service
                    </Link>
                    <Link href="/status" className="hover:text-text-primary transition-colors">
                      System Status
                    </Link>
                    <span className="text-text-muted">
                      &copy; {new Date().getFullYear()} Kybern. All rights reserved.
                    </span>
                  </div>
                </div>
              </div>
            </footer>
              </AuthProvider>
            </QueryProvider>
          </ThemeProvider>
      </body>
    </html>
  );
}
