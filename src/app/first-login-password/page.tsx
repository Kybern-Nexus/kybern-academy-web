"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { InstructorAccessLayout } from "@/components/auth/instructor-access-layout";
import { Button } from "@/components/ui/button";
import { Field, Input, Label } from "@/components/ui/field";
import { isKybernApiError } from "@/lib/errors";

function getSafeRedirect(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/instructor";
  }
  return value;
}

function FirstLoginPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = getSafeRedirect(searchParams.get("redirect"));
  const {
    isLoading: isAuthLoading,
    isAuthenticated,
    changeFirstLoginPassword,
    logout,
  } = useAuth();
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [showCurrentPassword, setShowCurrentPassword] = React.useState(false);
  const [showNewPassword, setShowNewPassword] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isRedirecting, setIsRedirecting] = React.useState(false);

  React.useEffect(() => {
    if (isAuthLoading || isSubmitting || isRedirecting) return;
    if (!isAuthenticated) {
      router.replace(`/login?redirect=${encodeURIComponent(redirectTarget)}`);
      return;
    }
  }, [
    isAuthLoading,
    isAuthenticated,
    isSubmitting,
    isRedirecting,
    redirectTarget,
    router,
  ]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    if (newPassword.length < 15) {
      setErrorMessage("Your new password must be at least 15 characters long.");
      return;
    }
    if (newPassword === currentPassword) {
      setErrorMessage(
        "Choose a new password that’s different from your first password.",
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage(
        "Those passwords don’t match yet. Check both fields and try again.",
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await changeFirstLoginPassword({ currentPassword, newPassword });
      setIsRedirecting(true);
      router.replace(
        `/login?redirect=${encodeURIComponent(redirectTarget)}&passwordChanged=1`,
      );
    } catch (error) {
      setErrorMessage(
        isKybernApiError(error)
          ? error.message
          : "We couldn’t update your password. Check your connection and try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function returnToSignIn() {
    setIsRedirecting(true);
    try {
      await logout();
      router.replace(`/login?redirect=${encodeURIComponent(redirectTarget)}`);
    } catch {
      setErrorMessage("We couldn’t safely end this session. Please try again.");
      setIsRedirecting(false);
    }
  }

  if (isAuthLoading) {
    return (
      <InstructorAccessLayout title="Set your permanent password.">
        <div className="w-full max-w-md animate-pulse rounded-panel border border-border-default bg-surface-raised p-8">
          <div className="mx-auto h-11 w-11 rounded-xl bg-surface-subtle" />
          <div className="mx-auto mt-5 h-5 w-48 rounded bg-surface-subtle" />
          <div className="mx-auto mt-2 h-3 w-64 rounded bg-surface-subtle" />
          <div className="mt-8 h-11 rounded-control bg-surface-subtle" />
          <div className="mt-4 h-11 rounded-control bg-surface-subtle" />
          <div className="mt-6 h-12 rounded-control bg-surface-subtle" />
        </div>
      </InstructorAccessLayout>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <InstructorAccessLayout title="Set your permanent password.">
      <section className="access-form-card">
        <div className="mb-6">
          <div className="hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-control bg-action-primary text-action-primary-foreground">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-sm font-bold tracking-tight text-text-primary">
              Kybern <span className="text-action-primary">Academy</span>
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-status-info/25 bg-status-info/10 px-2.5 py-1 text-[11px] font-semibold text-status-info">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            One-time security step
          </span>
          <h2 className="access-form-title mt-4 text-2xl font-bold tracking-tight text-text-primary">
            Set your permanent password
          </h2>
          <p className="mt-2 text-sm leading-6 text-text-secondary">
            Your instructor account is active. Update the first password you
            created before opening your workspace.
          </p>
        </div>

        <div className="mb-5 flex items-start gap-2.5 rounded-control border border-status-info/25 bg-status-info/10 p-3 text-xs leading-5 text-text-secondary">
          <LockKeyhole
            className="mt-0.5 h-4 w-4 shrink-0 text-status-info"
            aria-hidden="true"
          />
          <p>
            For your security, we’ll end this session after the change. Sign in
            again with your new password to continue.
          </p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-control border border-status-danger/30 bg-status-danger/10 p-3.5 text-sm text-status-danger"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <p>{errorMessage}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field id="current-password" required>
            <Label>First password</Label>
            <div className="relative">
              <Input
                type={showCurrentPassword ? "text" : "password"}
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                autoComplete="current-password"
                placeholder="Password used to accept your invitation"
                minLength={15}
                required
                className="pr-11"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPassword((value) => !value)}
                className="absolute right-1 top-1/2 -translate-y-1/2 rounded-control p-2 text-text-muted transition-colors hover:bg-surface-subtle hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                aria-label={
                  showCurrentPassword
                    ? "Hide first password"
                    : "Show first password"
                }
              >
                {showCurrentPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </Field>

          <Field
            id="new-password"
            required
            hint="Use at least 15 characters and choose a password you haven’t used elsewhere."
          >
            <Label>New permanent password</Label>
            <div className="relative">
              <Input
                type={showNewPassword ? "text" : "password"}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                autoComplete="new-password"
                placeholder="Create a new secure password"
                minLength={15}
                required
                className="pr-11"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((value) => !value)}
                className="absolute right-1 top-1/2 -translate-y-1/2 rounded-control p-2 text-text-muted transition-colors hover:bg-surface-subtle hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                aria-label={
                  showNewPassword ? "Hide new password" : "Show new password"
                }
              >
                {showNewPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </Field>

          <Field id="confirm-password" required>
            <Label>Confirm new password</Label>
            <Input
              type={showNewPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              autoComplete="new-password"
              placeholder="Enter your new password again"
              minLength={15}
              required
            />
          </Field>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isSubmitting}
            loadingText="Updating password…"
            className="access-submit mt-2 w-full"
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            Update password
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </form>

        <div className="mt-5 flex items-center gap-2 border-t border-border-default pt-4 text-xs text-text-muted">
          <CheckCircle2
            className="h-4 w-4 shrink-0 text-status-success"
            aria-hidden="true"
          />
          Your courses and instructor assignments will be waiting after sign-in.
        </div>
        <div className="mt-4 text-center text-xs text-text-muted">
          <button
            type="button"
            onClick={returnToSignIn}
            disabled={isRedirecting}
            className="rounded font-medium text-action-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring disabled:opacity-60"
          >
            Sign out and return to sign in
          </button>
          <span className="mx-2">·</span>
          <Link
            href="/forgot-password"
            className="rounded hover:text-text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            Need a password reset?
          </Link>
        </div>
      </section>
    </InstructorAccessLayout>
  );
}

export default function FirstLoginPasswordPage() {
  return (
    <React.Suspense
      fallback={
        <main className="flex min-h-[70vh] items-center justify-center p-4">
          <div
            className="h-5 w-5 animate-spin rounded-full border-2 border-action-primary border-t-transparent"
            aria-label="Loading password setup"
          />
        </main>
      }
    >
      <FirstLoginPasswordForm />
    </React.Suspense>
  );
}
