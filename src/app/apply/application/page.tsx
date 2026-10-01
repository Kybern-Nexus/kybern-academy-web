"use client";

import * as React from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  startOrResumeApplication,
  saveApplicationDraft,
  submitApplicationForPayment,
  listOpenCohorts,
  listOpenCohortCourses,
  type ApplicationProfileInput,
} from "@/lib/api/academy";
import { isAuthError, KybernApiError } from "@/lib/errors";
import { formatCurrency } from "@/lib/format";
import { PageHeader } from "@/components/ui/page-header";
import { Field, Label, Input, Textarea, Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { ApplicationStepper, type StepItem } from "@/components/academy/application-stepper";
import {
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Clock,
  Sparkles,
  Laptop,
} from "lucide-react";

const STEPS: StepItem[] = [
  { id: 1, name: "Personal Info", description: "Identity & contacts" },
  { id: 2, name: "Engineering Background", description: "Role, experience & hardware" },
  { id: 3, name: "Goals & Plan", description: "Commitment & tuition plan" },
];

interface ApplicationFormProps {
  applicationId: string;
  initialProfile?: ApplicationProfileInput;
  initialPaymentPlan?: "full" | "installments";
  onSubmitted: (applicationId: string) => void;
  supportsInstallments?: boolean;
}

function ApplicationForm({
  applicationId,
  initialProfile,
  initialPaymentPlan = "full",
  onSubmitted,
  supportsInstallments = true,
}: ApplicationFormProps) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = React.useState<ApplicationProfileInput>({
    firstName: initialProfile?.firstName || "",
    lastName: initialProfile?.lastName || "",
    phone: initialProfile?.phone || "",
    currentRole: initialProfile?.currentRole || "",
    learningGoal: initialProfile?.learningGoal || "",
    experienceLevel:
      initialProfile?.experienceLevel || "Mid-level Engineer (3-5 yrs)",
    hasLaptop: initialProfile?.hasLaptop ?? true,
  });

  const [paymentPlan, setPaymentPlan] = React.useState<"full" | "installments">(
    supportsInstallments && initialPaymentPlan === "installments"
      ? "installments"
      : "full"
  );
  const [currentStep, setCurrentStep] = React.useState<number>(1);
  const [stepErrors, setStepErrors] = React.useState<Record<string, string>>({});
  const [submissionError, setSubmissionError] = React.useState<string | null>(
    null
  );

  // Draft autosave mutation
  const draftMutation = useMutation({
    mutationFn: (updated: ApplicationProfileInput) =>
      saveApplicationDraft(applicationId, updated),
  });

  const debouncedSave = React.useRef<NodeJS.Timeout | null>(null);
  const savingRef = React.useRef(false);
  const pendingUpdateRef = React.useRef<ApplicationProfileInput | null>(null);

  const saveLatestDraft = React.useCallback(
    async (data: ApplicationProfileInput) => {
      if (savingRef.current) {
        pendingUpdateRef.current = data;
        return;
      }
      savingRef.current = true;
      try {
        await draftMutation.mutateAsync(data);
      } catch (err) {
        if (err instanceof KybernApiError && err.status === 409) {
          // If server reports 409 Conflict, application state advanced or changed.
          // Invalidate to synchronize application progress immediately.
          void queryClient.invalidateQueries({ queryKey: ["application-start"] });
        }
      } finally {
        savingRef.current = false;
        if (pendingUpdateRef.current) {
          const next = pendingUpdateRef.current;
          pendingUpdateRef.current = null;
          void saveLatestDraft(next);
        }
      }
    },
    [draftMutation, queryClient]
  );

  const handleFieldChange = <K extends keyof ApplicationProfileInput>(
    field: K,
    value: ApplicationProfileInput[K]
  ) => {
    const updated = { ...formData, [field]: value };
    setFormData(updated);
    setStepErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });

    if (debouncedSave.current) {
      clearTimeout(debouncedSave.current);
    }
    debouncedSave.current = setTimeout(() => {
      void saveLatestDraft(updated);
    }, 800);
  };

  // Submit mutation
  const submitMutation = useMutation({
    mutationFn: async () => {
      if (debouncedSave.current) {
        clearTimeout(debouncedSave.current);
        debouncedSave.current = null;
      }
      try {
        await saveApplicationDraft(applicationId, formData);
      } catch (err) {
        if (err instanceof KybernApiError && err.status === 409) {
          // Application might already be submitted or in payment_pending.
          // Proceed with submitApplicationForPayment which returns existing submission safely.
          console.warn("Draft save conflict before submit; proceeding with submit check", err);
        } else {
          throw err;
        }
      }
      return submitApplicationForPayment(applicationId, paymentPlan);
    },
    onSuccess: (res) => {
      onSubmitted(res.data.application.id);
    },
    onError: (err) => {
      if (err instanceof KybernApiError) {
        if (err.status === 409) {
          void queryClient.invalidateQueries({ queryKey: ["application-start"] });
        }
        setSubmissionError(err.message || "Failed to submit application.");
      } else {
        setSubmissionError("Network error submitting application. Please retry.");
      }
    },
  });

  const validateStep1 = (): boolean => {
    const errors: Record<string, string> = {};
    if (!formData.firstName.trim()) errors.firstName = "First name is required.";
    if (!formData.lastName.trim()) errors.lastName = "Last name is required.";
    if (!formData.phone.trim()) errors.phone = "Phone number is required.";
    setStepErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const errors: Record<string, string> = {};
    if (!formData.currentRole.trim()) errors.currentRole = "Current role is required.";
    if (!formData.experienceLevel) errors.experienceLevel = "Please select your experience level.";
    if (formData.hasLaptop === null) errors.hasLaptop = "Please confirm your hardware access.";
    setStepErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep3 = (): boolean => {
    const errors: Record<string, string> = {};
    if (!formData.learningGoal.trim() || formData.learningGoal.length < 20) {
      errors.learningGoal = "Please share your learning goals (minimum 20 characters).";
    }
    setStepErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    if (currentStep === 1 && validateStep1()) {
      setCurrentStep(2);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (currentStep === 2 && validateStep2()) {
      setCurrentStep(3);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmissionError(null);
    if (!validateStep1() || !validateStep2() || !validateStep3()) {
      return;
    }
    submitMutation.mutate();
  };

  const autosaveStatus = draftMutation.isPending
    ? "saving"
    : draftMutation.isSuccess
    ? "saved"
    : draftMutation.isError
    ? "error"
    : "idle";

  return (
    <div>
      {/* Header and status banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border-default">
        <div>
          <div className="flex items-center gap-2">
            <StatusBadge status="brand" size="sm">
              Admissions Draft
            </StatusBadge>
            {autosaveStatus === "saving" && (
              <span className="flex items-center gap-1.5 text-xs text-text-muted">
                <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                Autosaving...
              </span>
            )}
            {autosaveStatus === "saved" && (
              <span className="flex items-center gap-1 text-xs text-status-success">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Draft saved
              </span>
            )}
            {autosaveStatus === "error" && (
              <span className="flex items-center gap-1 text-xs text-status-danger">
                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Autosave failed
              </span>
            )}
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-text-primary">
            Kybern Academy Application
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/academy">
            <Button variant="quiet" size="sm">
              View Catalog
            </Button>
          </Link>
        </div>
      </div>

      {submissionError && (
        <div
          role="alert"
          className="mt-6 rounded-card border border-status-danger/30 bg-status-danger/10 p-4 text-sm text-status-danger flex items-start gap-3"
        >
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <p>{submissionError}</p>
        </div>
      )}

      {/* Stepper */}
      <div className="mt-8">
        <ApplicationStepper
          steps={STEPS}
          currentStep={currentStep}
          onStepClick={(id) => setCurrentStep(id)}
        />
      </div>

      {/* Form Steps */}
      <form onSubmit={handleSubmit} className="mt-8" noValidate>
        <div className="rounded-card border border-border-default bg-surface-raised p-6 sm:p-8 shadow-xs">
          {/* STEP 1: Personal Details */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-text-primary">
                  Personal Information
                </h2>
                <p className="text-xs text-text-secondary">
                  Provide your official details for identity verification and cohort communications.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field
                  id="firstName"
                  required
                  error={stepErrors.firstName}
                  hint="As displayed on your official identification"
                >
                  <Label>First Name</Label>
                  <Input
                    value={formData.firstName}
                    onChange={(e) => handleFieldChange("firstName", e.target.value)}
                    placeholder="Ada"
                    autoComplete="given-name"
                  />
                </Field>

                <Field
                  id="lastName"
                  required
                  error={stepErrors.lastName}
                  hint="Family name"
                >
                  <Label>Last Name</Label>
                  <Input
                    value={formData.lastName}
                    onChange={(e) => handleFieldChange("lastName", e.target.value)}
                    placeholder="Lovelace"
                    autoComplete="family-name"
                  />
                </Field>
              </div>

              <Field
                id="phone"
                required
                error={stepErrors.phone}
                hint="WhatsApp & SMS notifications for class schedules (e.g. +234 801 234 5678)"
              >
                <Label>Phone Number</Label>
                <Input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleFieldChange("phone", e.target.value)}
                  placeholder="+234 800 000 0000"
                  autoComplete="tel"
                />
              </Field>

              <div className="pt-4 border-t border-border-default flex justify-end">
                <Button type="button" variant="primary" size="md" onClick={handleNext}>
                  Next: Engineering Background
                  <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 2: Engineering Background */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-text-primary">
                  Engineering Background
                </h2>
                <p className="text-xs text-text-secondary">
                  Help us understand your technical experience to tailor lab cohorts.
                </p>
              </div>

              <Field
                id="currentRole"
                required
                error={stepErrors.currentRole}
                hint="e.g., Software Engineer, DevOps Engineer, Site Reliability Engineer"
              >
                <Label>Current Role / Profession</Label>
                <Input
                  value={formData.currentRole}
                  onChange={(e) => handleFieldChange("currentRole", e.target.value)}
                  placeholder="Senior Software Engineer"
                />
              </Field>

              <Field
                id="experienceLevel"
                required
                error={stepErrors.experienceLevel}
                hint="Your general experience in software systems or infrastructure"
              >
                <Label>Experience Level</Label>
                <Select
                  value={formData.experienceLevel}
                  onChange={(e) => handleFieldChange("experienceLevel", e.target.value)}
                >
                  <option value="Entry / Junior (1-2 yrs)">Entry / Junior (1-2 yrs)</option>
                  <option value="Mid-level Engineer (3-5 yrs)">Mid-level Engineer (3-5 yrs)</option>
                  <option value="Senior Engineer (5-8 yrs)">Senior Engineer (5-8 yrs)</option>
                  <option value="Staff / Principal Engineer (8+ yrs)">Staff / Principal Engineer (8+ yrs)</option>
                </Select>
              </Field>

              <div className="rounded-control border border-border-default bg-surface-base p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <Laptop className="h-5 w-5 text-action-gold shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-text-primary">
                      Lab Hardware Readiness
                    </p>
                    <p className="text-xs text-text-secondary leading-relaxed">
                      Kybern hands-on labs require a modern laptop with root/admin access,
                      VT-x/AMD-V virtualization support, and minimum 16GB RAM for running
                      local Kubernetes clusters and fault-injection environments.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-6 pt-2">
                  <label className="flex items-center gap-2 text-sm text-text-primary cursor-pointer">
                    <input
                      type="radio"
                      name="hasLaptop"
                      checked={formData.hasLaptop === true}
                      onChange={() => handleFieldChange("hasLaptop", true)}
                      className="h-4 w-4 text-action-gold focus:ring-action-gold"
                    />
                    <span>Yes, I have required hardware</span>
                  </label>
                  <label className="flex items-center gap-2 text-sm text-text-primary cursor-pointer">
                    <input
                      type="radio"
                      name="hasLaptop"
                      checked={formData.hasLaptop === false}
                      onChange={() => handleFieldChange("hasLaptop", false)}
                      className="h-4 w-4 text-action-gold focus:ring-action-gold"
                    />
                    <span>No, I need guidance</span>
                  </label>
                </div>
                {stepErrors.hasLaptop && (
                  <p className="text-xs text-status-danger">{stepErrors.hasLaptop}</p>
                )}
              </div>

              <div className="pt-4 border-t border-border-default flex items-center justify-between">
                <Button type="button" variant="secondary" size="md" onClick={handleBack}>
                  <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
                  Back
                </Button>
                <Button type="button" variant="primary" size="md" onClick={handleNext}>
                  Next: Goals & Commitment
                  <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 3: Goals & Tuition Plan */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-text-primary">
                  Learning Goals & Tuition Plan
                </h2>
                <p className="text-xs text-text-secondary">
                  Share what you aim to master and choose your preferred enrollment plan.
                </p>
              </div>

              <Field
                id="learningGoal"
                required
                error={stepErrors.learningGoal}
                hint="Describe the technical problems you want to solve, architectural skills you want to gain, or certification/career transitions."
              >
                <Label>What are your goals for this cohort?</Label>
                <Textarea
                  rows={4}
                  value={formData.learningGoal}
                  onChange={(e) => handleFieldChange("learningGoal", e.target.value)}
                  placeholder="I want to design high-throughput distributed systems that handle regional failures..."
                />
              </Field>

              <div className="space-y-3 pt-2">
                <Label>Select Preferred Tuition Structure</Label>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setPaymentPlan("full")}
                    className={`rounded-card border p-4 text-left transition-all ${
                      paymentPlan === "full"
                        ? "border-action-gold bg-action-gold/5 shadow-xs"
                        : "border-border-default bg-surface-base hover:border-text-muted/40"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-text-primary">
                        Pay in Full
                      </span>
                      {paymentPlan === "full" && (
                        <CheckCircle2 className="h-4 w-4 text-action-gold" />
                      )}
                    </div>
                    <p className="mt-1 text-xs text-text-secondary">
                      One single payment. Unlocks immediate guaranteed seat confirmation.
                    </p>
                  </button>

                  <button
                    type="button"
                    disabled={!supportsInstallments}
                    onClick={() => {
                      if (supportsInstallments) {
                        setPaymentPlan("installments");
                      }
                    }}
                    className={`rounded-card border p-4 text-left transition-all ${
                      !supportsInstallments
                        ? "opacity-60 cursor-not-allowed border-border-default bg-surface-subtle"
                        : paymentPlan === "installments"
                        ? "border-action-gold bg-action-gold/5 shadow-xs"
                        : "border-border-default bg-surface-base hover:border-text-muted/40"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-text-primary">
                        Flexible Installments
                      </span>
                      {!supportsInstallments ? (
                        <StatusBadge status="neutral" size="sm">
                          Not available
                        </StatusBadge>
                      ) : paymentPlan === "installments" ? (
                        <CheckCircle2 className="h-4 w-4 text-action-gold" />
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs text-text-secondary">
                      {!supportsInstallments
                        ? "This track requires full tuition payment at enrollment."
                        : "Initial installment holds your seat; remaining installments due per course schedule."}
                    </p>
                  </button>
                </div>
              </div>

              <div className="rounded-control border border-border-default bg-surface-base p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-text-muted uppercase tracking-wider">
                  <Clock className="h-4 w-4 text-action-gold" />
                  Seat Hold Notice
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Submitting this application holds a reserved seat in this cohort for 24 hours.
                  Your reservation is confirmed upon receipt of tuition checkout via Paystack.
                </p>
              </div>

              {submissionError && (
                <div
                  role="alert"
                  className="rounded-card border border-status-danger/30 bg-status-danger/10 p-4 text-sm text-status-danger flex items-start gap-3"
                >
                  <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                  <p>{submissionError}</p>
                </div>
              )}

              <div className="pt-4 border-t border-border-default flex items-center justify-between">
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={handleBack}
                  disabled={submitMutation.isPending}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
                  Back
                </Button>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={submitMutation.isPending}
                >
                  {submitMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Holding Seat Reservation...
                    </>
                  ) : (
                    <>
                      Submit Application & Hold Seat
                      <Sparkles className="ml-2 h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}

function ApplicationContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const urlCohortId = searchParams.get("cohortId");
  const urlCourseId = searchParams.get("courseId");

  const [userSelectedCohortId, setUserSelectedCohortId] = React.useState<string>("");
  const [userSelectedCourseId, setUserSelectedCourseId] = React.useState<string>("");

  // Fetch open cohorts if cohort or course is missing in URL
  const {
    data: cohortsData,
    isLoading: isCohortsLoading,
    error: cohortsError,
    refetch: refetchCohorts,
  } = useQuery({
    queryKey: ["open-cohorts"],
    queryFn: () => listOpenCohorts(),
    enabled: !urlCohortId || !urlCourseId,
  });

  const cohorts = cohortsData?.data ?? [];
  const activeCohortId = urlCohortId || userSelectedCohortId || cohorts[0]?.id || "";

  // Fetch courses when cohort is selected
  const { data: coursesData, isLoading: isCoursesLoading } = useQuery({
    queryKey: ["open-cohort-courses", activeCohortId],
    queryFn: () => listOpenCohortCourses(activeCohortId),
    enabled: Boolean(activeCohortId),
  });

  const courses = coursesData?.data ?? [];
  const effectiveCourseId = urlCourseId || userSelectedCourseId || courses[0]?.id || "";

  // Main application query
  const {
    data: progressData,
    isLoading: isAppLoading,
    error: appError,
  } = useQuery({
    queryKey: ["application-start", activeCohortId, effectiveCourseId],
    queryFn: () => startOrResumeApplication(activeCohortId, effectiveCourseId),
    enabled: Boolean(activeCohortId && effectiveCourseId && (urlCohortId || urlCourseId)),
    retry: false,
  });

  const progress = progressData?.data ?? null;

  const appStatus = progress?.application?.status;
  const isSeatConfirmedOrEnrolled =
    appStatus === "seat_confirmed" ||
    progress?.nextAction === "enrolled" ||
    progress?.nextAction === "access_provisioning" ||
    progress?.enrollment?.status === "active" ||
    progress?.enrollment?.status === "pending" ||
    progress?.reservation?.status === "confirmed";

  const isPaymentPending =
    appStatus === "payment_pending" ||
    progress?.reservation?.status === "held" ||
    progress?.nextAction === "payment_required";

  const isExpired =
    appStatus === "expired" ||
    progress?.nextAction === "renew_payment_window";

  const isWithdrawn =
    appStatus === "withdrawn" ||
    progress?.nextAction === "withdrawn";

  // Redirect to payment if reservation already held
  React.useEffect(() => {
    if (progress && isPaymentPending) {
      router.push(
        `/apply/payment?applicationId=${progress.application.id}&courseId=${progress.application.courseId}`
      );
    }
  }, [progress, isPaymentPending, router]);

  const isSessionError =
    appError &&
    (isAuthError(appError) ||
      (appError instanceof KybernApiError &&
        (appError.code === "CSRF_VALIDATION_FAILED" ||
          appError.status === 401 ||
          appError.status === 403)));

  // State 1: Unauthenticated
  if (isSessionError) {
    const returnParams = new URLSearchParams();
    if (activeCohortId) returnParams.set("cohortId", activeCohortId);
    if (effectiveCourseId) returnParams.set("courseId", effectiveCourseId);

    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="rounded-card border border-border-default bg-surface-raised p-8 text-center shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-action-gold/10 text-action-gold">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-text-primary">
            Admissions Authentication Required
          </h2>
          <p className="mt-2 text-sm text-text-secondary leading-relaxed">
            To view or continue your application workspace, please request a secure
            single-use access link with your email address.
          </p>
          <div className="mt-6 flex justify-center">
            <Link href={`/apply?${returnParams.toString()}`}>
              <Button variant="primary" size="md">
                Enter email to access application
                <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // State 2: Cohort / Course selection when not provided in URL
  if (!urlCohortId || !urlCourseId) {
    if (!progress && !isAppLoading) {
      return (
        <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
          <PageHeader
            title="Select Cohort & Course"
            description="Choose the engineering track you wish to apply for."
          />
          <div className="mt-8 rounded-card border border-border-default bg-surface-raised p-6 sm:p-8 shadow-xs space-y-6">
            {cohortsError ? (
              <div className="space-y-4 text-center py-4">
                <p className="text-sm text-status-danger">
                  Failed to load available cohorts from the gateway. Please ensure the API is running.
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    void refetchCohorts();
                  }}
                >
                  Retry Loading
                </Button>
              </div>
            ) : (
              <>
                <Field id="cohort-select">
                  <Label>Upcoming Open Cohort</Label>
                  <Select
                    value={activeCohortId}
                    disabled={isCohortsLoading || cohorts.length === 0}
                    onChange={(e) => {
                      setUserSelectedCohortId(e.target.value);
                      setUserSelectedCourseId("");
                    }}
                  >
                    {isCohortsLoading && (
                      <option value="">Loading open cohorts...</option>
                    )}
                    {!isCohortsLoading && cohorts.length === 0 && (
                      <option value="">No open cohorts accepting applications</option>
                    )}
                    {cohorts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.code})
                      </option>
                    ))}
                  </Select>
                </Field>

                <Field id="course-select">
                  <Label>Course Track</Label>
                  <Select
                    value={effectiveCourseId}
                    disabled={
                      isCoursesLoading ||
                      !activeCohortId ||
                      courses.length === 0
                    }
                    onChange={(e) => setUserSelectedCourseId(e.target.value)}
                  >
                    {isCoursesLoading && (
                      <option value="">Loading courses...</option>
                    )}
                    {!isCoursesLoading && courses.length === 0 && (
                      <option value="">
                        {activeCohortId
                          ? "No courses available in this cohort"
                          : "Select a cohort first"}
                      </option>
                    )}
                    {courses.map((crs) => (
                      <option key={crs.id} value={crs.id}>
                        {crs.name} — {formatCurrency(crs.tuitionAmountMinor)}
                      </option>
                    ))}
                  </Select>
                </Field>

                <Button
                  variant="primary"
                  size="lg"
                  className="w-full"
                  disabled={
                    !activeCohortId ||
                    !effectiveCourseId ||
                    isCohortsLoading ||
                    isCoursesLoading
                  }
                  onClick={() => {
                    if (activeCohortId && effectiveCourseId) {
                      router.push(
                        `/apply/application?cohortId=${encodeURIComponent(
                          activeCohortId
                        )}&courseId=${encodeURIComponent(effectiveCourseId)}`
                      );
                    }
                  }}
                >
                  Start Application
                  <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                </Button>
              </>
            )}
          </div>
        </div>
      );
    }
  }

  // State 3: Loading
  if (isAppLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="h-8 w-8 animate-spin text-action-gold" />
        <p className="text-sm font-medium text-text-secondary">
          Loading your application workspace...
        </p>
      </div>
    );
  }

  // State 4: Error loading application
  if (appError) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="rounded-card border border-status-danger/30 bg-surface-raised p-8 text-center shadow-xs">
          <AlertCircle className="mx-auto h-12 w-12 text-status-danger" />
          <h2 className="mt-4 text-xl font-bold text-text-primary">
            Unable to Open Application
          </h2>
          <p className="mt-2 text-sm text-text-secondary leading-relaxed">
            {appError instanceof KybernApiError
              ? appError.message
              : "A network error occurred while connecting to admissions."}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/apply">
              <Button variant="primary" size="md">
                Request fresh link
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!progress) {
    return null;
  }

  if (isSeatConfirmedOrEnrolled) {
    const selectedCourse = courses.find(
      (c) => c.id === progress.application.courseId
    );
    const selectedCohort = cohorts.find(
      (c) => c.id === progress.application.cohortId
    );

    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-card border border-status-success/40 bg-surface-raised p-8 text-center shadow-md space-y-6">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-status-success/15 text-status-success">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <div>
            <StatusBadge status="brand" size="sm">
              {progress.enrollment?.status === "active"
                ? "Enrollment Active"
                : "Seat Confirmed"}
            </StatusBadge>
            <h2 className="mt-3 text-2xl font-bold text-text-primary">
              Your Seat is Guaranteed!
            </h2>
            <p className="mt-2 text-sm text-text-secondary leading-relaxed max-w-lg mx-auto">
              You are officially registered for{" "}
              <strong className="text-text-primary">
                {selectedCourse?.name || "your course"}
              </strong>
              {selectedCohort?.name ? ` in ${selectedCohort.name}` : ""}. Your tuition
              and application have been verified.
            </p>
          </div>

          <div className="rounded-control border border-border-default bg-surface-base p-4 text-left space-y-2 text-xs text-text-secondary">
            <div className="flex justify-between">
              <span className="font-medium text-text-muted">Application ID:</span>
              <span className="font-mono text-text-primary">{progress.application.id}</span>
            </div>
            {progress.enrollment?.id && (
              <div className="flex justify-between">
                <span className="font-medium text-text-muted">Enrollment ID:</span>
                <span className="font-mono text-text-primary">{progress.enrollment.id}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="font-medium text-text-muted">Status:</span>
              <span className="font-semibold text-status-success capitalize">
                {progress.enrollment?.status === "active"
                  ? "Active Learner"
                  : "Access Provisioning"}
              </span>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href={`/apply/payment?applicationId=${progress.application.id}&courseId=${progress.application.courseId}`}
            >
              <Button variant="secondary" size="md">
                View Tuition & Receipt Details
              </Button>
            </Link>
            <Link href="/academy">
              <Button variant="primary" size="md">
                Return to Academy Catalog
                <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (isPaymentPending) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="rounded-card border border-border-default bg-surface-raised p-8 text-center shadow-xs space-y-6">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-action-gold/15 text-action-gold">
            <Clock className="h-7 w-7" />
          </div>

          <div>
            <StatusBadge status="neutral" size="sm">
              Application Submitted
            </StatusBadge>
            <h2 className="mt-3 text-xl font-bold text-text-primary">
              Your Seat Reservation is Held
            </h2>
            <p className="mt-2 text-sm text-text-secondary leading-relaxed">
              Your application has been received and your seat is reserved for 24 hours.
              Please complete tuition checkout to confirm your enrollment.
            </p>
          </div>

          <div className="flex justify-center">
            <Link
              href={`/apply/payment?applicationId=${progress.application.id}&courseId=${progress.application.courseId}`}
            >
              <Button variant="primary" size="lg">
                Proceed to Tuition Checkout
                <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (isExpired) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="rounded-card border border-status-warning/40 bg-surface-raised p-8 text-center shadow-xs space-y-6">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-status-warning/15 text-status-warning">
            <Clock className="h-7 w-7" />
          </div>

          <div>
            <StatusBadge status="neutral" size="sm">
              Reservation Expired
            </StatusBadge>
            <h2 className="mt-3 text-xl font-bold text-text-primary">
              Seat Reservation Expired
            </h2>
            <p className="mt-2 text-sm text-text-secondary leading-relaxed">
              Your previous 24-hour seat hold has expired. You can renew your seat reservation
              to continue to payment and lock in your spot.
            </p>
          </div>

          <div className="flex justify-center">
            <Link
              href={`/apply/payment?applicationId=${progress.application.id}&courseId=${progress.application.courseId}`}
            >
              <Button variant="primary" size="lg">
                Renew Seat Reservation & Pay
                <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (isWithdrawn) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="rounded-card border border-border-default bg-surface-raised p-8 text-center shadow-xs space-y-6">
          <AlertCircle className="mx-auto h-12 w-12 text-text-muted" />
          <div>
            <h2 className="text-xl font-bold text-text-primary">
              Application Withdrawn
            </h2>
            <p className="mt-2 text-sm text-text-secondary leading-relaxed">
              This application has been withdrawn. You can explore available cohorts in our catalog.
            </p>
          </div>
          <div className="flex justify-center">
            <Link href="/academy">
              <Button variant="primary" size="md">
                Browse Academy Catalog
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const selectedCourse = courses.find(
    (c) => c.id === progress.application.courseId
  );
  const supportsInstallments = Boolean(selectedCourse?.installmentTerms);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <ApplicationForm
        key={progress.application.id}
        applicationId={progress.application.id}
        initialProfile={progress.profile}
        initialPaymentPlan={progress.application.paymentPlan}
        supportsInstallments={supportsInstallments}
        onSubmitted={(appId) =>
          router.push(
            `/apply/payment?applicationId=${appId}&courseId=${progress.application.courseId}`
          )
        }
      />
    </div>
  );
}

export default function ApplicationPage() {
  return (
    <div className="min-h-[calc(100vh-14rem)] py-8">
      <React.Suspense
        fallback={
          <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
            <Loader2 className="h-8 w-8 animate-spin text-action-gold" />
            <p className="text-sm text-text-secondary">
              Preparing your admissions environment...
            </p>
          </div>
        }
      >
        <ApplicationContent />
      </React.Suspense>
    </div>
  );
}
