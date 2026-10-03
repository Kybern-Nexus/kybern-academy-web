"use client";

import * as React from "react";
import Link from "next/link";
import {
  Mail,
  MailCheck,
  ShieldCheck,
  TriangleAlert,
  UserRound,
  BriefcaseBusiness,
  Target,
  ClipboardCheck,
  Timer,
  CreditCard,
  CircleCheck,
  PartyPopper,
  KeyRound,
  RotateCcw,
  Copy,
  Info,
  CircleAlert,
  TimerOff,
  Loader2,
  ArrowRight,
  ArrowUpRight,
  Send,
  Link2Off,
  Cloud,
  BadgeCheck,
  Circle,
  SunMoon,
  ExternalLink,
} from "lucide-react";

type ScreenId =
  | "access"
  | "inbox"
  | "confirming"
  | "expired-link"
  | "form-1"
  | "form-2"
  | "form-3"
  | "review"
  | "reserved"
  | "checkout"
  | "payment-states"
  | "activated";

type EmailId =
  | "email-access"
  | "email-enrolled-new"
  | "email-enrolled-existing"
  | "email-reset";

type ViewId = ScreenId | EmailId;

const screens = [
  { id: "access", step: "01", name: "Request access", category: "Secure access", icon: Mail },
  { id: "inbox", step: "02", name: "Check your inbox", category: "Secure access", icon: MailCheck },
  { id: "confirming", step: "03", name: "Verify email link", category: "Secure access", icon: ShieldCheck },
  { id: "expired-link", step: "04", name: "Expired link", category: "Recovery state", icon: TriangleAlert },
  { id: "form-1", step: "05", name: "Profile", category: "Application", icon: UserRound },
  { id: "form-2", step: "06", name: "Experience", category: "Application", icon: BriefcaseBusiness },
  { id: "form-3", step: "07", name: "Goals & tuition", category: "Application", icon: Target },
  { id: "review", step: "08", name: "Review & submit", category: "Application", icon: ClipboardCheck },
  { id: "reserved", step: "09", name: "Seat held", category: "Payment", icon: Timer },
  { id: "checkout", step: "10", name: "Secure checkout", category: "Payment", icon: CreditCard },
  { id: "payment-states", step: "11", name: "Payment outcomes", category: "Payment", icon: CircleCheck },
  { id: "activated", step: "12", name: "Enrollment complete", category: "Confirmation", icon: PartyPopper },
] as const;

const emails = [
  { id: "email-access", name: "Applicant access link", schema: "academy.applicant_access.v1", icon: Mail },
  { id: "email-enrolled-new", name: "Enrollment + password setup", schema: "academy.enrollment.confirmed.v1", icon: KeyRound },
  { id: "email-enrolled-existing", name: "Enrollment · existing account", schema: "academy.enrollment.confirmed.v1", icon: CircleCheck },
  { id: "email-reset", name: "Password reset", schema: "identity.password_reset.v1", icon: RotateCcw },
] as const;

export default function ApplicationFlowPreviewPage() {
  const [current, setCurrent] = React.useState<ViewId>("access");
  const [selectedPlan, setSelectedPlan] = React.useState<"full" | "installments">("installments");
  const [outcomeState, setOutcomeState] = React.useState<"processing" | "success" | "failed" | "expired">("processing");
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);
  const [countdown, setCountdown] = React.useState(1799);

  React.useEffect(() => {
    if (current === "reserved" || current === "checkout") {
      const interval = setInterval(() => {
        setCountdown((prev) => Math.max(0, prev - 1));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [current]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  };

  const copyToClipboard = (text: string) => {
    void navigator.clipboard.writeText(text);
    showToast("Email text copied to clipboard");
  };

  const formattedCountdown = `${String(Math.floor(countdown / 60)).padStart(2, "0")}:${String(
    countdown % 60
  ).padStart(2, "0")}`;

  const currentScreenMeta = screens.find((s) => s.id === current);
  const currentEmailMeta = emails.find((e) => e.id === current);

  return (
    <div className="min-h-screen bg-[#f8f7f4] text-[#20231f] transition-colors dark:bg-[#141612] dark:text-[#eeeDE7]">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-zinc-950 px-5 py-3 text-xs font-semibold text-white shadow-2xl transition-all"
        >
          {toastMessage}
        </div>
      )}

      {/* Main Top Header */}
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-[#151713]/90">
        <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between px-4 sm:px-7">
          <Link href="/" className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#20231f] font-extrabold text-white">
              K
            </span>
            <span>
              <b className="brand block text-sm font-extrabold tracking-tight">kybern</b>
              <small className="text-[9px] font-semibold uppercase tracking-[.16em] text-zinc-400">
                Academy · Admissions Rebuild
              </small>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <span className="hidden text-[11px] text-zinc-400 sm:block">
              12 Journey Screens · 4 Responsive Email Templates
            </span>
            <button
              onClick={() => document.documentElement.classList.toggle("dark")}
              className="grid h-9 w-9 place-items-center rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              aria-label="Toggle dark mode"
            >
              <SunMoon className="h-4 w-4" />
            </button>
            <Link
              href="/apply"
              className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            >
              <span>Live /apply</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main 2-Column Layout */}
      <div className="mx-auto grid max-w-[1440px] gap-7 px-4 py-6 sm:px-7 lg:grid-cols-[260px_minmax(0,1fr)] lg:py-8">
        {/* Left Navigation Sidebar */}
        <aside className="h-fit rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#1a1d18]">
          <p className="px-2 pb-3 text-[9px] font-bold uppercase tracking-[.15em] text-zinc-400">
            Application journey
          </p>
          <nav className="space-y-1">
            {screens.map((s) => {
              const Icon = s.icon;
              const isActive = current === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => setCurrent(s.id as ViewId)}
                  className={`flex w-full items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition-all ${
                    isActive
                      ? "border-[#c39a3b] bg-[#f1ead7] text-zinc-950 dark:border-[#ab8a3e] dark:bg-[#302b1d] dark:text-white"
                      : "border-transparent text-zinc-600 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:bg-zinc-800"
                  }`}
                >
                  <span
                    className={`grid h-5 w-5 shrink-0 place-items-center rounded-md text-[9px] font-bold ${
                      isActive
                        ? "bg-[#c39a3b] text-[#20231f]"
                        : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800"
                    }`}
                  >
                    {s.step}
                  </span>
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{s.name}</span>
                </button>
              );
            })}
          </nav>

          <div className="my-4 border-t border-zinc-100 dark:border-zinc-800" />

          <p className="px-2 pb-2 text-[9px] font-bold uppercase tracking-[.15em] text-zinc-400">
            Email previews
          </p>
          <nav className="space-y-1">
            {emails.map((e) => {
              const Icon = e.icon;
              const isActive = current === e.id;
              return (
                <button
                  key={e.id}
                  onClick={() => setCurrent(e.id as ViewId)}
                  className={`flex w-full items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left text-xs transition-all ${
                    isActive
                      ? "border-[#c39a3b] bg-[#f1ead7] text-zinc-950 font-semibold dark:border-[#ab8a3e] dark:bg-[#302b1d] dark:text-white"
                      : "border-transparent text-zinc-600 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:bg-zinc-800"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{e.name}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-5 rounded-xl bg-zinc-50 p-3.5 dark:bg-zinc-800/60">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 dark:text-emerald-400">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>Private by design</span>
            </div>
            <p className="mt-1.5 text-[11px] leading-4 text-zinc-500 dark:text-zinc-400">
              Your draft saves as you go. Your email is never used to reveal whether an account exists.
            </p>
          </div>
        </aside>

        {/* Right Main Stage */}
        <main className="min-w-0">
          {/* Header Row */}
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#9a792d]">
                {currentScreenMeta
                  ? currentScreenMeta.category
                  : "Rendered Email Template Preview"}
              </p>
              <h1 className="brand mt-1 text-[24px] font-bold tracking-tight text-[#20231f] dark:text-[#f1efe8] sm:text-[29px]">
                {currentScreenMeta ? currentScreenMeta.name : currentEmailMeta?.name}
              </h1>
            </div>

            <span className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-[10px] font-semibold text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
              {currentScreenMeta
                ? `Step ${currentScreenMeta.step} · ${currentScreenMeta.category}`
                : currentEmailMeta?.schema}
            </span>
          </div>

          {/* VIEW: Screen 01 Request Access */}
          {current === "access" && (
            <section className="panel rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-9 dark:border-zinc-800 dark:bg-[#1a1d18]">
              <div className="mx-auto max-w-[560px]">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f2eee2] text-[#92752f] dark:bg-[#302b1d] dark:text-[#c39a3b]">
                  <MailCheck className="h-5 w-5" />
                </div>
                <h2 className="brand mt-5 text-xl font-bold tracking-tight text-zinc-950 dark:text-white">
                  Let’s get you started.
                </h2>
                <p className="muted mt-2 max-w-md text-xs leading-5 text-zinc-500 dark:text-zinc-400">
                  Enter your email and we’ll send a private link to start a new application or return to a saved one. No password needed yet.
                </p>

                <form
                  className="mt-6"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setCurrent("inbox");
                  }}
                >
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Email address
                    <input
                      type="email"
                      defaultValue="adaeze@example.com"
                      className="mt-2 h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-xs outline-none focus:border-[#c39a3b] focus:ring-2 focus:ring-[#c39a3b]/20 dark:border-zinc-700 dark:bg-zinc-900"
                    />
                  </label>
                  <p className="mt-2 text-[11px] text-zinc-400">
                    We use this address to save your application and contact you about your admission.
                  </p>

                  <button
                    type="submit"
                    className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#c39a3b] px-4 text-xs font-bold text-[#20231f] shadow-xs transition-all hover:bg-[#d0a94e] active:scale-[.98]"
                  >
                    <span>Email me a secure link</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </form>

                <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-zinc-50 p-3.5 dark:bg-zinc-800/60">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <p className="text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                    For your privacy, we’ll show the same confirmation whether or not an account is already linked to this address.
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* VIEW: Screen 02 Check your inbox */}
          {current === "inbox" && (
            <section className="panel rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-9 dark:border-zinc-800 dark:bg-[#1a1d18]">
              <div className="mx-auto max-w-[520px] py-4 text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#f2eee2] text-[#92752f] dark:bg-[#302b1d] dark:text-[#c39a3b]">
                  <Send className="h-6 w-6" />
                </div>
                <p className="mt-5 text-[10px] font-bold uppercase tracking-[.14em] text-[#9a792d]">
                  One small step
                </p>
                <h2 className="brand mt-2 text-2xl font-bold text-zinc-950 dark:text-white">
                  Your link is on its way.
                </h2>
                <p className="muted mx-auto mt-3 max-w-sm text-xs leading-5 text-zinc-500 dark:text-zinc-400">
                  If <strong className="font-semibold text-zinc-800 dark:text-white">adaeze@example.com</strong> can be used for Academy access, a secure link will arrive shortly. It’s valid for 24 hours.
                </p>

                <div className="mx-auto mt-6 max-w-sm rounded-xl border border-zinc-200 bg-zinc-50/50 p-4 text-left dark:border-zinc-700 dark:bg-zinc-900/50">
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 text-zinc-400" />
                    <div>
                      <p className="text-xs font-semibold">
                        Look for “Continue your Kybern Academy application”
                      </p>
                      <p className="mt-1 text-[11px] text-zinc-400">
                        Check spam or promotions if it’s not in your inbox.
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => showToast("A fresh secure link has been requested")}
                  className="mt-5 text-xs font-semibold text-[#8e712d] underline underline-offset-2 hover:text-[#b48b32]"
                >
                  Resend link
                </button>
                <p className="mt-4 text-xs text-zinc-400">
                  Wrong address?{" "}
                  <button
                    onClick={() => setCurrent("access")}
                    className="font-semibold text-zinc-600 underline dark:text-zinc-300"
                  >
                    Go back and edit it
                  </button>
                </p>
              </div>
            </section>
          )}

          {/* VIEW: Screen 03 Verify Email Link */}
          {current === "confirming" && (
            <section className="panel rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-9 dark:border-zinc-800 dark:bg-[#1a1d18]">
              <div className="mx-auto max-w-[500px] py-5 text-center">
                <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30">
                  <Loader2 className="h-5 w-5 animate-spin" />
                </div>
                <h2 className="brand mt-4 text-lg font-bold text-zinc-950 dark:text-white">
                  Verifying your email and opening your application…
                </h2>
                <p className="muted mx-auto mt-2 max-w-sm text-xs leading-5 text-zinc-500">
                  This usually takes only a moment. Keep this tab open while we create your private application session.
                </p>
                <div className="mx-auto mt-6 max-w-sm space-y-2 rounded-xl border border-zinc-100 bg-zinc-50/60 p-4 text-left text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/40">
                  <div className="flex items-center gap-2">
                    <CircleCheck className="h-4 w-4 text-emerald-600" />
                    <span>Confirming link</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin text-[#c39a3b]" />
                    <span>Starting secure session</span>
                  </div>
                </div>

                <div className="mt-6">
                  <button
                    onClick={() => setCurrent("form-1")}
                    className="rounded-lg bg-[#c39a3b] px-4 py-2 text-xs font-bold text-[#20231f] hover:bg-[#d0a94e]"
                  >
                    Simulate verification success →
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* VIEW: Screen 04 Expired Link */}
          {current === "expired-link" && (
            <section className="panel rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-9 dark:border-zinc-800 dark:bg-[#1a1d18]">
              <div className="mx-auto max-w-[500px] py-4 text-center">
                <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-amber-50 text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
                  <Link2Off className="h-5 w-5" />
                </div>
                <h2 className="brand mt-4 text-lg font-bold text-zinc-950 dark:text-white">
                  Let’s send you a fresh one.
                </h2>
                <p className="muted mt-2 text-xs leading-5 text-zinc-500">
                  For your security, application links expire after 24 hours and can only be used once. Request another link to continue.
                </p>
                <div className="mx-auto mt-5 max-w-sm text-left">
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Email address
                    <input
                      type="email"
                      defaultValue="adaeze@example.com"
                      className="mt-2 h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-xs outline-none focus:border-[#c39a3b] dark:border-zinc-700 dark:bg-zinc-900"
                    />
                  </label>
                  <button
                    onClick={() => setCurrent("inbox")}
                    className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#c39a3b] px-4 text-xs font-bold text-[#20231f] shadow-xs hover:bg-[#d0a94e] active:scale-[.98]"
                  >
                    <span>Send a new secure link</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <p className="mt-4 text-center text-[11px] text-zinc-400">
                    If you already have an Academy password, you can{" "}
                    <button
                      onClick={() => showToast("Sign in opens on academy login")}
                      className="font-semibold text-[#896d2e] underline hover:text-[#b48b32]"
                    >
                      sign in instead
                    </button>
                    .
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* VIEW: Screen 05 Profile (form-1) */}
          {current === "form-1" && (
            <section className="panel rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8 dark:border-zinc-800 dark:bg-[#1a1d18]">
              {/* Progress 1 */}
              <div className="mb-6 flex items-center justify-between text-xs text-zinc-500">
                <span>Application progress</span>
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">Step 1 of 3</span>
              </div>
              <div className="mb-7 grid grid-cols-3 gap-2">
                <div className="text-left">
                  <div className="h-1.5 rounded-full bg-[#c39a3b]" />
                  <span className="mt-2 block text-xs font-bold text-zinc-900 dark:text-white">1. Profile</span>
                </div>
                <div className="text-left">
                  <div className="h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800" />
                  <span className="mt-2 block text-xs text-zinc-400">2. Experience</span>
                </div>
                <div className="text-left">
                  <div className="h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800" />
                  <span className="mt-2 block text-xs text-zinc-400">3. Goals & tuition</span>
                </div>
              </div>

              <div className="mb-5">
                <h2 className="brand text-base font-bold text-zinc-950 dark:text-white">First, your details</h2>
                <p className="muted mt-1 text-xs text-zinc-500">We’ll use these to personalise your application and contact you about it.</p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  First name
                  <input type="text" defaultValue="Adaeze" className="mt-2 h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-xs outline-none focus:border-[#c39a3b] dark:border-zinc-700 dark:bg-zinc-900" />
                </label>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Last name
                  <input type="text" defaultValue="Mensah" className="mt-2 h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-xs outline-none focus:border-[#c39a3b] dark:border-zinc-700 dark:bg-zinc-900" />
                </label>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Phone number
                  <input type="tel" defaultValue="+234 803 555 0192" className="mt-2 h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-xs outline-none focus:border-[#c39a3b] dark:border-zinc-700 dark:bg-zinc-900" />
                </label>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Programme
                  <select className="mt-2 h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-xs outline-none focus:border-[#c39a3b] dark:border-zinc-700 dark:bg-zinc-900">
                    <option>Cloud Native & Kubernetes</option>
                    <option>Site Reliability Engineering</option>
                  </select>
                </label>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-zinc-100 pt-5 dark:border-zinc-800">
                <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  <Cloud className="h-4 w-4" />
                  Draft saved just now
                </span>
                <button
                  onClick={() => setCurrent("form-2")}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#c39a3b] px-4 text-xs font-bold text-[#20231f] shadow-xs hover:bg-[#d0a94e] active:scale-[.98]"
                >
                  <span>Continue to experience</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </section>
          )}

          {/* VIEW: Screen 06 Experience (form-2) */}
          {current === "form-2" && (
            <section className="panel rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8 dark:border-zinc-800 dark:bg-[#1a1d18]">
              {/* Progress 2 */}
              <div className="mb-6 flex items-center justify-between text-xs text-zinc-500">
                <span>Application progress</span>
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">Step 2 of 3</span>
              </div>
              <div className="mb-7 grid grid-cols-3 gap-2">
                <button onClick={() => setCurrent("form-1")} className="text-left">
                  <div className="h-1.5 rounded-full bg-[#c39a3b]" />
                  <span className="mt-2 block text-xs font-medium text-zinc-700 dark:text-zinc-300">1. Profile</span>
                </button>
                <div className="text-left">
                  <div className="h-1.5 rounded-full bg-[#c39a3b]" />
                  <span className="mt-2 block text-xs font-bold text-zinc-900 dark:text-white">2. Experience</span>
                </div>
                <div className="text-left">
                  <div className="h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800" />
                  <span className="mt-2 block text-xs text-zinc-400">3. Goals & tuition</span>
                </div>
              </div>

              <div className="mb-5">
                <h2 className="brand text-base font-bold text-zinc-950 dark:text-white">Help us understand your starting point</h2>
                <p className="muted mt-1 text-xs text-zinc-500">There’s no “right” background. Your answers help us support you well.</p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Current role or profession
                  <input type="text" defaultValue="Junior developer" className="mt-2 h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-xs outline-none focus:border-[#c39a3b] dark:border-zinc-700 dark:bg-zinc-900" />
                </label>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Experience level
                  <select className="mt-2 h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-xs outline-none focus:border-[#c39a3b] dark:border-zinc-700 dark:bg-zinc-900">
                    <option>Some experience (1–3 years)</option>
                    <option>New to the field</option>
                    <option>Experienced (3+ years)</option>
                  </select>
                </label>
              </div>

              <fieldset className="mt-6">
                <legend className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  Do you have access to a laptop suitable for coursework?
                </legend>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#c39a3b] bg-[#f1ead7]/60 p-3.5 text-xs dark:border-[#ab8a3e] dark:bg-[#302b1d]">
                    <input type="radio" name="preview-laptop" defaultChecked className="h-4 w-4 text-[#c39a3b] focus:ring-[#c39a3b]" />
                    <span>Yes, I have regular access</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-zinc-200 p-3.5 text-xs hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800">
                    <input type="radio" name="preview-laptop" className="h-4 w-4 text-[#c39a3b] focus:ring-[#c39a3b]" />
                    <span>Not yet</span>
                  </label>
                </div>
                <p className="mt-2 text-[11px] text-zinc-400">
                  This won’t automatically disqualify you. We’ll share the course requirements and support options.
                </p>
              </fieldset>

              <div className="mt-6 flex items-center justify-between border-t border-zinc-100 pt-5 dark:border-zinc-800">
                <button
                  onClick={() => setCurrent("form-1")}
                  className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                >
                  ← Back
                </button>
                <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  <Cloud className="h-4 w-4" />
                  Draft saved
                </span>
                <button
                  onClick={() => setCurrent("form-3")}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#c39a3b] px-4 text-xs font-bold text-[#20231f] shadow-xs hover:bg-[#d0a94e] active:scale-[.98]"
                >
                  <span>Continue to goals</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </section>
          )}

          {/* VIEW: Screen 07 Goals & Tuition (form-3) */}
          {current === "form-3" && (
            <section className="panel rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8 dark:border-zinc-800 dark:bg-[#1a1d18]">
              {/* Progress 3 */}
              <div className="mb-6 flex items-center justify-between text-xs text-zinc-500">
                <span>Application progress</span>
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">Step 3 of 3</span>
              </div>
              <div className="mb-7 grid grid-cols-3 gap-2">
                <button onClick={() => setCurrent("form-1")} className="text-left">
                  <div className="h-1.5 rounded-full bg-[#c39a3b]" />
                  <span className="mt-2 block text-xs font-medium text-zinc-700 dark:text-zinc-300">1. Profile</span>
                </button>
                <button onClick={() => setCurrent("form-2")} className="text-left">
                  <div className="h-1.5 rounded-full bg-[#c39a3b]" />
                  <span className="mt-2 block text-xs font-medium text-zinc-700 dark:text-zinc-300">2. Experience</span>
                </button>
                <div className="text-left">
                  <div className="h-1.5 rounded-full bg-[#c39a3b]" />
                  <span className="mt-2 block text-xs font-bold text-zinc-900 dark:text-white">3. Goals & tuition</span>
                </div>
              </div>

              <div className="mb-5">
                <h2 className="brand text-base font-bold text-zinc-950 dark:text-white">What do you want to make possible?</h2>
                <p className="muted mt-1 text-xs text-zinc-500">Tell us what brings you to this programme and what you’d like to do with what you learn.</p>
              </div>

              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                Your goals
                <textarea
                  rows={4}
                  defaultValue="I want to build the skills to deploy and operate resilient cloud-native services in high-throughput environments."
                  className="mt-2 w-full rounded-lg border border-zinc-200 bg-white p-3 text-xs outline-none focus:border-[#c39a3b] focus:ring-2 focus:ring-[#c39a3b]/20 dark:border-zinc-700 dark:bg-zinc-900"
                />
              </label>

              <fieldset className="mt-6">
                <legend className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">Choose a tuition structure</legend>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setSelectedPlan("full")}
                    className={`rounded-xl border p-4 text-left transition-all ${
                      selectedPlan === "full"
                        ? "border-[#c39a3b] bg-[#f1ead7]/60 dark:bg-[#302b1d] dark:border-[#ab8a3e]"
                        : "border-zinc-200 hover:border-zinc-400 dark:border-zinc-700"
                    }`}
                  >
                    <span className="flex items-center justify-between text-xs font-bold">
                      <span>Pay in full</span>
                      {selectedPlan === "full" ? <CircleCheck className="h-4 w-4 text-[#97772f]" /> : <Circle className="h-4 w-4 text-zinc-400" />}
                    </span>
                    <span className="mt-2 block text-[11px] text-zinc-500">One payment. Total shown from the live course catalogue.</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedPlan("installments")}
                    className={`rounded-xl border p-4 text-left transition-all ${
                      selectedPlan === "installments"
                        ? "border-[#c39a3b] bg-[#f1ead7]/60 dark:bg-[#302b1d] dark:border-[#ab8a3e]"
                        : "border-zinc-200 hover:border-zinc-400 dark:border-zinc-700"
                    }`}
                  >
                    <span className="flex items-center justify-between text-xs font-bold">
                      <span>Pay by instalments</span>
                      {selectedPlan === "installments" ? <CircleCheck className="h-4 w-4 text-[#97772f]" /> : <Circle className="h-4 w-4 text-zinc-400" />}
                    </span>
                    <span className="mt-2 block text-[11px] text-zinc-500">Initial payment reserves your seat; remaining dates follow the cohort schedule.</span>
                  </button>
                </div>
                <p className="mt-3 flex items-start gap-2 text-[11px] leading-4 text-zinc-400">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#c39a3b]" />
                  Final amounts and eligible payment plans are calculated by Kybern from the selected course. No card details are collected in this form.
                </p>
              </fieldset>

              <div className="mt-6 flex items-center justify-between border-t border-zinc-100 pt-5 dark:border-zinc-800">
                <button
                  onClick={() => setCurrent("form-2")}
                  className="text-xs font-semibold text-zinc-500"
                >
                  ← Back
                </button>
                <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  <Cloud className="h-4 w-4" />
                  All changes saved
                </span>
                <button
                  onClick={() => setCurrent("review")}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#c39a3b] px-4 text-xs font-bold text-[#20231f] shadow-xs hover:bg-[#d0a94e] active:scale-[.98]"
                >
                  <span>Review application</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </section>
          )}

          {/* VIEW: Screen 08 Review & Submit */}
          {current === "review" && (
            <section className="panel rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8 dark:border-zinc-800 dark:bg-[#1a1d18]">
              <div className="mb-5 flex items-start gap-3 rounded-xl border border-transparent dark:border-[#ab8a3e]/40 bg-[#f6f3e9] dark:bg-[#302b1d] p-4">
                <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#98772f] dark:text-[#c39a3b]" />
                <div>
                  <p className="text-xs font-bold text-[#20231f] dark:text-[#f1efe8]">Everything look right?</p>
                  <p className="mt-1 text-[11px] leading-4 text-[#5f615a] dark:text-[#c8c6bc]">
                    You can edit any section before you submit. Submitting starts a 30-minute seat hold while you complete checkout.
                  </p>
                </div>
              </div>

              <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                <section className="flex justify-between gap-4 py-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-zinc-400">Programme</p>
                    <p className="mt-1 text-xs font-semibold">Cloud Native & Kubernetes</p>
                    <p className="mt-0.5 text-[11px] text-zinc-500">Cohort 09 · November intake</p>
                  </div>
                  <button onClick={() => setCurrent("form-1")} className="text-xs font-semibold text-[#8e712d] underline">
                    Edit
                  </button>
                </section>

                <section className="flex justify-between gap-4 py-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-zinc-400">Applicant</p>
                    <p className="mt-1 text-xs font-semibold">Adaeze Mensah</p>
                    <p className="mt-0.5 text-[11px] text-zinc-500">adaeze@example.com · +234 803 555 0192</p>
                  </div>
                  <button onClick={() => setCurrent("form-1")} className="text-xs font-semibold text-[#8e712d] underline">
                    Edit
                  </button>
                </section>

                <section className="flex justify-between gap-4 py-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-zinc-400">Experience & goals</p>
                    <p className="mt-1 text-xs font-semibold">Junior developer · Some experience</p>
                    <p className="mt-1 max-w-lg text-[11px] italic leading-4 text-zinc-500">
                      “I want to build the skills to deploy and operate resilient cloud-native services in high-throughput environments.”
                    </p>
                  </div>
                  <button onClick={() => setCurrent("form-3")} className="text-xs font-semibold text-[#8e712d] underline">
                    Edit
                  </button>
                </section>

                <section className="flex justify-between gap-4 py-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-zinc-400">Tuition plan</p>
                    <p className="mt-1 text-xs font-semibold capitalize">{selectedPlan}</p>
                    <p className="mt-0.5 text-[11px] text-zinc-500">Exact amount confirmed on the secure checkout screen.</p>
                  </div>
                  <button onClick={() => setCurrent("form-3")} className="text-xs font-semibold text-[#8e712d] underline">
                    Edit
                  </button>
                </section>
              </div>

              <div className="mt-6 flex flex-col justify-between gap-4 border-t border-zinc-100 pt-5 sm:flex-row sm:items-center dark:border-zinc-800">
                <p className="max-w-md text-[11px] leading-4 text-zinc-400">
                  When you submit, a seat is held for 30 minutes. Complete checkout before the timer ends to confirm it.
                </p>
                <button
                  onClick={() => setCurrent("reserved")}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#c39a3b] px-5 text-xs font-bold text-[#20231f] shadow-xs hover:bg-[#d0a94e] active:scale-[.98]"
                >
                  <span>Submit & reserve my seat</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </section>
          )}

          {/* VIEW: Screen 09 Seat Held */}
          {current === "reserved" && (
            <section className="panel rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8 dark:border-zinc-800 dark:bg-[#1a1d18]">
              <div className="mx-auto max-w-[640px]">
                <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900 dark:bg-emerald-950/20">
                  <CircleCheck className="h-5 w-5 shrink-0 text-emerald-700" />
                  <div>
                    <p className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                      Application received · seat temporarily reserved
                    </p>
                    <p className="mt-1 text-[11px] leading-4 text-emerald-900/70 dark:text-emerald-200/70">
                      Your application is saved. Finish tuition checkout before the reservation expires to confirm enrollment.
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid gap-5 sm:grid-cols-[1fr_190px]">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-zinc-400">Selected programme</p>
                    <h2 className="brand mt-2 text-lg font-bold text-zinc-950 dark:text-white">
                      Cloud Native & Kubernetes
                    </h2>
                    <p className="mt-1 text-xs text-zinc-500">Cohort 09 · November intake</p>
                    <div className="mt-5 flex items-center gap-2 text-xs text-zinc-500">
                      <Mail className="h-3.5 w-3.5 text-zinc-400" />
                      <span>No email is sent for a temporary checkout hold.</span>
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#20231f] p-4 text-center text-white">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-white/50">
                      Reservation expires in
                    </p>
                    <div className="brand mt-2 text-3xl font-bold tabular-nums text-white">
                      {formattedCountdown}
                    </div>
                    <p className="mt-1 text-[9px] text-white/50">Complete checkout to keep your place</p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-5 dark:border-zinc-800">
                  <button
                    onClick={() => showToast("Draft remains saved; return from your email link anytime")}
                    className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                  >
                    Finish later
                  </button>
                  <button
                    onClick={() => setCurrent("checkout")}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#c39a3b] px-5 text-xs font-bold text-[#20231f] shadow-xs hover:bg-[#d0a94e] active:scale-[.98]"
                  >
                    <span>Continue to secure checkout</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* VIEW: Screen 10 Secure Checkout */}
          {current === "checkout" && (
            <section className="panel rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8 dark:border-zinc-800 dark:bg-[#1a1d18]">
              <div className="grid gap-6 lg:grid-cols-[1.15fr_.85fr]">
                <div>
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#8e712d]">
                    <CreditCard className="h-3.5 w-3.5" />
                    <span>Secure payment handoff</span>
                  </div>
                  <h2 className="brand mt-3 text-lg font-bold text-zinc-950 dark:text-white">
                    Confirm your tuition plan
                  </h2>
                  <p className="muted mt-1 text-xs leading-5 text-zinc-500">
                    Kybern calculates the amount from the selected course and payment plan. Your payment is processed by Paystack.
                  </p>

                  <div className="mt-5 space-y-3">
                    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#c39a3b] bg-[#f1ead7]/50 p-4 dark:border-[#ab8a3e] dark:bg-[#302b1d]">
                      <input type="radio" name="paypreview" defaultChecked className="mt-1 h-4 w-4 text-[#c39a3b] focus:ring-[#c39a3b]" />
                      <div>
                        <b className="block text-xs font-bold">Initial instalment</b>
                        <small className="mt-1 block text-[11px] text-zinc-500">
                          Enables seat confirmation; the remaining schedule is shown after checkout.
                        </small>
                      </div>
                      <b className="ml-auto text-xs font-bold">₦150,000</b>
                    </label>

                    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-zinc-200 p-4 hover:border-zinc-400 dark:border-zinc-700">
                      <input type="radio" name="paypreview" className="mt-1 h-4 w-4 text-[#c39a3b] focus:ring-[#c39a3b]" />
                      <div>
                        <b className="block text-xs font-bold">Pay full tuition</b>
                        <small className="mt-1 block text-[11px] text-zinc-500">
                          One payment for the full programme tuition.
                        </small>
                      </div>
                      <b className="ml-auto text-xs font-bold">₦350,000</b>
                    </label>
                  </div>
                  <p className="mt-3 text-[10px] text-zinc-400">
                    Amounts are live API values in production.
                  </p>
                </div>

                <aside className="rounded-xl border border-zinc-200 bg-zinc-50 p-5 dark:border-zinc-700 dark:bg-zinc-800/60">
                  <h3 className="text-xs font-bold">Checkout summary</h3>
                  <div className="mt-4 flex justify-between gap-3 text-xs text-zinc-500">
                    <span>Course</span>
                    <span className="text-right font-semibold text-zinc-800 dark:text-zinc-200">
                      Cloud Native & Kubernetes
                    </span>
                  </div>
                  <div className="mt-3 flex justify-between text-xs text-zinc-500">
                    <span>Reservation</span>
                    <span className="font-semibold text-amber-700 dark:text-amber-400">
                      {formattedCountdown} remaining
                    </span>
                  </div>
                  <div className="my-4 border-t border-zinc-200 dark:border-zinc-700" />
                  <div className="flex justify-between text-sm font-bold">
                    <span>Amount due now</span>
                    <span>₦150,000</span>
                  </div>

                  <button
                    onClick={() => setCurrent("payment-states")}
                    className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#c39a3b] px-4 text-xs font-bold text-[#20231f] shadow-xs hover:bg-[#d0a94e] active:scale-[.98]"
                  >
                    <span>Continue to Paystack</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>

                  <p className="mt-3 text-center text-[10px] leading-4 text-zinc-400">
                    Do not close the checkout tab until Paystack returns you to Kybern.
                  </p>
                </aside>
              </div>
            </section>
          )}

          {/* VIEW: Screen 11 Payment Outcomes */}
          {current === "payment-states" && (
            <div>
              <div className="grid gap-4 md:grid-cols-2">
                {[
                  {
                    id: "processing" as const,
                    title: "Payment is being confirmed",
                    desc: "We’re checking the secure payment result. Keep this page open; don’t pay again while confirmation is pending.",
                    icon: Loader2,
                    color: "text-blue-600 animate-spin",
                  },
                  {
                    id: "success" as const,
                    title: "Payment received · seat confirmed",
                    desc: "Your payment was verified. Your enrollment is being activated and your confirmation email is on its way.",
                    icon: CircleCheck,
                    color: "text-emerald-600",
                  },
                  {
                    id: "failed" as const,
                    title: "Payment did not complete",
                    desc: "No successful payment was confirmed. Your seat hold is still active while its timer runs. You can safely retry checkout.",
                    icon: CircleAlert,
                    color: "text-amber-600",
                  },
                  {
                    id: "expired" as const,
                    title: "Reservation window ended",
                    desc: "The 30-minute hold expired before payment was confirmed. Your draft is still here; check current availability and request a new reservation.",
                    icon: TimerOff,
                    color: "text-zinc-500",
                  },
                ].map((x) => (
                  <button
                    key={x.id}
                    onClick={() => setOutcomeState(x.id)}
                    className={`panel rounded-xl border p-4 text-left transition-all ${
                      outcomeState === x.id
                        ? "border-[#c39a3b] bg-[#f1ead7]/50 dark:border-[#ab8a3e] dark:bg-[#302b1d]"
                        : "border-zinc-200 bg-white hover:border-zinc-400 dark:border-zinc-800 dark:bg-[#1a1d18]"
                    }`}
                  >
                    <span className="flex items-center gap-2 text-xs font-bold">
                      <x.icon className={`h-4 w-4 ${x.color}`} />
                      {x.title}
                    </span>
                    <span className="mt-2 block text-[11px] leading-4 text-zinc-500">
                      {x.desc}
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-4">
                <section className="panel rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#1a1d18]">
                  <div className="flex gap-3">
                    <CircleCheck className="mt-0.5 h-5 w-5 text-[#98772f]" />
                    <div>
                      <h3 className="text-xs font-bold">
                        {outcomeState === "processing"
                          ? "Checking with the payment provider"
                          : outcomeState === "success"
                          ? "Payment verified"
                          : outcomeState === "failed"
                          ? "Payment was not completed"
                          : "Reservation expired"}
                      </h3>
                      <p className="muted mt-1 text-xs leading-4 text-zinc-500">
                        {outcomeState === "processing"
                          ? "We have your return signal and are reconciling the authoritative payment result. This can take a moment."
                          : outcomeState === "success"
                          ? "The seat reservation is confirmed. Enrollment activation follows, then one enrollment email is sent."
                          : outcomeState === "failed"
                          ? "The Gateway has not confirmed a successful payment. Return to checkout and retry before the seat hold expires."
                          : "The held seat is released. Your application remains saved. Confirm current course availability before creating a new hold."}
                      </p>

                      <div className="mt-4 flex gap-2">
                        {outcomeState === "success" ? (
                          <button
                            onClick={() => setCurrent("activated")}
                            className="rounded-lg bg-[#c39a3b] px-4 py-2 text-xs font-bold text-[#20231f] hover:bg-[#d0a94e]"
                          >
                            Continue to confirmation →
                          </button>
                        ) : outcomeState === "expired" ? (
                          <button
                            onClick={() => showToast("Availability checked; new reservation held")}
                            className="rounded-lg bg-[#c39a3b] px-4 py-2 text-xs font-bold text-[#20231f] hover:bg-[#d0a94e]"
                          >
                            Check availability
                          </button>
                        ) : outcomeState === "failed" ? (
                          <button
                            onClick={() => setCurrent("checkout")}
                            className="rounded-lg bg-[#c39a3b] px-4 py-2 text-xs font-bold text-[#20231f] hover:bg-[#d0a94e]"
                          >
                            Retry checkout
                          </button>
                        ) : (
                          <button
                            onClick={() => showToast("Rechecking payment confirmation...")}
                            className="rounded-lg border border-zinc-200 px-4 py-2 text-xs font-bold dark:border-zinc-700"
                          >
                            Check again
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* VIEW: Screen 12 Enrollment Complete */}
          {current === "activated" && (
            <section className="panel rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-9 dark:border-zinc-800 dark:bg-[#1a1d18]">
              <div className="mx-auto max-w-[570px] py-3 text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30">
                  <PartyPopper className="h-6 w-6" />
                </div>
                <p className="mt-5 text-[10px] font-bold uppercase tracking-[.14em] text-emerald-700">
                  Payment confirmed · place secured
                </p>
                <h2 className="brand mt-2 text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
                  Welcome to your cohort, Adaeze.
                </h2>
                <p className="muted mx-auto mt-3 max-w-md text-xs leading-5 text-zinc-500">
                  Your Cloud Native & Kubernetes enrollment is active. We’ve sent one confirmation email with your next step and cohort details.
                </p>

                <div className="mx-auto mt-6 max-w-md rounded-xl border border-zinc-200 p-4 text-left dark:border-zinc-700">
                  <div className="flex items-center gap-3">
                    <MailCheck className="h-4 w-4 text-[#96762d]" />
                    <div>
                      <p className="text-xs font-semibold">Check for “Enrollment confirmed”</p>
                      <p className="mt-1 text-[11px] text-zinc-500">
                        If you’re new, the email includes your password setup link. Existing learners can sign in.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    onClick={() => setCurrent("email-enrolled-new")}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#c39a3b] px-5 text-xs font-bold text-[#20231f] shadow-xs hover:bg-[#d0a94e] active:scale-[.98]"
                  >
                    <span>Preview the enrollment email</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <Link
                    href="/learn"
                    className="flex h-11 items-center justify-center rounded-lg border border-zinc-200 px-4 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    Go to learner workspace
                  </Link>
                </div>
              </div>
            </section>
          )}

          {/* VIEW: Email Previews (email-access, email-enrolled-new, email-enrolled-existing, email-reset) */}
          {current.startsWith("email-") && (
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
              {/* Left: Rendered Responsive Email */}
              <section className="panel rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-[#1a1d18]">
                <div className="mb-4 flex items-center justify-between border-b border-zinc-100 pb-3 dark:border-zinc-800">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                      Rendered email · responsive HTML + plain text
                    </p>
                    <h2 className="mt-1 text-sm font-bold text-zinc-950 dark:text-white">
                      {currentEmailMeta?.name}
                    </h2>
                  </div>
                  <button
                    onClick={() =>
                      copyToClipboard(
                        `Subject: ${
                          current === "email-access"
                            ? "Your secure link is ready"
                            : current === "email-enrolled-new"
                            ? "Your enrollment is confirmed"
                            : current === "email-enrolled-existing"
                            ? "Your enrollment is confirmed"
                            : "Reset your Kybern password"
                        }`
                      )
                    }
                    className="rounded-lg border border-zinc-200 p-2 text-zinc-500 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
                    title="Copy subject & text"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Email Canvas */}
                <div className="mx-auto max-w-[540px] overflow-hidden rounded-xl border border-[#e8e5de] bg-[#f6f5f1] shadow-xs">
                  {/* Email Brand Header */}
                  <div className="bg-[#20231f] px-6 py-5 text-white">
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-7 w-7 place-items-center rounded-lg bg-white text-xs font-extrabold text-[#20231f]">
                        K
                      </span>
                      <span className="brand text-sm font-extrabold tracking-tight">
                        kybern{" "}
                        <span className="ml-1 text-[9px] font-medium uppercase tracking-widest text-white/50">
                          Academy
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Email Body Card */}
                  <div className="bg-white px-6 py-7 sm:px-9 sm:py-8">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#987831]">
                      {current === "email-access"
                        ? "One link to verify your email and continue your application."
                        : current === "email-enrolled-new"
                        ? "Payment received · Your seat is secured · Set up your learner access."
                        : current === "email-enrolled-existing"
                        ? "Payment received · Your seat is secured."
                        : "A reset link was requested for your account."}
                    </p>

                    <h3 className="brand mt-3 text-xl font-bold tracking-tight text-[#20231f]">
                      {current === "email-access"
                        ? "Your secure link is ready"
                        : current === "email-enrolled-new"
                        ? "Your enrollment is confirmed"
                        : current === "email-enrolled-existing"
                        ? "Your enrollment is confirmed"
                        : "Reset your Kybern password"}
                    </h3>

                    <div className="mt-5 space-y-3 text-xs leading-relaxed text-[#5f615a]">
                      {current === "email-access" && (
                        <>
                          <p>Hello,</p>
                          <p>
                            Use this secure link to confirm your email address and open your Kybern Academy application. If you’ve already started, we’ll take you back to your saved draft.
                          </p>
                          <p>
                            This link is private, works once, and expires in 24 hours. If you didn’t request it, you can ignore this email.
                          </p>
                        </>
                      )}

                      {current === "email-enrolled-new" && (
                        <>
                          <p>Hi Adaeze,</p>
                          <p>
                            Welcome to Kybern Academy. Your payment has been received and your place in <strong>Cloud Native & Kubernetes</strong> is confirmed.
                          </p>
                          <div className="my-4 rounded-lg border border-[#e8e5de] bg-[#f6f5f1] p-3 text-[11px] leading-5 text-[#20231f]">
                            <p><strong>Course</strong> · Cloud Native & Kubernetes</p>
                            <p><strong>Cohort</strong> · Cohort 09</p>
                            <p><strong>Starts</strong> · November 9, 2026</p>
                          </div>
                          <p>
                            To open your learner workspace, set up your password using the secure link below.
                          </p>
                        </>
                      )}

                      {current === "email-enrolled-existing" && (
                        <>
                          <p>Hi Adaeze,</p>
                          <p>
                            Welcome back. Your payment has been received and your enrollment in <strong>Cloud Native & Kubernetes</strong> is confirmed.
                          </p>
                          <div className="my-4 rounded-lg border border-[#e8e5de] bg-[#f6f5f1] p-3 text-[11px] leading-5 text-[#20231f]">
                            <p><strong>Course</strong> · Cloud Native & Kubernetes</p>
                            <p><strong>Cohort</strong> · Cohort 09</p>
                            <p><strong>Starts</strong> · November 9, 2026</p>
                          </div>
                          <p>
                            Sign in to your learner workspace to see your schedule, course materials, and cohort updates.
                          </p>
                        </>
                      )}

                      {current === "email-reset" && (
                        <>
                          <p>Hello,</p>
                          <p>
                            We received a request to reset the password for your Kybern account. Use the secure link below to choose a new password.
                          </p>
                          <p>
                            If you didn’t request a reset, ignore this email. Your current password remains unchanged.
                          </p>
                        </>
                      )}
                    </div>

                    {/* Gold CTA Button in Email */}
                    <div className="mt-6">
                      <a
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          showToast("Secure action link will open destination");
                        }}
                        className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#c39a3b] px-6 text-xs font-bold text-[#20231f] shadow-xs hover:bg-[#d0a94e]"
                      >
                        <span>
                          {current === "email-access"
                            ? "Continue to your application"
                            : current === "email-enrolled-new"
                            ? "Set up your learner password"
                            : current === "email-enrolled-existing"
                            ? "Go to learner workspace"
                            : "Reset your password"}
                        </span>
                        <span>→</span>
                      </a>
                    </div>

                    {/* Expiry note */}
                    <p className="mt-6 border-t border-[#e5e2da] pt-4 text-[10px] leading-relaxed text-[#85847b]">
                      {current === "email-reset"
                        ? "This password reset link expires after 30 minutes and can only be used once."
                        : "For your security, this single-use link expires after 24 hours. We’ll never ask you to send us your password."}
                    </p>
                  </div>

                  {/* Email Footer */}
                  <div className="border-t border-[#e5e2da] bg-white px-6 py-4 text-center text-[10px] leading-relaxed text-[#96958d]">
                    Kybern Academy · Learn with purpose<br />
                    Questions? Reply to this email or contact academy@kybern.io
                  </div>
                </div>
              </section>

              {/* Right Sidebar: Context & Triggers */}
              <aside className="space-y-4">
                <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-[#1a1d18]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    Delivery trigger
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                    {current === "email-access"
                      ? "After a student requests an application link. For first-time applicants, confirming it verifies email ownership; returning applicants resume their saved application."
                      : current === "email-enrolled-new"
                      ? "After Billing confirms payment, the seat is confirmed, and enrollment is activated. Includes a one-time password setup action only if the learner has no password yet."
                      : current === "email-enrolled-existing"
                      ? "After Billing confirms payment and the enrollment activation event is committed for a learner who already has a password."
                      : "Only when an existing account owner requests password recovery; never as part of initial application or payment."}
                  </p>
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900/60 dark:bg-amber-950/20">
                  <p className="flex items-center gap-2 text-xs font-bold text-amber-900 dark:text-amber-300">
                    <Info className="h-3.5 w-3.5" />
                    Keep email count low
                  </p>
                  <p className="mt-2 text-[11px] leading-relaxed text-amber-900/80 dark:text-amber-200/70">
                    {current === "email-access"
                      ? "Use one neutral “Continue your application” message for new and returning applicants. Do not send a second verification email for the same link."
                      : current.startsWith("email-enrolled")
                      ? "This single transactional message confirms both payment receipt and the seat. Do not send separate payment and seat-confirmation messages for the same event."
                      : "This belongs to later account recovery, outside the admissions registration sequence."}
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-[#1a1d18]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    Subject
                  </p>
                  <p className="mt-1 text-xs font-semibold text-zinc-900 dark:text-white">
                    {current === "email-access"
                      ? "Your secure link is ready"
                      : current.startsWith("email-enrolled")
                      ? "Your enrollment is confirmed"
                      : "Reset your Kybern password"}
                  </p>

                  <p className="mt-4 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    Preheader
                  </p>
                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-300">
                    {current === "email-access"
                      ? "One link to verify your email and continue your application."
                      : current === "email-enrolled-new"
                      ? "Payment received · Your seat is secured · Set up your learner access."
                      : current === "email-enrolled-existing"
                      ? "Payment received · Your seat is secured."
                      : "A reset link was requested for your account."}
                  </p>
                </div>
              </aside>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
