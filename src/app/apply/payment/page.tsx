"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  initializeEnrollmentCheckout,
  renewApplicationReservation,
  getApplicationProgress,
} from "@/lib/api/academy";
import { formatCurrency } from "@/lib/format";
import { isAuthError } from "@/lib/errors";
import {
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowUpRight,
  PartyPopper,
  MailCheck,
  MailX,
  LockKeyhole,
  RefreshCw,
  ArrowRight,
} from "lucide-react";

function PaymentContent() {
  const searchParams = useSearchParams();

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
    () => null,
  );

  const storedCourseId = React.useSyncExternalStore(
    () => () => {},
    () =>
      typeof window !== "undefined"
        ? sessionStorage.getItem("kybern_course_id")
        : null,
    () => null,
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

  const [checkoutLinkError, setCheckoutLinkError] = React.useState("");
  const [isRedirecting, setIsRedirecting] = React.useState<boolean>(false);
  const [pollingEnded, setPollingEnded] = React.useState(false);
  React.useEffect(() => {
    const timer = window.setTimeout(() => setPollingEnded(true), 120000);
    return () => window.clearTimeout(timer);
  }, [applicationId, courseId]);
  const [timeRemaining, setTimeRemaining] = React.useState<string>("—");
  const [isExpiredTimer, setIsExpiredTimer] = React.useState<boolean>(false);

  const progressQuery = useQuery({
    queryKey: ["application-progress", courseId],
    queryFn: () => getApplicationProgress(courseId!),
    enabled: Boolean(courseId && applicationId),
    retry: false,
    refetchInterval: (query) => {
      const next = query.state.data?.data.nextAction;
      return !pollingEnded &&
        !query.state.error &&
        (isReturningFromProvider || next === "access_provisioning") &&
        next !== "enrolled" &&
        next !== "withdrawn"
        ? 3000
        : false;
    },
  });
  const progress = progressQuery.data?.data ?? null;
  const refetchProgress = progressQuery.refetch;
  const matches = progress?.application.id === applicationId;
  const canPay =
    matches &&
    progress?.nextAction === "payment_required" &&
    progress?.reservation?.status === "held";
  const checkoutQuery = useQuery({
    queryKey: ["checkout", applicationId],
    queryFn: () => initializeEnrollmentCheckout(applicationId!),
    enabled: Boolean(
      applicationId &&
      canPay &&
      !isReturningFromProvider &&
      !progressQuery.isError &&
      !isExpiredTimer,
    ),
    retry: false,
    refetchOnWindowFocus: false,
  });
  const checkout = checkoutQuery.data?.data ?? null;
  const refetchCheckout = checkoutQuery.refetch;
  const isCheckoutLoading = checkoutQuery.isLoading;

  // Renew reservation mutation
  const renewMutation = useMutation({
    mutationFn: (appId: string) => renewApplicationReservation(appId),
    onSuccess: () => {
      setIsExpiredTimer(false);

      if (courseId) {
        void refetchProgress();
      }
    },
  });

  // Countdown follows the reservation expiry returned by the server.
  React.useEffect(() => {
    if (!progress?.reservation?.expiresAt) {
      return;
    }

    const expiryTime = new Date(progress.reservation.expiresAt).getTime();
    const updateTimer = () => {
      const now = Date.now();
      const diff = expiryTime - now;

      if (diff <= 0) {
        setTimeRemaining("00:00");
        setIsExpiredTimer(true);
      } else {
        const minutes = Math.floor(diff / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeRemaining(
          `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`,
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
        if (applicationId)
          sessionStorage.setItem("kybern_application_id", applicationId);
        if (courseId) sessionStorage.setItem("kybern_course_id", courseId);
      }
      try {
        const target = new URL(checkout.authorizationUrl);
        if (target.protocol !== "https:") throw new Error();
        setIsRedirecting(true);
        window.location.assign(target.href);
      } catch {
        setIsRedirecting(false);
        setCheckoutLinkError(
          "The secure checkout link is unavailable. Please retry checkout.",
        );
      }
    }
  };

  const isEnrolled =
    matches &&
    progress?.nextAction === "enrolled" &&
    progress?.enrollment?.status === "active";

  // State 1: Missing application ID
  if (!applicationId || !courseId) {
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
              <button className="rounded-lg bg-action-primary px-5 py-2.5 text-xs font-bold text-action-primary-foreground hover:bg-action-primary-hover">
                Browse Cohort Tracks
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const panel = (title: string, copy: string, children: React.ReactNode) => (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <section className="rounded-panel border border-border-default bg-surface-raised p-8">
        <h1 className="text-2xl font-bold text-text-primary">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-text-secondary">{copy}</p>
        <div className="mt-6 space-y-4">{children}</div>
      </section>
    </main>
  );
  const linkStyle =
    "inline-flex min-h-11 items-center rounded-control border border-border-default px-4 text-sm font-semibold transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring";
  if (progressQuery.isPending || isCheckoutLoading)
    return panel(
      "Checking your application",
      "Loading your reservation and payment details.",
      <Loader2
        className="h-6 w-6 animate-spin text-action-primary"
        aria-label="Loading application"
      />,
    );
  if (progressQuery.isError)
    return panel(
      "We couldn’t check your application",
      "If you have already paid, don’t make another payment while we check your status.",
      <>
        <p role="alert" className="text-sm text-status-danger">
          {isAuthError(progressQuery.error)
            ? "Your secure application session expired."
            : "The status service is unavailable."}
        </p>
        {isAuthError(progressQuery.error) ? (
          <Link className={linkStyle} href="/apply">
            Request application access
          </Link>
        ) : (
          <button className={linkStyle} onClick={() => void refetchProgress()}>
            Check again
          </button>
        )}
      </>,
    );
  if (!matches)
    return panel(
      "Resume your saved application",
      "This payment link does not match your application. Reopen it before continuing.",
      <Link className={linkStyle} href="/apply">
        Resume application
      </Link>,
    );

  // State 3: Enrollment Complete / Activated (Screen 12)
  if (isEnrolled) {
    return (
      <div className="academy-admissions mx-auto max-w-4xl px-4 py-7 sm:px-7">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.14em] text-emerald-700">
              Confirmation · Enrollment Active
            </p>
            <h1 className="brand mt-1 text-[24px] font-bold tracking-[-.04em] text-text-primary sm:text-[29px]">
              You’re officially enrolled
            </h1>
          </div>
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[10px] font-semibold text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">
            Enrollment active
          </span>
        </div>

        <section className="panel mx-auto max-w-[1040px] rounded-2xl border border-border-default bg-surface-raised p-6 text-center shadow-[0_1px_2px_rgba(0,0,0,.03)] sm:p-9">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30">
            <PartyPopper className="h-6 w-6" aria-hidden="true" />
          </div>

          <p className="mt-5 text-[10px] font-bold uppercase tracking-[.14em] text-emerald-700">
            Payment confirmed · place secured
          </p>
          <h2 className="brand mt-2 text-xl font-bold tracking-tight text-text-primary">
            Welcome to your cohort.
          </h2>
          <p className="muted mx-auto mt-3 max-w-md text-xs leading-5 text-text-secondary">
            Your enrollment is active. Your confirmation email contains the next
            steps. Email delivery may take a few minutes.
          </p>

          <div className="mx-auto mt-6 max-w-md rounded-xl border border-border-default bg-surface-subtle/50 p-4 text-left">
            <div className="flex items-center gap-3">
              <MailCheck
                className="h-4 w-4 shrink-0 text-action-primary"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-semibold text-text-primary">
                  Check for “Enrollment confirmed”
                </p>
                <p className="mt-1 text-[11px] text-text-secondary">
                  If you’re new, the email includes your password setup link.
                  Existing learners can sign in with their current password.
                  <Link
                    href="/password-setup"
                    className="mt-2 block rounded-control font-semibold text-action-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                  >
                    Need a new setup link?
                  </Link>
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/login?redirect=%2Flearn">
              <button className="flex h-11 items-center justify-center gap-2 rounded-lg bg-action-primary px-6 text-xs font-bold text-action-primary-foreground shadow-xs hover:bg-action-primary-hover active:scale-[.98]">
                <span>Sign in to learner workspace</span>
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

  if (
    progress?.nextAction === "access_provisioning" ||
    isReturningFromProvider
  ) {
    const confirmed = progress?.nextAction === "access_provisioning";
    return panel(
      confirmed
        ? "Payment confirmed · preparing learner access"
        : pollingEnded
          ? "Confirmation is taking longer"
          : "Checking your payment",
      confirmed
        ? "Your payment is confirmed. We’re activating your enrollment; you don’t need to pay again."
        : "Returning from Paystack does not confirm payment. We’re waiting for the verified result. If you were charged, don’t pay again.",
      <>
        <p role="status" className="text-sm text-text-secondary">
          {pollingEnded
            ? "Automatic checks paused. Check again or return later."
            : "This page updates when your learner access is ready."}
        </p>
        <button
          className={linkStyle}
          disabled={progressQuery.isFetching}
          onClick={() => void refetchProgress()}
        >
          Check again
        </button>
        <Link className={linkStyle} href="/apply">
          Return to your application
        </Link>
      </>,
    );
  }
  if (progress?.nextAction === "renew_payment_window" || isExpiredTimer)
    return panel(
      "Reservation window ended",
      "Your application is saved. Check availability to reserve another seat. If you were charged, wait for confirmation before starting another checkout.",
      <>
        {renewMutation.isError && (
          <p role="alert" className="text-sm text-status-danger">
            The reservation could not be renewed. Review current availability
            from your application.
          </p>
        )}
        <button
          className={linkStyle}
          disabled={renewMutation.isPending}
          onClick={() => renewMutation.mutate(applicationId)}
        >
          {renewMutation.isPending
            ? "Checking availability…"
            : "Check availability and renew reservation"}
        </button>
      </>,
    );
  if (!canPay)
    return panel(
      progress?.nextAction === "withdrawn"
        ? "Application withdrawn"
        : "Review your application",
      "Complete or resume your application before continuing to payment.",
      <Link className={linkStyle} href="/apply">
        Review application
      </Link>,
    );
  if (checkoutQuery.isError)
    return panel(
      "Checkout is unavailable",
      "No payment has been made by this page. If you already paid, wait for confirmation before trying again.",
      <>
        <p role="alert" className="text-sm text-status-danger">
          {isAuthError(checkoutQuery.error)
            ? "Your application session expired."
            : "We couldn’t prepare checkout. Please try again."}
        </p>
        {isAuthError(checkoutQuery.error) ? (
          <Link className={linkStyle} href="/apply">
            Resume application
          </Link>
        ) : (
          <button className={linkStyle} onClick={() => void refetchCheckout()}>
            Retry checkout
          </button>
        )}
      </>,
    );

  // State 5: Seat Held & Tuition Checkout Handoff (Screens 09 & 10)
  const isExpired =
    isExpiredTimer || progress?.reservation?.status === "expired";
  const courseName = progress?.application?.courseId
    ? "Selected programme"
    : "Selected Course Track";
  const amountDue = checkout ? formatCurrency(checkout.amountMinor) : "₦—";

  return (
    <div className="academy-admissions mx-auto max-w-4xl px-4 py-7 sm:px-7">
      {/* Top Banner (Screen 09 Reserved Notice) */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[.14em] text-action-primary">
            Payment · Paystack Handoff
          </p>
          <h1 className="brand mt-1 text-[24px] font-bold tracking-[-.04em] text-text-primary sm:text-[29px]">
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
                Your application is saved. Finish tuition checkout before the
                reservation expires to confirm enrollment.
              </p>
            </div>
          </div>

          {/* Countdown block */}
          <div className="shrink-0 rounded-xl bg-text-primary px-5 py-3 text-center text-white">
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
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-action-primary">
              <LockKeyhole className="h-3.5 w-3.5" />
              <span>Secure payment handoff</span>
            </div>

            <h2 className="brand mt-3 text-lg font-bold text-text-primary">
              Confirm your tuition plan
            </h2>
            <p className="muted mt-1 text-xs leading-5 text-text-secondary">
              Kybern calculates the amount from the selected course and payment
              plan. Your payment is processed safely by Paystack.
            </p>

            <div className="mt-5 space-y-3">
              <div className="flex items-start gap-3 rounded-xl border border-border-default bg-surface-subtle p-4">
                <div>
                  <b className="block text-xs font-bold text-text-primary">
                    Amount due now
                  </b>
                  <small className="mt-1 block text-[11px] text-text-secondary leading-snug">
                    The amount follows your course’s payment terms. Any
                    remaining installments are shown in your learner billing
                    page.
                  </small>
                </div>
                <b className="ml-auto text-xs font-bold text-text-primary">
                  {amountDue}
                </b>
              </div>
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

            {checkoutLinkError && (
              <p role="alert" className="mt-3 text-sm text-status-danger">
                {checkoutLinkError}
              </p>
            )}
            {isExpired ? (
              <button
                type="button"
                onClick={() => renewMutation.mutate(applicationId)}
                disabled={renewMutation.isPending}
                className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-action-primary px-4 text-xs font-bold text-action-primary-foreground shadow-xs hover:bg-action-primary-hover active:scale-[.98]"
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
                className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-action-primary px-4 text-xs font-bold text-action-primary-foreground shadow-xs hover:bg-action-primary-hover active:scale-[.98] disabled:opacity-60"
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
              Do not close the checkout tab until Paystack returns you to
              Kybern.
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
            <Loader2 className="h-8 w-8 animate-spin text-action-primary" />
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
