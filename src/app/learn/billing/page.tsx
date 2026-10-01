"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import {
  listMyEnrollments,
  getEnrollmentBilling,
  initializeInstallmentCheckout,
  type LearnerEnrollment,
  type EnrollmentBilling,
  type EnrollmentInstallment,
  type BillingReceipt,
} from "@/lib/api/academy";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  CreditCard,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Receipt,
  Printer,
  ShieldCheck,
  Calendar,
  Lock,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/format";

export default function LearnerBillingPage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [selectedEnrollmentId, setSelectedEnrollmentId] = useState<string | null>(null);
  const [selectedReceipt, setSelectedReceipt] = useState<BillingReceipt | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // 1. Fetch learner's enrollments
  const {
    data: enrollmentsData,
    isLoading: isEnrollmentsLoading,
    error: enrollmentsError,
  } = useQuery({
    queryKey: ["my-enrollments"],
    queryFn: listMyEnrollments,
  });

  const enrollments: LearnerEnrollment[] = enrollmentsData?.data?.enrollments || [];
  const activeEnrollment =
    enrollments.find((e) => e.id === selectedEnrollmentId) || enrollments[0];

  // 2. Fetch billing details for active enrollment
  const currentEnrollmentId = activeEnrollment?.id;

  const {
    data: billingData,
    isLoading: isBillingLoading,
    error: billingError,
    refetch: refetchBilling,
  } = useQuery({
    queryKey: ["enrollment", currentEnrollmentId, "billing"],
    queryFn: () => getEnrollmentBilling(currentEnrollmentId!),
    enabled: Boolean(currentEnrollmentId),
  });

  const billing: EnrollmentBilling | undefined = billingData?.data;

  // 3. Mutation for next installment payment
  const checkoutMutation = useMutation({
    mutationFn: (enrollmentId: string) => initializeInstallmentCheckout(enrollmentId),
    onSuccess: (data) => {
      if (data?.data?.authorizationUrl) {
        window.location.href = data.data.authorizationUrl;
      }
    },
    onError: (err: unknown) => {
      const message =
        err instanceof Error ? err.message : "Failed to initialize installment checkout";
      setActionError(message);
    },
  });

  const handlePayInstallment = () => {
    if (!currentEnrollmentId) return;
    setActionError(null);
    checkoutMutation.mutate(currentEnrollmentId);
  };

  // Helper for installment status badge
  const renderInstallmentBadge = (status: EnrollmentInstallment["status"]) => {
    switch (status) {
      case "paid":
        return <StatusBadge status="success" size="sm">PAID</StatusBadge>;
      case "due":
        return <StatusBadge status="warning" size="sm">DUE NOW</StatusBadge>;
      case "overdue":
        return <StatusBadge status="danger" size="sm">OVERDUE</StatusBadge>;
      case "scheduled":
      default:
        return <StatusBadge status="neutral" size="sm">SCHEDULED</StatusBadge>;
    }
  };

  // Helper for billing overall status badge
  const renderOverallBadge = (status?: EnrollmentBilling["status"]) => {
    switch (status) {
      case "paid":
        return <StatusBadge status="success">TUITION FULLY PAID</StatusBadge>;
      case "partially_paid":
        return <StatusBadge status="warning">PARTIALLY PAID</StatusBadge>;
      case "cancelled":
        return <StatusBadge status="danger">CANCELLED</StatusBadge>;
      case "pending":
      default:
        return <StatusBadge status="neutral">PENDING PAYMENT</StatusBadge>;
    }
  };

  if (isAuthLoading || isEnrollmentsLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 bg-surface-raised rounded animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-surface-raised rounded-panel animate-pulse" />
          ))}
        </div>
        <div className="h-64 bg-surface-raised rounded-panel animate-pulse" />
      </div>
    );
  }

  if (enrollmentsError || (enrollments.length === 0 && !isEnrollmentsLoading)) {
    return (
      <div className="rounded-panel border border-border-default bg-surface-raised p-8 text-center space-y-4 max-w-xl mx-auto my-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-surface-subtle text-action-primary">
          <CreditCard className="h-7 w-7" />
        </div>
        <h3 className="text-xl font-bold text-text-primary">No Active Enrollments</h3>
        <p className="text-sm text-text-secondary leading-relaxed">
          You are not currently enrolled in any active cohorts. Apply for admission or check back once your application has been verified.
        </p>
        <div className="pt-2">
          <Link href="/apply">
            <Button variant="primary">Explore Programs</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-default pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono text-text-muted">
            <Link href="/learn" className="hover:text-text-primary transition-colors">
              Learner Workspace
            </Link>
            <span>/</span>
            <span className="text-text-primary">Tuition & Billing</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            Tuition & Billing
          </h1>
          <p className="text-sm text-text-secondary max-w-2xl">
            Track your tuition obligations, upcoming installment deadlines, and verified receipts.
          </p>
        </div>

        {/* Cohort Selector (if multiple enrollments exist) */}
        {enrollments.length > 1 && (
          <div className="flex items-center gap-2">
            <label htmlFor="cohort-select" className="text-xs text-text-secondary font-medium">
              Cohort:
            </label>
            <select
              id="cohort-select"
              value={currentEnrollmentId}
              onChange={(e) => setSelectedEnrollmentId(e.target.value)}
              className="rounded-button border border-border-default bg-surface-raised px-3 py-1.5 text-xs text-text-primary focus:border-action-primary focus:outline-none"
            >
              {enrollments.map((enr) => (
                <option key={enr.id} value={enr.id}>
                  {enr.course?.name || "Applied Engineering"} ({enr.cohort?.name || "Active Cohort"})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Action Error Banner */}
      {actionError && (
        <div
          role="alert"
          className="rounded-panel border border-border-danger/30 bg-surface-danger/10 p-4 text-xs text-text-danger flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{actionError}</span>
          </div>
          <button
            onClick={() => setActionError(null)}
            className="text-text-muted hover:text-text-danger underline font-medium ml-4"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Billing Data State Handling */}
      {isBillingLoading ? (
        <div className="space-y-4">
          <div className="h-32 bg-surface-raised rounded-panel animate-pulse" />
          <div className="h-64 bg-surface-raised rounded-panel animate-pulse" />
        </div>
      ) : billingError || !billing ? (
        <div className="rounded-panel border border-border-default bg-surface-raised p-6 text-center space-y-3">
          <AlertTriangle className="h-6 w-6 text-text-warning mx-auto" />
          <p className="text-sm text-text-secondary">
            Could not retrieve billing record for this enrollment.
          </p>
          <Button variant="secondary" size="sm" onClick={() => refetchBilling()}>
            Retry
          </Button>
        </div>
      ) : (
        <>
          {/* Payment Lock Warning Banner */}
          {billing.paymentLocked && (
            <div className="rounded-panel border border-border-warning/40 bg-surface-warning/10 p-4 text-xs text-text-warning flex items-center gap-3">
              <Lock className="h-5 w-5 shrink-0" />
              <div>
                <p className="font-semibold">Payment Locked for Verification</p>
                <p className="text-text-secondary mt-0.5">
                  A transaction for this enrollment is currently being verified by Paystack webhook processing. Checkout is temporarily locked.
                </p>
              </div>
            </div>
          )}

          {/* Overview KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* 1. Total Tuition */}
            <div className="rounded-panel border border-border-default bg-surface-raised p-5 space-y-2 shadow-xs">
              <div className="flex items-center justify-between text-xs font-mono text-text-muted">
                <span>TOTAL TUITION</span>
                <ShieldCheck className="h-4 w-4 text-action-primary" />
              </div>
              <p className="text-2xl font-bold tracking-tight text-text-primary">
                {formatCurrency(billing.amountDueMinor, billing.currency)}
              </p>
              <p className="text-[11px] text-text-secondary">
                Authoritative program fee
              </p>
            </div>

            {/* 2. Paid to Date */}
            <div className="rounded-panel border border-border-default bg-surface-raised p-5 space-y-2 shadow-xs">
              <div className="flex items-center justify-between text-xs font-mono text-text-muted">
                <span>PAID TO DATE</span>
                <CheckCircle2 className="h-4 w-4 text-text-success" />
              </div>
              <p className="text-2xl font-bold tracking-tight text-text-success">
                {formatCurrency(billing.allocatedAmountMinor, billing.currency)}
              </p>
              <p className="text-[11px] text-text-secondary">
                Verified settlements
              </p>
            </div>

            {/* 3. Outstanding Balance */}
            <div className="rounded-panel border border-border-default bg-surface-raised p-5 space-y-2 shadow-xs">
              <div className="flex items-center justify-between text-xs font-mono text-text-muted">
                <span>REMAINING BALANCE</span>
                <Clock className="h-4 w-4 text-text-warning" />
              </div>
              <p className="text-2xl font-bold tracking-tight text-text-primary">
                {formatCurrency(billing.remainingAmountMinor, billing.currency)}
              </p>
              <p className="text-[11px] text-text-secondary">
                {billing.remainingAmountMinor > 0 ? "Pending future payments" : "Fully settled"}
              </p>
            </div>

            {/* 4. Enrollment Billing Status */}
            <div className="rounded-panel border border-border-default bg-surface-raised p-5 space-y-3 shadow-xs flex flex-col justify-between">
              <div className="text-xs font-mono text-text-muted">
                <span>BILLING STATUS</span>
              </div>
              <div>{renderOverallBadge(billing.status)}</div>
              {billing.remainingAmountMinor > 0 && !billing.paymentLocked && (
                <Button
                  variant="primary"
                  size="sm"
                  className="w-full gap-2 text-xs"
                  onClick={handlePayInstallment}
                  disabled={checkoutMutation.isPending}
                >
                  <CreditCard className="h-3.5 w-3.5" />
                  {checkoutMutation.isPending ? "Connecting..." : "Pay Next Installment"}
                </Button>
              )}
            </div>
          </div>

          {/* Installment Plan Schedule */}
          {billing.installmentPlan && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-text-primary">
                    Installment Payment Schedule
                  </h2>
                  <p className="text-xs text-text-secondary">
                    {billing.installmentPlan.count}-part installment structure with {billing.installmentPlan.graceDays}-day grace period.
                  </p>
                </div>
              </div>

              <div className="rounded-panel border border-border-default bg-surface-raised overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-border-default bg-surface-subtle/50 font-mono text-text-muted">
                      <tr>
                        <th className="py-3 px-4 font-medium">#</th>
                        <th className="py-3 px-4 font-medium">AMOUNT DUE</th>
                        <th className="py-3 px-4 font-medium">CUMULATIVE TARGET</th>
                        <th className="py-3 px-4 font-medium">DUE DATE</th>
                        <th className="py-3 px-4 font-medium">DATE PAID</th>
                        <th className="py-3 px-4 font-medium">STATUS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-default/60">
                      {billing.installmentPlan.installments.map((inst) => (
                        <tr
                          key={inst.id || inst.sequence}
                          className="hover:bg-surface-subtle/30 transition-colors"
                        >
                          <td className="py-3 px-4 font-mono font-semibold text-text-primary">
                            Part {inst.sequence}
                          </td>
                          <td className="py-3 px-4 font-mono text-text-primary">
                            {formatCurrency(inst.amountDueMinor, billing.currency)}
                          </td>
                          <td className="py-3 px-4 font-mono text-text-secondary">
                            {formatCurrency(inst.cumulativeDueMinor, billing.currency)}
                          </td>
                          <td className="py-3 px-4 text-text-secondary">
                            {inst.dueAt ? formatDate(inst.dueAt) : "At Registration"}
                          </td>
                          <td className="py-3 px-4 text-text-secondary">
                            {inst.paidAt ? (
                              <span className="text-text-success flex items-center gap-1 font-mono">
                                <CheckCircle2 className="h-3 w-3" />
                                {formatDate(inst.paidAt)}
                              </span>
                            ) : (
                              "—"
                            )}
                          </td>
                          <td className="py-3 px-4">
                            {renderInstallmentBadge(inst.status)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Receipts & Proof of Payment */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-text-primary">
                  Payment Receipts & Invoices
                </h2>
                <p className="text-xs text-text-secondary">
                  Official Kybern Academy verified payment receipts with immutable transaction references.
                </p>
              </div>
            </div>

            {billing.receipts && billing.receipts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {billing.receipts.map((rcp) => (
                  <div
                    key={rcp.id}
                    className="rounded-panel border border-border-default bg-surface-raised p-5 space-y-4 shadow-xs hover:border-action-primary/40 transition-all flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-action-primary">
                          <Receipt className="h-3.5 w-3.5" />
                          {rcp.number}
                        </span>
                        <StatusBadge status="success" size="sm">SETTLED</StatusBadge>
                      </div>
                      <p className="text-xl font-bold tracking-tight text-text-primary">
                        {formatCurrency(rcp.amountMinor, rcp.currency)}
                      </p>
                      <div className="flex items-center gap-1.5 text-xs text-text-muted">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>Issued {formatDate(rcp.issuedAt, "MMM d, yyyy")}</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-border-default/60">
                      <Button
                        variant="secondary"
                        size="sm"
                        className="w-full gap-2 text-xs"
                        onClick={() => setSelectedReceipt(rcp)}
                      >
                        <Printer className="h-3.5 w-3.5" />
                        View / Print Receipt
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-panel border border-dashed border-border-default bg-surface-raised/50 p-8 text-center space-y-2">
                <Receipt className="h-6 w-6 text-text-muted mx-auto" />
                <p className="text-xs text-text-secondary font-medium">
                  No payment receipts on file yet.
                </p>
                <p className="text-[11px] text-text-muted max-w-sm mx-auto">
                  Receipts are automatically generated when an installment is settled and verified.
                </p>
              </div>
            )}
          </div>
        </>
      )}

      {/* Printable Receipt Dialog */}
      <Dialog
        open={Boolean(selectedReceipt)}
        onOpenChange={(open) => {
          if (!open) setSelectedReceipt(null);
        }}
      >
        <DialogContent className="sm:max-w-md bg-surface-raised">
          {selectedReceipt && (
            <div className="space-y-6 print:space-y-4">
              <DialogHeader>
                <div className="flex items-center justify-between border-b border-border-default pb-4">
                  <div>
                    <span className="text-[10px] font-mono tracking-widest text-action-primary font-bold uppercase">
                      KYBERN ACADEMY
                    </span>
                    <DialogTitle className="text-lg font-bold text-text-primary mt-0.5">
                      Official Tuition Receipt
                    </DialogTitle>
                  </div>
                  <StatusBadge status="success" size="sm">VERIFIED</StatusBadge>
                </div>
                <DialogDescription className="sr-only">
                  Receipt details for receipt #{selectedReceipt.number}
                </DialogDescription>
              </DialogHeader>

              {/* Receipt Body */}
              <div className="space-y-4 rounded-panel bg-surface-subtle p-4 border border-border-default/80 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-text-muted">Receipt Number</span>
                  <span className="font-mono font-bold text-text-primary">
                    {selectedReceipt.number}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-text-muted">Date of Payment</span>
                  <span className="text-text-primary">
                    {formatDate(selectedReceipt.issuedAt, "PPP p")}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-text-muted">Student Account</span>
                  <span className="text-text-primary font-medium">
                    {user?.email || "Enrolled Learner"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-text-muted">Program</span>
                  <span className="text-text-primary font-medium">
                    {activeEnrollment?.course?.name || "Applied Engineering"}
                  </span>
                </div>
                <div className="pt-3 border-t border-border-default flex justify-between items-center">
                  <span className="text-sm font-semibold text-text-primary">Amount Paid</span>
                  <span className="text-lg font-mono font-bold text-text-success">
                    {formatCurrency(selectedReceipt.amountMinor, selectedReceipt.currency)}
                  </span>
                </div>
              </div>

              <p className="text-[11px] text-text-muted leading-relaxed text-center">
                This receipt certifies official settlement towards tuition. Retain this record for your financial records.
              </p>

              <DialogFooter className="gap-2 sm:gap-0 print:hidden">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setSelectedReceipt(null)}
                >
                  Close
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  className="gap-2"
                  onClick={() => window.print()}
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print / Save as PDF
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
