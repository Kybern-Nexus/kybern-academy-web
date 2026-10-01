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
import { formatCurrency, formatDate } from "@/lib/format";
import { isAuthError, KybernApiError } from "@/lib/errors";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  CheckCircle2,
  AlertCircle,
  Loader2,
  Clock,
  ShieldCheck,
  CreditCard,
  RefreshCw,
  ExternalLink,
} from "lucide-react";

function PaymentContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const urlAppId = searchParams.get("applicationId");
  const urlCourseId = searchParams.get("courseId");
  const isReturningFromProvider =
    searchParams.has("reference") || searchParams.has("trxref");

  const [storedAppId, setStoredAppId] = React.useState<string | null>(null);
  const [storedCourseId, setStoredCourseId] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      if (urlAppId) {
        sessionStorage.setItem("kybern_application_id", urlAppId);
        setStoredAppId(urlAppId);
      } else {
        const saved = sessionStorage.getItem("kybern_application_id");
        if (saved) setStoredAppId(saved);
      }

      if (urlCourseId) {
        sessionStorage.setItem("kybern_course_id", urlCourseId);
        setStoredCourseId(urlCourseId);
      } else {
        const saved = sessionStorage.getItem("kybern_course_id");
        if (saved) setStoredCourseId(saved);
      }
    }
  }, [urlAppId, urlCourseId]);

  const applicationId = urlAppId || storedAppId;
  const courseId = urlCourseId || storedCourseId;

  const [isRedirecting, setIsRedirecting] = React.useState<boolean>(false);
  const [reconciling, setReconciling] = React.useState<boolean>(
    Boolean(isReturningFromProvider)
  );
  const [timeRemaining, setTimeRemaining] = React.useState<string | null>(null);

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
      void refetchCheckout();
      if (courseId) {
        void refetchProgress();
      }
    },
  });

  // Countdown timer for seat reservation
  React.useEffect(() => {
    if (!progress?.reservation?.expiresAt) return;

    const expiryTime = new Date(progress.reservation.expiresAt).getTime();

    const updateTimer = () => {
      const now = Date.now();
      const diff = expiryTime - now;

      if (diff <= 0) {
        setTimeRemaining("Expired");
      } else {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeRemaining(
          `${hours}h ${minutes.toString().padStart(2, "0")}m ${seconds
            .toString()
            .padStart(2, "0")}s`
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

  // State 1: Missing application ID
  if (!applicationId) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-card border border-border-default bg-surface-raised p-8">
          <AlertCircle className="mx-auto h-12 w-12 text-status-warning" />
          <h2 className="mt-4 text-xl font-bold text-text-primary">
            No Application Found
          </h2>
          <p className="mt-2 text-sm text-text-secondary leading-relaxed">
            Please start or resume an application from our catalogue.
          </p>
          <div className="mt-6">
            <Link href="/academy">
              <Button variant="primary" size="md">
                Browse Cohort Tracks
              </Button>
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
        <Loader2 className="h-8 w-8 animate-spin text-action-gold" />
        <p className="text-sm font-medium text-text-secondary">
          Initializing server-priced checkout...
        </p>
      </div>
    );
  }

  // State 3: Confirmed Enrollment (reconciliation verified)
  const isEnrolled =
    progress?.enrollment?.status === "active" ||
    progress?.enrollment?.status === "pending" ||
    progress?.reservation?.status === "confirmed";

  if (isEnrolled) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-card border border-status-success/40 bg-surface-raised p-8 text-center shadow-md space-y-6">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-status-success/15 text-status-success">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <div className="space-y-2">
            <StatusBadge status="success" size="md">
              Seat Confirmed
            </StatusBadge>
            <h1 className="text-2xl font-bold tracking-tight text-text-primary">
              Enrollment Confirmed &amp; Seat Secured
            </h1>
            <p className="text-sm text-text-secondary max-w-md mx-auto leading-relaxed">
              Your tuition payment was verified by Kybern Gateway. Your seat is officially
              guaranteed for this cohort.
            </p>
          </div>

          <div className="rounded-control border border-border-default bg-surface-base p-5 text-left space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-text-muted">Enrollment Status:</span>
              <span className="font-semibold text-status-success uppercase">
                {progress?.enrollment?.status || "Confirmed"}
              </span>
            </div>
            {progress?.enrollment?.activatedAt && (
              <div className="flex justify-between items-center text-xs">
                <span className="text-text-muted">Confirmed Date:</span>
                <span className="font-medium text-text-primary">
                  {formatDate(progress.enrollment.activatedAt)}
                </span>
              </div>
            )}
            <div className="flex justify-between items-center text-xs border-t border-border-default pt-2">
              <span className="text-text-muted">Next Steps:</span>
              <span className="font-medium text-text-primary">
                Onboarding briefing &amp; Discord lab access will be dispatched to your email.
              </span>
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/academy">
              <Button variant="secondary" size="md">
                Return to Academy Catalog
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // State 4: Reconciliation in progress
  if (reconciling) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-card border border-border-default bg-surface-raised p-8 space-y-4">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-action-gold" />
          <h2 className="text-xl font-bold text-text-primary">
            Verifying Payment Confirmation
          </h2>
          <p className="text-sm text-text-secondary leading-relaxed">
            We are confirming your transaction status with the Kybern billing service.
            This normally takes a few seconds.
          </p>
          <div className="pt-4 flex justify-center gap-3">
            <Button
              variant="quiet"
              size="sm"
              onClick={() => {
                void refetchProgress();
              }}
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Check status now
            </Button>
            <Button
              variant="quiet"
              size="sm"
              onClick={() => setReconciling(false)}
            >
              Back to invoice
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // State 5: Seat Expired
  const isExpired =
    timeRemaining === "Expired" ||
    progress?.reservation?.status === "expired" ||
    progress?.nextAction === "renew_payment_window";

  const errorMessage = checkoutError
    ? checkoutError instanceof KybernApiError
      ? checkoutError.message
      : "Error loading payment details"
    : renewMutation.error
    ? "Failed to renew seat reservation"
    : null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader
        title="Tuition Checkout & Seat Guarantee"
        description="Complete your enrollment payment via Paystack to secure your admission."
      />

      {errorMessage && (
        <div
          role="alert"
          className="mt-6 rounded-card border border-status-danger/30 bg-status-danger/10 p-4 text-sm text-status-danger flex items-start gap-3"
        >
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <p>{errorMessage}</p>
        </div>
      )}

      <div className="mt-8 rounded-card border border-border-default bg-surface-raised p-6 sm:p-8 shadow-xs space-y-6">
        {/* Seat Hold Status Banner */}
        <div
          className={`rounded-control border p-4 flex items-center justify-between ${
            isExpired
              ? "border-status-danger/40 bg-status-danger/10 text-status-danger"
              : "border-action-gold/30 bg-action-gold/5 text-text-primary"
          }`}
        >
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 shrink-0 text-action-gold" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                Reserved Seat Hold
              </p>
              <p className="text-sm font-bold">
                {isExpired ? "Seat reservation expired" : "Seat held exclusively for you"}
              </p>
            </div>
          </div>

          <div className="text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
              Remaining
            </p>
            <p className="font-mono text-sm font-bold text-action-gold">
              {timeRemaining || "24h 00m"}
            </p>
          </div>
        </div>

        {/* Pricing Summary (Derived Authoritatively by Gateway) */}
        <div className="space-y-4 pt-2">
          <h2 className="text-base font-bold text-text-primary">Tuition Invoice Summary</h2>

          <div className="rounded-control border border-border-default bg-surface-base p-5 space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-text-secondary">Amount Payable:</span>
              <span className="font-mono text-xl font-bold text-text-primary">
                {checkout ? formatCurrency(checkout.amountMinor) : "₦0"}
              </span>
            </div>

            <div className="flex justify-between items-center text-xs text-text-muted border-t border-border-default pt-2">
              <span>Currency:</span>
              <span className="font-semibold text-text-primary">
                {checkout?.currency || "NGN"}
              </span>
            </div>

            <div className="flex justify-between items-center text-xs text-text-muted">
              <span>Payment Gateway:</span>
              <span className="font-semibold text-text-primary">
                Paystack (Cards, Bank Transfer, USSD)
              </span>
            </div>

            <div className="flex justify-between items-center text-xs text-text-muted">
              <span>Idempotent Transaction ID:</span>
              <span className="font-mono text-text-secondary truncate max-w-[200px]">
                {checkout?.transactionId || "tx_pending"}
              </span>
            </div>
          </div>
        </div>

        {/* Security & Refund Guarantee */}
        <div className="rounded-control border border-border-default bg-surface-base p-4 flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-status-success shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-xs font-semibold text-text-primary">
              Authoritative Gateway Pricing
            </p>
            <p className="text-xs text-text-secondary leading-relaxed">
              All tuition amounts are calculated securely by the Kybern API Gateway.
              No payment amounts can be tampered with or modified by browser scripts.
            </p>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-4 border-t border-border-default flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link href="/academy">
            <Button variant="quiet" size="md">
              Cancel &amp; Return
            </Button>
          </Link>

          {isExpired ? (
            <Button
              variant="primary"
              size="lg"
              onClick={() => renewMutation.mutate(applicationId)}
              disabled={renewMutation.isPending}
            >
              {renewMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Renewing Seat Hold...
                </>
              ) : (
                <>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Renew Seat Hold &amp; Pay
                </>
              )}
            </Button>
          ) : (
            <Button
              variant="primary"
              size="lg"
              onClick={handleProceedToCheckout}
              disabled={isRedirecting || !checkout?.authorizationUrl}
            >
              {isRedirecting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Redirecting to Paystack...
                </>
              ) : (
                <>
                  <CreditCard className="mr-2 h-4 w-4" />
                  Proceed to Paystack Checkout
                  <ExternalLink className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PaymentPage() {
  return (
    <div className="min-h-[calc(100vh-14rem)] py-8">
      <React.Suspense
        fallback={
          <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
            <Loader2 className="h-8 w-8 animate-spin text-action-gold" />
            <p className="text-sm text-text-secondary">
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
