import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider, ThemeScript } from "@/providers/theme-provider";
import { QueryProvider } from "@/providers/query-provider";
import { AuthProvider } from "@/providers/auth-provider";
import { MainHeader } from "@/components/layout/main-header";
import { MainFooter } from "@/components/layout/main-footer";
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
  applicationName: "Kybern Academy",
  title: {
    template: "%s | Kybern Academy",
    default: "Kybern Academy — Build what comes next",
  },
  description:
    "Intensive, production-grade software engineering curriculum, distributed systems, and real-world applied cloud architecture.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f7f4" },
    { media: "(prefers-color-scheme: dark)", color: "#141612" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-screen bg-[#f8f7f4] text-[#1e211e] dark:bg-[#141612] dark:text-[#eeeDE7] antialiased flex flex-col selection:bg-[#c39a3b]/30">
        {/* Accessible keyboard skip link */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#c39a3b] focus:px-4 focus:py-2 focus:font-semibold focus:text-[#20231f] focus:shadow-lg focus:outline-none"
        >
          Skip to main content
        </a>

        <ThemeProvider>
          <QueryProvider>
            <AuthProvider>
              {/* Authentic Design Navigation Header */}
              <MainHeader />

              {/* Main Page Slot */}
              <main id="main-content" className="flex-1">
                {children}
              </main>

              {/* Authentic Design Footer */}
              <MainFooter />
            </AuthProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
