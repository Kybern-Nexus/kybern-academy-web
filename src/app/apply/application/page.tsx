"use client";
import { canApplyToCourse } from "@/lib/course-admissions";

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
import {
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  ShieldCheck,
  Clock,
  Cloud,
  BadgeCheck,
  Circle,
  Info,
} from "lucide-react";

interface ApplicationFormProps {
  applicationId: string;
  courseName?: string;
  cohortName?: string;
  initialProfile?: ApplicationProfileInput;
  initialPaymentPlan?: "full" | "installments";
  onSubmitted: (applicationId: string) => void;
  supportsInstallments?: boolean;
}

function ApplicationForm({
  applicationId,
  courseName = "Selected programme",
  cohortName = "Selected cohort",
  initialProfile,
  initialPaymentPlan = "installments",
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
      : "full",
  );
  // Step 1: Profile, Step 2: Experience, Step 3: Goals & Tuition, Step 4: Review
  const [currentStep, setCurrentStep] = React.useState<number>(1);
  const [stepErrors, setStepErrors] = React.useState<Record<string, string>>(
    {},
  );
  const [submissionError, setSubmissionError] = React.useState<string | null>(
    null,
  );

  // Draft autosave mutation
  const draftMutation = useMutation({
    mutationFn: (updated: ApplicationProfileInput) =>
      saveApplicationDraft(applicationId, updated),
  });

  const debouncedSave = React.useRef<NodeJS.Timeout | null>(null);
  const savingRef = React.useRef(false);
  const pendingUpdateRef = React.useRef<ApplicationProfileInput | null>(null);

  const saveLatestDraft = async (data: ApplicationProfileInput) => {
    if (savingRef.current) {
      pendingUpdateRef.current = data;
      return;
    }
    savingRef.current = true;
    try {
      await draftMutation.mutateAsync(data);
    } catch (err) {
      if (err instanceof KybernApiError && err.status === 409) {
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
  };

  const handleFieldChange = <K extends keyof ApplicationProfileInput>(
    field: K,
    value: ApplicationProfileInput[K],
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
    }, 600);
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
        if (!(err instanceof KybernApiError && err.status === 409)) {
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
          void queryClient.invalidateQueries({
            queryKey: ["application-start"],
          });
        }
        setSubmissionError(err.message || "Failed to submit application.");
      } else {
        setSubmissionError(
          "Network error submitting application. Please retry.",
        );
      }
    },
  });

  const validateStep1 = (): boolean => {
    const errors: Record<string, string> = {};
    if (!formData.firstName.trim())
      errors.firstName = "First name is required.";
    if (!formData.lastName.trim()) errors.lastName = "Last name is required.";
    if (!formData.phone.trim()) errors.phone = "Phone number is required.";
    setStepErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const errors: Record<string, string> = {};
    if (!formData.currentRole.trim())
      errors.currentRole = "Current role is required.";
    if (!formData.experienceLevel)
      errors.experienceLevel = "Please select your experience level.";
    if (formData.hasLaptop === null)
      errors.hasLaptop = "Please confirm your hardware access.";
    setStepErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep3 = (): boolean => {
    const errors: Record<string, string> = {};
    if ((formData.learningGoal || "").length > 2000) {
      errors.learningGoal =
        "Please keep your goals to 2,000 characters or fewer.";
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
    } else if (currentStep === 3 && validateStep3()) {
      setCurrentStep(4);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmissionError(null);
    if (!validateStep1() || !validateStep2() || !validateStep3()) {
      return;
    }
    submitMutation.mutate();
  };

  const titles: Record<number, string> = {
    1: "A little about you",
    2: "Your experience & setup",
    3: "Your goals & tuition plan",
    4: "Review your application",
  };

  const badges: Record<number, string> = {
    1: "Application · Profile",
    2: "Application · Experience",
    3: "Application · Final step",
    4: "Application · Ready to submit",
  };

  return (
    <div className="academy-admissions mx-auto max-w-[840px]">
      {/* Top Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#9a792d]">
            {currentStep === 4 ? "Application Review" : "Application Journey"}
          </p>
          <h1 className="brand mt-1 text-[24px] font-bold tracking-[-.04em] text-[#20231f] dark:text-[#f1efe8] sm:text-[29px]">
            {titles[currentStep]}
          </h1>
        </div>
        <span className="rounded-full border border-border-default bg-surface-raised px-3 py-1.5 text-[10px] font-semibold text-text-secondary">
          {badges[currentStep]}
        </span>
      </div>

      {/* Main Panel */}
      <section className="panel rounded-2xl border border-border-default bg-surface-raised p-6 shadow-[0_1px_2px_rgba(0,0,0,.03)] sm:p-8">
        {/* Top Progress bar (Steps 1 to 3) */}
        {currentStep <= 3 && (
          <div className="mb-8">
            <div className="mb-3 flex items-center justify-between text-[11px] text-text-muted">
              <span>Application progress</span>
              <span className="font-semibold text-text-secondary">
                Step {currentStep} of 3
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {[
                { name: "Profile", step: 1 },
                { name: "Experience", step: 2 },
                { name: "Goals & tuition", step: 3 },
              ].map(({ name, step }) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => {
                    if (step < currentStep) {
                      setCurrentStep(step);
                    }
                  }}
                  disabled={step > currentStep}
                  className="text-left disabled:cursor-not-allowed"
                >
                  <div
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      step <= currentStep ? "bg-[#c39a3b]" : "bg-surface-subtle"
                    }`}
                  />
                  <span
                    className={`mt-2 block text-[11px] transition-colors ${
                      step === currentStep
                        ? "font-bold text-[#20231f] dark:text-[#f1efe8]"
                        : step < currentStep
                          ? "font-medium text-text-secondary hover:text-text-primary"
                          : "text-text-muted"
                    }`}
                  >
                    {step}. {name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 1: Profile (form-1) */}
        {currentStep === 1 && (
          <div>
            <div className="mb-6">
              <h2 className="brand text-lg font-bold text-[#20231f] dark:text-[#f1efe8]">
                First, your details
              </h2>
              <p className="muted mt-1 text-xs text-text-secondary">
                We’ll use these to personalise your application and contact you
                about your admission.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-text-primary">
                First name
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) =>
                    handleFieldChange("firstName", e.target.value)
                  }
                  placeholder="Ada"
                  className="mt-2 h-10 w-full rounded-lg border border-border-default bg-surface-raised px-3 text-xs font-normal text-text-primary outline-none focus:border-[#c39a3b] focus:ring-2 focus:ring-[#c39a3b]/20"
                />
                {stepErrors.firstName && (
                  <span className="mt-1 block text-[11px] text-status-danger">
                    {stepErrors.firstName}
                  </span>
                )}
              </label>

              <label className="block text-xs font-semibold text-text-primary">
                Last name
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) =>
                    handleFieldChange("lastName", e.target.value)
                  }
                  placeholder="Lovelace"
                  className="mt-2 h-10 w-full rounded-lg border border-border-default bg-surface-raised px-3 text-xs font-normal text-text-primary outline-none focus:border-[#c39a3b] focus:ring-2 focus:ring-[#c39a3b]/20"
                />
                {stepErrors.lastName && (
                  <span className="mt-1 block text-[11px] text-status-danger">
                    {stepErrors.lastName}
                  </span>
                )}
              </label>

              <label className="block text-xs font-semibold text-text-primary">
                Phone number
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleFieldChange("phone", e.target.value)}
                  placeholder="+234 800 000 0000"
                  className="mt-2 h-10 w-full rounded-lg border border-border-default bg-surface-raised px-3 text-xs font-normal text-text-primary outline-none focus:border-[#c39a3b] focus:ring-2 focus:ring-[#c39a3b]/20"
                />
                {stepErrors.phone && (
                  <span className="mt-1 block text-[11px] text-status-danger">
                    {stepErrors.phone}
                  </span>
                )}
              </label>

              <label className="block text-xs font-semibold text-text-primary">
                Selected Programme
                <div className="mt-2 flex h-10 w-full items-center rounded-lg border border-border-default bg-surface-subtle/50 px-3 text-xs font-medium text-text-primary">
                  {courseName}
                </div>
              </label>
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-border-default pt-5">
              <span className="flex items-center gap-1.5 text-xs text-status-success font-medium">
                {draftMutation.isPending ? (
                  <>
                    <Loader2
                      className="h-3.5 w-3.5 animate-spin text-[#c39a3b]"
                      aria-hidden="true"
                    />
                    <span>Autosaving draft...</span>
                  </>
                ) : (
                  <>
                    <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Draft saved just now</span>
                  </>
                )}
              </span>

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#c39a3b] px-5 text-xs font-bold text-[#20231f] shadow-xs transition-all hover:bg-[#d0a94e] active:scale-[.98]"
              >
                <span>Continue to experience</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Experience (form-2) */}
        {currentStep === 2 && (
          <div>
            <div className="mb-6">
              <h2 className="brand text-lg font-bold text-[#20231f] dark:text-[#f1efe8]">
                Help us understand your starting point
              </h2>
              <p className="muted mt-1 text-xs text-text-secondary">
                There’s no “right” background. Your answers help us support you
                well.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-text-primary">
                Current role or profession
                <input
                  type="text"
                  value={formData.currentRole}
                  onChange={(e) =>
                    handleFieldChange("currentRole", e.target.value)
                  }
                  placeholder="e.g. Software developer, DevOps engineer"
                  className="mt-2 h-10 w-full rounded-lg border border-border-default bg-surface-raised px-3 text-xs font-normal text-text-primary outline-none focus:border-[#c39a3b] focus:ring-2 focus:ring-[#c39a3b]/20"
                />
                {stepErrors.currentRole && (
                  <span className="mt-1 block text-[11px] text-status-danger">
                    {stepErrors.currentRole}
                  </span>
                )}
              </label>

              <label className="block text-xs font-semibold text-text-primary">
                Experience level
                <select
                  value={formData.experienceLevel}
                  onChange={(e) =>
                    handleFieldChange("experienceLevel", e.target.value)
                  }
                  className="mt-2 h-10 w-full rounded-lg border border-border-default bg-surface-raised px-3 text-xs font-normal text-text-primary outline-none focus:border-[#c39a3b] focus:ring-2 focus:ring-[#c39a3b]/20"
                >
                  <option value="New to the field">New to the field</option>
                  <option value="Some experience (1–3 years)">
                    Some experience (1–3 years)
                  </option>
                  <option value="Mid-level Engineer (3-5 yrs)">
                    Mid-level Engineer (3–5 years)
                  </option>
                  <option value="Senior Engineer (5-8 yrs)">
                    Senior Engineer (5–8 years)
                  </option>
                  <option value="Staff / Principal Engineer (8+ yrs)">
                    Staff / Principal Engineer (8+ years)
                  </option>
                </select>
              </label>
            </div>

            <fieldset className="mt-6">
              <legend className="text-xs font-semibold text-text-primary">
                Do you have access to a laptop suitable for coursework?
              </legend>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label
                  onClick={() => handleFieldChange("hasLaptop", true)}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-xs font-medium transition-all ${
                    formData.hasLaptop === true
                      ? "border-[#c39a3b] bg-[#f1ead7]/60 text-text-primary dark:bg-[#302b1d] dark:border-[#ab8a3e]"
                      : "border-border-default bg-surface-raised text-text-secondary hover:bg-surface-subtle/50"
                  }`}
                >
                  <input
                    type="radio"
                    name="laptop"
                    checked={formData.hasLaptop === true}
                    onChange={() => handleFieldChange("hasLaptop", true)}
                    className="h-4 w-4 text-[#c39a3b] focus:ring-[#c39a3b]"
                  />
                  <span>Yes, I have regular access</span>
                </label>

                <label
                  onClick={() => handleFieldChange("hasLaptop", false)}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-xs font-medium transition-all ${
                    formData.hasLaptop === false
                      ? "border-[#c39a3b] bg-[#f1ead7]/60 text-text-primary dark:bg-[#302b1d] dark:border-[#ab8a3e]"
                      : "border-border-default bg-surface-raised text-text-secondary hover:bg-surface-subtle/50"
                  }`}
                >
                  <input
                    type="radio"
                    name="laptop"
                    checked={formData.hasLaptop === false}
                    onChange={() => handleFieldChange("hasLaptop", false)}
                    className="h-4 w-4 text-[#c39a3b] focus:ring-[#c39a3b]"
                  />
                  <span>Not yet</span>
                </label>
              </div>
              <p className="mt-2 text-[11px] text-text-muted">
                This won’t automatically disqualify you. We’ll share the course
                requirements and support options.
              </p>
            </fieldset>

            <div className="mt-8 flex items-center justify-between border-t border-border-default pt-5">
              <button
                type="button"
                onClick={handleBack}
                className="text-xs font-semibold text-text-secondary hover:text-text-primary"
              >
                ← Back
              </button>

              <span className="flex items-center gap-1.5 text-xs text-status-success font-medium">
                <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Draft saved</span>
              </span>

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#c39a3b] px-5 text-xs font-bold text-[#20231f] shadow-xs transition-all hover:bg-[#d0a94e] active:scale-[.98]"
              >
                <span>Continue to goals</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Goals & Tuition (form-3) */}
        {currentStep === 3 && (
          <div>
            <div className="mb-6">
              <h2 className="brand text-lg font-bold text-[#20231f] dark:text-[#f1efe8]">
                What do you want to make possible?
              </h2>
              <p className="muted mt-1 text-xs text-text-secondary">
                Tell us what brings you to this programme and what you’d like to
                do with what you learn.
              </p>
            </div>

            <label className="block text-xs font-semibold text-text-primary">
              Your goals{" "}
              <span className="font-normal text-text-muted">(optional)</span>
              <textarea
                rows={4}
                maxLength={2000}
                value={formData.learningGoal}
                onChange={(e) =>
                  handleFieldChange("learningGoal", e.target.value)
                }
                placeholder="What would you like to learn? What kind of work are you hoping to do?"
                className="mt-2 w-full rounded-lg border border-border-default bg-surface-raised p-3 text-xs font-normal text-text-primary outline-none focus:border-[#c39a3b] focus:ring-2 focus:ring-[#c39a3b]/20"
              />
              {stepErrors.learningGoal && (
                <span className="mt-1 block text-[11px] text-status-danger">
                  {stepErrors.learningGoal}
                </span>
              )}
            </label>

            <fieldset className="mt-6">
              <legend className="text-xs font-semibold text-text-primary">
                Choose a tuition structure
              </legend>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPaymentPlan("full")}
                  className={`rounded-xl border p-4 text-left transition-all ${
                    paymentPlan === "full"
                      ? "border-[#c39a3b] bg-[#f1ead7]/60 dark:bg-[#302b1d] dark:border-[#ab8a3e]"
                      : "border-border-default bg-surface-raised hover:border-text-muted/40"
                  }`}
                >
                  <span className="flex items-center justify-between text-xs font-bold text-text-primary">
                    <span>Pay in full</span>
                    {paymentPlan === "full" ? (
                      <CheckCircle2 className="h-4 w-4 text-[#9a792d]" />
                    ) : (
                      <Circle className="h-4 w-4 text-text-muted" />
                    )}
                  </span>
                  <span className="mt-1.5 block text-[11px] text-text-secondary">
                    One payment. Total confirmed from the live course catalogue.
                  </span>
                </button>

                <button
                  type="button"
                  disabled={!supportsInstallments}
                  onClick={() => {
                    if (supportsInstallments) {
                      setPaymentPlan("installments");
                    }
                  }}
                  className={`rounded-xl border p-4 text-left transition-all ${
                    !supportsInstallments
                      ? "opacity-60 cursor-not-allowed border-border-default bg-surface-subtle"
                      : paymentPlan === "installments"
                        ? "border-[#c39a3b] bg-[#f1ead7]/60 dark:bg-[#302b1d] dark:border-[#ab8a3e]"
                        : "border-border-default bg-surface-raised hover:border-text-muted/40"
                  }`}
                >
                  <span className="flex items-center justify-between text-xs font-bold text-text-primary">
                    <span>Pay by instalments</span>
                    {paymentPlan === "installments" ? (
                      <CheckCircle2 className="h-4 w-4 text-[#9a792d]" />
                    ) : (
                      <Circle className="h-4 w-4 text-text-muted" />
                    )}
                  </span>
                  <span className="mt-1.5 block text-[11px] text-text-secondary">
                    Initial payment reserves your seat; remaining dates follow
                    the cohort schedule.
                  </span>
                </button>
              </div>

              <p className="mt-3 flex items-start gap-2 text-[11px] leading-4 text-text-muted">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9a792d]" />
                <span>
                  Final amounts and eligible payment plans are calculated by
                  Kybern from the selected course. No card details are collected
                  in this form.
                </span>
              </p>
            </fieldset>

            <div className="mt-8 flex items-center justify-between border-t border-border-default pt-5">
              <button
                type="button"
                onClick={handleBack}
                className="text-xs font-semibold text-text-secondary hover:text-text-primary"
              >
                ← Back
              </button>

              <span className="flex items-center gap-1.5 text-xs text-status-success font-medium">
                <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
                <span>All changes saved</span>
              </span>

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#c39a3b] px-5 text-xs font-bold text-[#20231f] shadow-xs transition-all hover:bg-[#d0a94e] active:scale-[.98]"
              >
                <span>Review application</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: Review & Submit (review) */}
        {currentStep === 4 && (
          <form onSubmit={handleFinalSubmit}>
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-transparent dark:border-[#ab8a3e]/40 bg-[#f6f3e9] dark:bg-[#302b1d] p-4">
              <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#98772f] dark:text-[#c39a3b]" />
              <div>
                <p className="text-xs font-bold text-[#20231f] dark:text-[#f1efe8]">
                  Everything look right?
                </p>
                <p className="mt-1 text-[11px] leading-4 text-[#5f615a] dark:text-[#c8c6bc]">
                  You can edit any section before you submit. Submitting starts
                  a 30-minute seat hold while you complete checkout.
                </p>
              </div>
            </div>

            <div className="divide-y divide-border-default">
              {/* Review section 1: Programme */}
              <section className="flex items-start justify-between gap-4 py-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                    Programme
                  </p>
                  <p className="mt-1 text-sm font-semibold text-text-primary">
                    {courseName}
                  </p>
                  <p className="mt-0.5 text-xs text-text-secondary">
                    {cohortName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="text-xs font-semibold text-[#8e712d] hover:text-[#b48b32] underline underline-offset-2"
                >
                  Edit
                </button>
              </section>

              {/* Review section 2: Applicant */}
              <section className="flex items-start justify-between gap-4 py-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                    Applicant
                  </p>
                  <p className="mt-1 text-sm font-semibold text-text-primary">
                    {formData.firstName} {formData.lastName}
                  </p>
                  <p className="mt-0.5 text-xs text-text-secondary">
                    {formData.phone}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="text-xs font-semibold text-[#8e712d] hover:text-[#b48b32] underline underline-offset-2"
                >
                  Edit
                </button>
              </section>

              {/* Review section 3: Experience & Goals */}
              <section className="flex items-start justify-between gap-4 py-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                    Experience & goals
                  </p>
                  <p className="mt-1 text-sm font-semibold text-text-primary">
                    {formData.currentRole} · {formData.experienceLevel}
                  </p>
                  <p className="mt-1 max-w-lg text-xs italic leading-relaxed text-text-secondary">
                    {formData.learningGoal?.trim()
                      ? `“${formData.learningGoal}”`
                      : "Goals not provided (optional)"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="text-xs font-semibold text-[#8e712d] hover:text-[#b48b32] underline underline-offset-2"
                >
                  Edit
                </button>
              </section>

              {/* Review section 4: Tuition plan */}
              <section className="flex items-start justify-between gap-4 py-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                    Tuition plan
                  </p>
                  <p className="mt-1 text-sm font-semibold text-text-primary capitalize">
                    {paymentPlan === "installments"
                      ? "Flexible Instalments"
                      : "Pay in Full"}
                  </p>
                  <p className="mt-0.5 text-xs text-text-secondary">
                    Exact amount confirmed on the secure checkout screen.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="text-xs font-semibold text-[#8e712d] hover:text-[#b48b32] underline underline-offset-2"
                >
                  Edit
                </button>
              </section>
            </div>

            {submissionError && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-status-danger/30 bg-status-danger/10 p-3.5 text-xs text-status-danger flex items-start gap-2.5"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{submissionError}</span>
              </div>
            )}

            <div className="mt-6 flex flex-col justify-between gap-4 border-t border-border-default pt-5 sm:flex-row sm:items-center">
              <p className="max-w-md text-[11px] leading-4 text-text-muted">
                When you submit, a seat is temporarily held. Complete checkout
                before the reservation expires to confirm it.
              </p>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="text-xs font-semibold text-text-secondary hover:text-text-primary"
                >
                  ← Back
                </button>

                <button
                  type="submit"
                  disabled={submitMutation.isPending}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#c39a3b] px-6 text-xs font-bold text-[#20231f] shadow-xs transition-all hover:bg-[#d0a94e] active:scale-[.98] disabled:opacity-60"
                >
                  {submitMutation.isPending ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      <span>Reserving seat...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit & reserve my seat</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}

function ApplicationContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const urlCohortId = searchParams.get("cohortId");
  const urlCourseId = searchParams.get("courseId");

  const [userSelectedCohortId, setUserSelectedCohortId] =
    React.useState<string>("");
  const [userSelectedCourseId, setUserSelectedCourseId] =
    React.useState<string>("");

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

  const cohorts = (cohortsData?.data ?? []).filter(
    (cohort) =>
      cohort.status === "accepting_applications" &&
      new Date() >= new Date(cohort.applicationsOpenAt) &&
      new Date() < new Date(cohort.applicationsCloseAt),
  );
  const activeCohortId =
    urlCohortId || userSelectedCohortId || cohorts[0]?.id || "";

  // Fetch courses when cohort is selected
  const { data: coursesData, isLoading: isCoursesLoading } = useQuery({
    queryKey: ["open-cohort-courses", activeCohortId],
    queryFn: () => listOpenCohortCourses(activeCohortId),
    enabled: Boolean(activeCohortId),
  });

  const courses = coursesData?.data ?? [];
  const availableCourses = courses.filter((course) => {
    const cohort = cohorts.find((item) => item.id === activeCohortId);
    return cohort
      ? canApplyToCourse(course, cohort)
      : course.applicationsOpen === true;
  });
  const effectiveCourseId =
    urlCourseId ||
    (availableCourses.some((course) => course.id === userSelectedCourseId)
      ? userSelectedCourseId
      : availableCourses[0]?.id) ||
    "";

  // Main application query
  const {
    data: progressData,
    isLoading: isAppLoading,
    error: appError,
  } = useQuery({
    queryKey: ["application-start", activeCohortId, effectiveCourseId],
    queryFn: () => startOrResumeApplication(activeCohortId, effectiveCourseId),
    enabled: Boolean(
      activeCohortId && effectiveCourseId && (urlCohortId || urlCourseId),
    ),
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
    appStatus === "expired" || progress?.nextAction === "renew_payment_window";

  const isWithdrawn =
    appStatus === "withdrawn" || progress?.nextAction === "withdrawn";

  // Redirect to payment if reservation already held
  React.useEffect(() => {
    if (progress && isPaymentPending) {
      router.push(
        `/apply/payment?applicationId=${progress.application.id}&courseId=${progress.application.courseId}`,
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
        <div className="rounded-2xl border border-border-default bg-surface-raised p-8 text-center shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f2eee2] text-[#92752f] dark:bg-[#302b1d] dark:text-[#c39a3b]">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="brand mt-4 text-xl font-bold text-text-primary">
            Admissions Authentication Required
          </h2>
          <p className="mt-2 text-xs text-text-secondary leading-relaxed max-w-md mx-auto">
            To view or continue your application workspace, please request a
            secure single-use access link with your email address.
          </p>
          <div className="mt-6 flex justify-center">
            <Link href={`/apply?${returnParams.toString()}`}>
              <button className="flex h-11 items-center justify-center gap-2 rounded-lg bg-[#c39a3b] px-5 text-xs font-bold text-[#20231f] shadow-xs hover:bg-[#d0a94e]">
                <span>Enter email to access application</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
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
          <div className="mb-6">
            <p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#9a792d]">
              Track Selection
            </p>
            <h1 className="brand mt-1 text-[24px] font-bold tracking-tight text-[#20231f] dark:text-[#f1efe8]">
              Select Cohort & Course
            </h1>
          </div>
          <div className="panel rounded-2xl border border-border-default bg-surface-raised p-6 sm:p-8 shadow-xs space-y-6">
            {cohortsError ? (
              <div className="space-y-4 text-center py-4">
                <p className="text-xs text-status-danger">
                  Failed to load available cohorts from the gateway. Please
                  ensure the API is running.
                </p>
                <button
                  onClick={() => {
                    void refetchCohorts();
                  }}
                  className="rounded-lg border border-border-default px-4 py-2 text-xs font-semibold"
                >
                  Retry Loading
                </button>
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-semibold text-text-primary mb-2">
                    Upcoming Selected cohort
                  </label>
                  <select
                    value={activeCohortId}
                    disabled={isCohortsLoading || cohorts.length === 0}
                    onChange={(e) => {
                      setUserSelectedCohortId(e.target.value);
                      setUserSelectedCourseId("");
                    }}
                    className="h-10 w-full rounded-lg border border-border-default bg-surface-raised px-3 text-xs font-normal text-text-primary outline-none focus:border-[#c39a3b]"
                  >
                    {isCohortsLoading && (
                      <option value="">Loading open cohorts...</option>
                    )}
                    {!isCohortsLoading && cohorts.length === 0 && (
                      <option value="">
                        No open cohorts accepting applications
                      </option>
                    )}
                    {cohorts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-text-primary mb-2">
                    Course Track
                  </label>
                  <select
                    value={effectiveCourseId}
                    disabled={
                      isCoursesLoading ||
                      !activeCohortId ||
                      availableCourses.length === 0
                    }
                    onChange={(e) => setUserSelectedCourseId(e.target.value)}
                    className="h-10 w-full rounded-lg border border-border-default bg-surface-raised px-3 text-xs font-normal text-text-primary outline-none focus:border-[#c39a3b]"
                  >
                    {isCoursesLoading && (
                      <option value="">Loading courses...</option>
                    )}
                    {!isCoursesLoading && availableCourses.length === 0 && (
                      <option value="">
                        {activeCohortId
                          ? "No courses available in this cohort"
                          : "Select a cohort first"}
                      </option>
                    )}
                    {availableCourses.map((crs) => (
                      <option key={crs.id} value={crs.id}>
                        {crs.name} — {formatCurrency(crs.tuitionAmountMinor)}
                      </option>
                    ))}
                  </select>
                </div>

                <button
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
                          activeCohortId,
                        )}&courseId=${encodeURIComponent(effectiveCourseId)}`,
                      );
                    }
                  }}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#c39a3b] px-4 text-xs font-bold text-[#20231f] shadow-xs hover:bg-[#d0a94e] disabled:opacity-50"
                >
                  <span>Start Application</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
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
        <Loader2 className="h-8 w-8 animate-spin text-[#c39a3b]" />
        <p className="text-xs font-medium text-text-secondary">
          Loading your application workspace...
        </p>
      </div>
    );
  }

  // State 4: Error loading application
  if (appError) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-status-danger/30 bg-surface-raised p-8 text-center shadow-xs">
          <AlertCircle className="mx-auto h-12 w-12 text-status-danger" />
          <h2 className="brand mt-4 text-xl font-bold text-text-primary">
            Unable to Open Application
          </h2>
          <p className="mt-2 text-xs text-text-secondary leading-relaxed">
            {appError instanceof KybernApiError
              ? appError.message
              : "A network error occurred while connecting to admissions."}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/apply">
              <button className="rounded-lg bg-[#c39a3b] px-5 py-2.5 text-xs font-bold text-[#20231f] hover:bg-[#d0a94e]">
                Request fresh link
              </button>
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
      (c) => c.id === progress.application.courseId,
    );
    const selectedCohort = cohorts.find(
      (c) => c.id === progress.application.cohortId,
    );

    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-emerald-200 bg-surface-raised p-8 text-center shadow-md space-y-6 dark:border-emerald-900">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30">
            <CheckCircle2 className="h-7 w-7" />
          </div>

          <div>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-[10px] font-bold text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300">
              {progress.enrollment?.status === "active"
                ? "Enrollment Active"
                : "Seat Confirmed"}
            </span>
            <h2 className="brand mt-3 text-2xl font-bold tracking-tight text-text-primary">
              Your Seat is Guaranteed!
            </h2>
            <p className="mt-2 text-xs text-text-secondary leading-relaxed max-w-lg mx-auto">
              You are officially registered for{" "}
              <strong className="text-text-primary">
                {selectedCourse?.name || "your course"}
              </strong>
              {selectedCohort?.name ? ` in ${selectedCohort.name}` : ""}. Your
              tuition and application have been verified.
            </p>
          </div>

          <div className="rounded-xl border border-border-default bg-surface-subtle/50 p-4 text-left space-y-2 text-xs text-text-secondary">
            <div className="flex justify-between">
              <span className="font-medium text-text-muted">
                Application ID:
              </span>
              <span className="font-mono text-text-primary">
                {progress.application.id}
              </span>
            </div>
            {progress.enrollment?.id && (
              <div className="flex justify-between">
                <span className="font-medium text-text-muted">
                  Enrollment ID:
                </span>
                <span className="font-mono text-text-primary">
                  {progress.enrollment.id}
                </span>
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
              <button className="h-10 rounded-lg border border-border-default bg-surface-raised px-4 text-xs font-semibold text-text-primary hover:bg-surface-subtle">
                View Tuition & Receipt Details
              </button>
            </Link>
            <Link href="/academy">
              <button className="flex h-10 items-center gap-2 rounded-lg bg-[#c39a3b] px-4 text-xs font-bold text-[#20231f] hover:bg-[#d0a94e]">
                <span>Return to Academy Catalog</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (isPaymentPending) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-border-default bg-surface-raised p-8 text-center shadow-xs space-y-6">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f2eee2] text-[#92752f] dark:bg-[#302b1d] dark:text-[#c39a3b]">
            <Clock className="h-6 w-6" />
          </div>

          <div>
            <span className="rounded-full border border-border-default bg-surface-subtle px-3 py-1 text-[10px] font-semibold text-text-secondary">
              Application Submitted
            </span>
            <h2 className="brand mt-3 text-xl font-bold text-text-primary">
              Your Seat Reservation is Held
            </h2>
            <p className="mt-2 text-xs text-text-secondary leading-relaxed">
              Your application has been received. Check the payment screen for
              your reservation expiry. Please complete tuition checkout to
              confirm your enrollment.
            </p>
          </div>

          <div className="flex justify-center">
            <Link
              href={`/apply/payment?applicationId=${progress.application.id}&courseId=${progress.application.courseId}`}
            >
              <button className="flex h-11 items-center gap-2 rounded-lg bg-[#c39a3b] px-6 text-xs font-bold text-[#20231f] shadow-xs hover:bg-[#d0a94e]">
                <span>Proceed to Tuition Checkout</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (isExpired) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-amber-200 bg-surface-raised p-8 text-center shadow-xs space-y-6 dark:border-amber-900">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
            <Clock className="h-6 w-6" />
          </div>

          <div>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-[10px] font-bold text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
              Reservation Expired
            </span>
            <h2 className="brand mt-3 text-xl font-bold text-text-primary">
              Seat Reservation Expired
            </h2>
            <p className="mt-2 text-xs text-text-secondary leading-relaxed">
              Your previous 30-minute seat hold has expired. Your application is
              saved. You can renew your seat reservation to proceed to checkout.
            </p>
          </div>

          <div className="flex justify-center">
            <Link
              href={`/apply/payment?applicationId=${progress.application.id}&courseId=${progress.application.courseId}`}
            >
              <button className="flex h-11 items-center gap-2 rounded-lg bg-[#c39a3b] px-6 text-xs font-bold text-[#20231f] shadow-xs hover:bg-[#d0a94e]">
                <span>Renew Seat Reservation & Pay</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (isWithdrawn) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-border-default bg-surface-raised p-8 text-center shadow-xs space-y-6">
          <AlertCircle className="mx-auto h-12 w-12 text-text-muted" />
          <div>
            <h2 className="brand text-xl font-bold text-text-primary">
              Application Withdrawn
            </h2>
            <p className="mt-2 text-xs text-text-secondary leading-relaxed">
              This application has been withdrawn. You can explore available
              cohorts in our catalog.
            </p>
          </div>
          <div className="flex justify-center">
            <Link href="/academy">
              <button className="rounded-lg bg-[#c39a3b] px-5 py-2.5 text-xs font-bold text-[#20231f] hover:bg-[#d0a94e]">
                Browse Academy Catalog
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const selectedCourse = courses.find(
    (c) => c.id === progress.application.courseId,
  );
  const selectedCohort = cohorts.find(
    (c) => c.id === progress.application.cohortId,
  );
  const supportsInstallments = Boolean(selectedCourse?.installmentTerms);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-7">
      <ApplicationForm
        key={progress.application.id}
        applicationId={progress.application.id}
        courseName={selectedCourse?.name || "Selected programme"}
        cohortName={selectedCohort?.name || "Selected cohort"}
        initialProfile={progress.profile}
        initialPaymentPlan={progress.application.paymentPlan}
        supportsInstallments={supportsInstallments}
        onSubmitted={(appId) =>
          router.push(
            `/apply/payment?applicationId=${appId}&courseId=${progress.application.courseId}`,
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
            <Loader2 className="h-8 w-8 animate-spin text-[#c39a3b]" />
            <p className="text-xs text-text-secondary">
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
