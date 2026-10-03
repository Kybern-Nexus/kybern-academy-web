"use client";

import * as React from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  initializeEnrollmentCheckout,
  renewApplicationReservation,
  getApplicationProgress,
} from "@/lib/api/academy";
import { formatCurrency } from "@/lib/format";
import { isAuthError, KybernApiError } from "@/lib/errors";
import {
  CheckCircle2,
  AlertCircle,
  Loader2,
  Clock,
  ArrowUpRight,
  PartyPopper,
  MailCheck,
  MailX,
  LockKeyhole,
  CircleAlert,
  TimerOff,
  RefreshCw,
  ArrowRight,
} from "lucide-react";

function PaymentContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const urlAppId = searchParams.get("applicationId");
  const urlCourseId = searchParams.get("courseId");
  const isReturningFromProvider =
    searchParams.has("reference") || searchParams.has("trxref");

  const storedAppId = React.useSyncExternalStore(
    () => () => {},
    () =>
      typeof window !== "undefined"
        ? sessionStorage.getItem("kybern_application_id")
        : null,
    () => null
  );

  const storedCourseId = React.useSyncExternalStore(
    () => () => {},
    () =>
      typeof window !== "undefined"
        ? sessionStorage.getItem("kybern_course_id")
        : null,
    () => null
  );

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      if (urlAppId) {
        sessionStorage.setItem("kybern_application_id", urlAppId);
      }
      if (urlCourseId) {
        sessionStorage.setItem("kybern_course_id", urlCourseId);
      }
    }
  }, [urlAppId, urlCourseId]);

  const applicationId = urlAppId || storedAppId;
  const courseId = urlCourseId || storedCourseId;

  const [isRedirecting, setIsRedirecting] = React.useState<boolean>(false);
  const [reconciling, setReconciling] = React.useState<boolean>(
    Boolean(isReturningFromProvider)
  );
  const [outcomeTab, setOutcomeTab] = React.useState<"processing" | "success" | "failed" | "expired">(
    isReturningFromProvider ? "processing" : "processing"
  );
  const [timeRemaining, setTimeRemaining] = React.useState<string>("29:59");
  const [isExpiredTimer, setIsExpiredTimer] = React.useState<boolean>(false);

  // Authoritative server-priced checkout
  const {
    data: checkoutData,
    isLoading: isCheckoutLoading,
    error: checkoutError,
    refetch: refetchCheckout,
  } = useQuery({
    queryKey: ["checkout", applicationId],
    queryFn: () => initializeEnrollmentCheckout(applicationId!),
    enabled: Boolean(applicationId),
    retry: (count, err) => {
      if (isAuthError(err)) {
        router.push("/apply");
        return false;
      }
      return count < 2;
    },
  });

  const checkout = checkoutData?.data ?? null;

  // Application progress & enrollment reconciliation
  const {
    data: progressData,
    refetch: refetchProgress,
  } = useQuery({
    queryKey: ["application-progress", courseId],
    queryFn: () => getApplicationProgress(courseId!),
    enabled: Boolean(courseId),
    refetchInterval: (query) => {
      const prog = query.state.data?.data;
      const isConfirmed =
        prog?.enrollment?.status === "active" ||
        prog?.enrollment?.status === "pending" ||
        prog?.reservation?.status === "confirmed";
      return isConfirmed || !reconciling ? false : 3000;
    },
  });

  const progress = progressData?.data ?? null;

  // Renew reservation mutation
  const renewMutation = useMutation({
    mutationFn: (appId: string) => renewApplicationReservation(appId),
    onSuccess: () => {
      setIsExpiredTimer(false);
      void refetchCheckout();
      if (courseId) {
        void refetchProgress();
      }
    },
  });

  // Countdown timer for seat reservation (30 minutes window)
  React.useEffect(() => {
    if (!progress?.reservation?.expiresAt) {
      // Default countdown from 30 mins if not provided
      let secs = 1799;
      const interval = setInterval(() => {
        secs = Math.max(0, secs - 1);
        const mins = String(Math.floor(secs / 60)).padStart(2, "0");
        const s = String(secs % 60).padStart(2, "0");
        setTimeRemaining(`${mins}:${s}`);
        if (secs === 0) {
          setIsExpiredTimer(true);
          clearInterval(interval);
        }
      }, 1000);
      return () => clearInterval(interval);
    }

    const expiryTime = new Date(progress.reservation.expiresAt).getTime();
    const updateTimer = () => {
      const now = Date.now();
      const diff = expiryTime - now;

      if (diff <= 0) {
        setTimeRemaining("00:00");
        setIsExpiredTimer(true);
      } else {
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeRemaining(
          `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
        );
      }
    };

    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [progress?.reservation?.expiresAt]);

  const handleProceedToCheckout = () => {
    if (checkout?.authorizationUrl) {
      if (typeof window !== "undefined") {
        if (applicationId) sessionStorage.setItem("kybern_application_id", applicationId);
        if (courseId) sessionStorage.setItem("kybern_course_id", courseId);
      }
      setIsRedirecting(true);
      window.location.href = checkout.authorizationUrl;
    }
  };

  const isEnrolled =
    progress?.enrollment?.status === "active" ||
    progress?.enrollment?.status === "pending" ||
    progress?.reservation?.status === "confirmed";

  // State 1: Missing application ID
  if (!applicationId) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="panel rounded-2xl border border-border-default bg-surface-raised p-8">
          <AlertCircle className="mx-auto h-12 w-12 text-status-warning" />
          <h2 className="brand mt-4 text-xl font-bold text-text-primary">
            No Application Found
          </h2>
          <p className="mt-2 text-xs text-text-secondary leading-relaxed">
            Please start or resume an application from our catalogue.
          </p>
          <div className="mt-6">
            <Link href="/academy">
              <button className="rounded-lg bg-[#c39a3b] px-5 py-2.5 text-xs font-bold text-[#20231f] hover:bg-[#d0a94e]">
                Browse Cohort Tracks
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // State 2: Loading
  if (isCheckoutLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="h-8 w-8 animate-spin text-[#c39a3b]" />
        <p className="text-xs font-medium text-text-secondary">
          Initializing secure checkout handoff...
        </p>
      </div>
    );
  }

  // State 3: Enrollment Complete / Activated (Screen 12)
  if (isEnrolled) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-7">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.14em] text-emerald-700">
              Confirmation · Enrollment Active
            </p>
            <h1 className="brand mt-1 text-[24px] font-bold tracking-[-.04em] text-[#20231f] dark:text-[#f1efe8] sm:text-[29px]">
              You’re officially enrolled
            </h1>
          </div>
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[10px] font-semibold text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">
            Enrollment active
          </span>
        </div>

        <section className="panel mx-auto max-w-[620px] rounded-2xl border border-border-default bg-surface-raised p-6 text-center shadow-[0_1px_2px_rgba(0,0,0,.03)] sm:p-9">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30">
            <PartyPopper className="h-6 w-6" aria-hidden="true" />
          </div>

          <p className="mt-5 text-[10px] font-bold uppercase tracking-[.14em] text-emerald-700">
            Payment confirmed · place secured
          </p>
          <h2 className="brand mt-2 text-2xl font-bold tracking-tight text-[#20231f] dark:text-[#f1efe8]">
            Welcome to your cohort.
          </h2>
          <p className="muted mx-auto mt-3 max-w-md text-xs leading-5 text-text-secondary">
            Your enrollment is active. We’ve sent one confirmation email with your next steps and cohort schedule.
          </p>

          <div className="mx-auto mt-6 max-w-md rounded-xl border border-border-default bg-surface-subtle/50 p-4 text-left">
            <div className="flex items-center gap-3">
              <MailCheck className="h-4 w-4 shrink-0 text-[#96762d]" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-text-primary">
                  Check for “Enrollment confirmed”
                </p>
                <p className="mt-1 text-[11px] text-text-secondary">
                  If you’re new, the email includes your password setup link. Existing learners can sign in immediately.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/learn">
              <button className="flex h-11 items-center justify-center gap-2 rounded-lg bg-[#c39a3b] px-6 text-xs font-bold text-[#20231f] shadow-xs hover:bg-[#d0a94e] active:scale-[.98]">
                <span>Go to learner workspace</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </Link>
            <Link href="/academy">
              <button className="h-11 rounded-lg border border-border-default bg-surface-raised px-4 text-xs font-semibold text-text-primary hover:bg-surface-subtle">
                Return to catalogue
              </button>
            </Link>
          </div>
        </section>
      </div>
    );
  }

  // State 4: Returning from Paystack / Outcome States (Screen 11)
  if (reconciling || isReturningFromProvider) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-7">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#9a792d]">
              Payment · Return States
            </p>
            <h1 className="brand mt-1 text-[24px] font-bold tracking-tight text-[#20231f] dark:text-[#f1efe8]">
              After checkout
            </h1>
          </div>
          <span className="rounded-full border border-border-default bg-surface-raised px-3 py-1.5 text-[10px] font-semibold text-text-secondary">
            Payment · Return states
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {[
            {
              id: "processing" as const,
              title: "Payment is being confirmed",
              desc: "We’re checking the secure payment result. Keep this page open; don’t pay again while confirmation is pending.",
              icon: Loader2,
              iconColor: "text-blue-600 animate-spin",
            },
            {
              id: "success" as const,
              title: "Payment received · seat confirmed",
              desc: "Your payment was verified. Your enrollment is being activated and your confirmation email is on its way.",
              icon: CheckCircle2,
              iconColor: "text-emerald-600",
            },
            {
              id: "failed" as const,
              title: "Payment did not complete",
              desc: "No successful payment was confirmed. Your seat hold is still active while its timer runs. You can safely retry checkout.",
              icon: CircleAlert,
              iconColor: "text-amber-600",
            },
            {
              id: "expired" as const,
              title: "Reservation window ended",
              desc: "The 30-minute hold expired before payment was confirmed. Your draft is still here; check current availability and request a new reservation.",
              icon: TimerOff,
              iconColor: "text-zinc-500",
            },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setOutcomeTab(item.id)}
              className={`panel rounded-xl border p-4 text-left transition-all ${
                outcomeTab === item.id
                  ? "border-[#c39a3b] bg-[#f1ead7]/50 dark:bg-[#302b1d] dark:border-[#ab8a3e]"
                  : "border-border-default bg-surface-raised hover:border-text-muted/40"
              }`}
            >
              <span className="flex items-center gap-2 text-xs font-bold text-text-primary">
                <item.icon className={`h-4 w-4 ${item.iconColor}`} />
                {item.title}
              </span>
              <span className="mt-2 block text-[11px] leading-relaxed text-text-secondary">
                {item.desc}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-6">
          <section className="panel rounded-xl border border-border-default bg-surface-raised p-6 shadow-xs">
            <div className="flex gap-3">
              {outcomeTab === "processing" && (
                <Loader2 className="mt-0.5 h-5 w-5 animate-spin text-[#9a792d]" />
              )}
              {outcomeTab === "success" && (
                <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-600" />
              )}
              {outcomeTab === "failed" && (
                <CircleAlert className="mt-0.5 h-5 w-5 text-amber-600" />
              )}
              {outcomeTab === "expired" && (
                <TimerOff className="mt-0.5 h-5 w-5 text-text-muted" />
              )}

              <div>
                <h3 className="text-sm font-bold text-text-primary">
                  {outcomeTab === "processing"
                    ? "Checking with the payment provider"
                    : outcomeTab === "success"
                    ? "Payment verified"
                    : outcomeTab === "failed"
                    ? "Payment was not completed"
                    : "Reservation expired"}
                </h3>
                <p className="muted mt-1 text-xs leading-relaxed text-text-secondary">
                  {outcomeTab === "processing"
                    ? "We have your return signal and are reconciling the authoritative payment result. This can take a moment."
                    : outcomeTab === "success"
                    ? "The seat reservation is confirmed. Enrollment activation follows, then one enrollment email is sent."
                    : outcomeTab === "failed"
                    ? "The Gateway has not confirmed a successful payment. Return to checkout and retry before the seat hold expires."
                    : "The held seat is released. Your application remains saved. Confirm current course availability before creating a new hold."}
                </p>

                <div className="mt-5 flex gap-3">
                  {outcomeTab === "success" ? (
                    <button
                      onClick={() => void refetchProgress()}
                      className="rounded-lg bg-[#c39a3b] px-4 py-2 text-xs font-bold text-[#20231f] hover:bg-[#d0a94e]"
                    >
                      Continue
                    </button>
                  ) : outcomeTab === "expired" ? (
                    <button
                      onClick={() => renewMutation.mutate(applicationId)}
                      disabled={renewMutation.isPending}
                      className="rounded-lg bg-[#c39a3b] px-4 py-2 text-xs font-bold text-[#20231f] hover:bg-[#d0a94e]"
                    >
                      Check availability & renew hold
                    </button>
                  ) : outcomeTab === "failed" ? (
                    <button
                      onClick={() => setReconciling(false)}
                      className="rounded-lg bg-[#c39a3b] px-4 py-2 text-xs font-bold text-[#20231f] hover:bg-[#d0a94e]"
                    >
                      Retry checkout
                    </button>
                  ) : (
                    <button
                      onClick={() => void refetchProgress()}
                      className="flex items-center gap-1.5 rounded-lg border border-border-default px-4 py-2 text-xs font-semibold hover:bg-surface-subtle"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Check again</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    );
  }

  // State 5: Seat Held & Tuition Checkout Handoff (Screens 09 & 10)
  const isExpired = isExpiredTimer || progress?.reservation?.status === "expired";
  const courseName = progress?.application?.courseId ? "Cloud Native & Kubernetes" : "Selected Course Track";
  const amountDue = checkout ? formatCurrency(checkout.amountMinor) : "₦—";

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-7">
      {/* Top Banner (Screen 09 Reserved Notice) */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#9a792d]">
            Payment · Paystack Handoff
          </p>
          <h1 className="brand mt-1 text-[24px] font-bold tracking-[-.04em] text-[#20231f] dark:text-[#f1efe8] sm:text-[29px]">
            Review tuition & pay securely
          </h1>
        </div>
        <span className="rounded-full border border-border-default bg-surface-raised px-3 py-1.5 text-[10px] font-semibold text-text-secondary">
          Payment · 30-minute window
        </span>
      </div>

      {/* Seat Held Card */}
      <div className="mb-7 overflow-hidden rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 dark:border-emerald-900/60 dark:bg-emerald-950/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" />
            <div>
              <p className="text-xs font-bold text-emerald-950 dark:text-emerald-200">
                Application received · seat temporarily reserved
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-emerald-900/80 dark:text-emerald-200/70">
                Your application is saved. Finish tuition checkout before the reservation expires to confirm enrollment.
              </p>
            </div>
          </div>

          {/* Countdown block */}
          <div className="shrink-0 rounded-xl bg-[#20231f] px-5 py-3 text-center text-white">
            <p className="text-[9px] font-bold uppercase tracking-wider text-white/60">
              Reservation expires in
            </p>
            <div className="brand mt-1 text-2xl font-bold tabular-nums text-white">
              {timeRemaining}
            </div>
            <p className="mt-0.5 text-[8px] text-white/50">
              Complete checkout to keep your place
            </p>
          </div>
        </div>
      </div>

      {/* Main Checkout Panel (Screen 10) */}
      <section className="panel rounded-2xl border border-border-default bg-surface-raised p-6 shadow-[0_1px_2px_rgba(0,0,0,.03)] sm:p-8">
        <div className="grid gap-7 lg:grid-cols-[1.15fr_.85fr]">
          {/* Left Column: Plan selector */}
          <div>
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#8e712d]">
              <LockKeyhole className="h-3.5 w-3.5" />
              <span>Secure payment handoff</span>
            </div>

            <h2 className="brand mt-3 text-lg font-bold text-[#20231f] dark:text-[#f1efe8]">
              Confirm your tuition plan
            </h2>
            <p className="muted mt-1 text-xs leading-5 text-text-secondary">
              Kybern calculates the amount from the selected course and payment plan. Your payment is processed safely by Paystack.
            </p>

            <div className="mt-5 space-y-3">
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#c39a3b] bg-[#f1ead7]/50 p-4 dark:border-[#ab8a3e] dark:bg-[#302b1d]/80">
                <input
                  type="radio"
                  name="payplan"
                  checked
                  readOnly
                  className="mt-1 h-4 w-4 text-[#c39a3b] focus:ring-[#c39a3b]"
                />
                <div>
                  <b className="block text-xs font-bold text-text-primary">
                    Initial instalment
                  </b>
                  <small className="mt-1 block text-[11px] text-text-secondary leading-snug">
                    Enables seat confirmation; the remaining schedule is shown after checkout.
                  </small>
                </div>
                <b className="ml-auto text-xs font-bold text-text-primary">
                  {amountDue}
                </b>
              </label>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border-default bg-surface-raised p-4 opacity-75 hover:border-text-muted/40">
                <input
                  type="radio"
                  name="payplan"
                  disabled
                  className="mt-1 h-4 w-4 text-[#c39a3b] focus:ring-[#c39a3b]"
                />
                <div>
                  <b className="block text-xs font-bold text-text-primary">
                    Pay full tuition
                  </b>
                  <small className="mt-1 block text-[11px] text-text-secondary leading-snug">
                    One single payment for the full programme tuition.
                  </small>
                </div>
                <b className="ml-auto text-xs font-bold text-text-muted">
                  {amountDue}
                </b>
              </label>
            </div>

            <p className="mt-4 flex items-center gap-1.5 text-[11px] text-text-muted">
              <MailX className="h-3.5 w-3.5 shrink-0" />
              <span>No email is sent for a temporary checkout hold.</span>
            </p>
          </div>

          {/* Right Column: Checkout Summary Sidebar */}
          <aside className="rounded-xl border border-border-default bg-surface-subtle/50 p-5">
            <h3 className="text-xs font-bold text-text-primary">
              Checkout summary
            </h3>

            <div className="mt-4 flex justify-between gap-3 text-xs text-text-secondary">
              <span>Course</span>
              <span className="text-right font-semibold text-text-primary">
                {courseName}
              </span>
            </div>

            <div className="mt-3 flex justify-between text-xs text-text-secondary">
              <span>Reservation</span>
              <span className="font-semibold text-amber-700 dark:text-amber-400">
                {timeRemaining} remaining
              </span>
            </div>

            <div className="my-4 border-t border-border-default" />

            <div className="flex justify-between text-sm font-bold text-text-primary">
              <span>Amount due now</span>
              <span>{amountDue}</span>
            </div>

            {isExpired ? (
              <button
                type="button"
                onClick={() => renewMutation.mutate(applicationId)}
                disabled={renewMutation.isPending}
                className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#c39a3b] px-4 text-xs font-bold text-[#20231f] shadow-xs hover:bg-[#d0a94e] active:scale-[.98]"
              >
                {renewMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Renewing hold...</span>
                  </>
                ) : (
                  <>
                    <span>Renew 30-min seat reservation</span>
                    <RefreshCw className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleProceedToCheckout}
                disabled={isRedirecting || !checkout?.authorizationUrl}
                className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#c39a3b] px-4 text-xs font-bold text-[#20231f] shadow-xs hover:bg-[#d0a94e] active:scale-[.98] disabled:opacity-60"
              >
                {isRedirecting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Opening Paystack...</span>
                  </>
                ) : (
                  <>
                    <span>Continue to Paystack</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            )}

            <p className="mt-3 text-center text-[10px] leading-4 text-text-muted">
              Do not close the checkout tab until Paystack returns you to Kybern.
            </p>
          </aside>
        </div>
      </section>
    </div>
  );
}

export default function PaymentPage() {
  return (
    <div className="min-h-[calc(100vh-14rem)] py-8">
      <React.Suspense
        fallback={
          <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
            <Loader2 className="h-8 w-8 animate-spin text-[#c39a3b]" />
            <p className="text-xs text-text-secondary">
              Loading payment workspace...
            </p>
          </div>
        }
      >
        <PaymentContent />
      </React.Suspense>
    </div>
  );
}
