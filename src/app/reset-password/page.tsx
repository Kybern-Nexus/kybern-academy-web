"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { confirmPasswordReset } from "@/lib/api/auth";
import { Button } from "@/components/ui/button";
import { Field, Label, Input } from "@/components/ui/field";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Lock,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  KeyRound,
  ArrowRight,
} from "lucide-react";

const emptySubscribe = () => () => {};

export default function ResetPasswordPage() {
  const router = useRouter();
  const isMounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const [token] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    const hash = window.location.hash.startsWith("#")
      ? window.location.hash.substring(1)
      : window.location.hash;
    return new URLSearchParams(hash).get("token");
  });

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (token && typeof window !== "undefined") {
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, [token]);

  const hasMinLength = password.length >= 15;
  const hasMixedCase = /[a-z]/.test(password) && /[A-Z]/.test(password);
  const hasNumberOrSymbol = /[0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password);
  const passwordsMatch = password.length > 0 && password === confirmPassword;
  const isValid = hasMinLength && hasMixedCase && hasNumberOrSymbol && passwordsMatch;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setErrorMessage("No reset token found. Please request a new password reset link.");
      return;
    }
    if (!isValid) {
      setErrorMessage("Please ensure all password requirements are satisfied.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await confirmPasswordReset({
        token,
        newPassword: password,
      });
      setIsSuccess(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to reset password. The link may have expired.";
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isMounted) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-4">
        <div className="flex items-center gap-3 text-text-muted">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-action-primary border-t-transparent" />
          <span className="text-sm">Verifying reset token...</span>
        </div>
      </div>
    );
  }

  if (!token && !isSuccess) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-panel border border-border-default bg-surface-raised p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-control bg-status-warning/10 text-status-warning mb-4">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-text-primary">
            Missing Password Reset Link
          </h1>
          <p className="mt-3 text-sm text-text-secondary leading-relaxed">
            This page requires a valid one-time reset link from your recovery email.
          </p>
          <div className="mt-6 space-y-3">
            <Link href="/forgot-password" className="block w-full">
              <Button variant="primary" className="w-full">
                Request a new reset link
              </Button>
            </Link>
            <Link href="/login" className="block w-full">
              <Button variant="secondary" className="w-full">
                Back to Sign In
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-panel border border-border-default bg-surface-raised p-8 text-center shadow-sm animate-in fade-in-50 zoom-in-95 duration-200">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-control bg-status-success/15 text-status-success mb-5">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </div>
          <StatusBadge status="success" size="md" className="mb-3">
            Password Updated
          </StatusBadge>
          <h1 className="text-2xl font-bold tracking-tight text-text-primary">
            Password Reset Complete
          </h1>
          <p className="mt-3 text-sm text-text-secondary leading-relaxed">
            Your new password has been saved. You can now sign in with your updated credentials.
          </p>
          <div className="mt-8">
            <Button
              variant="primary"
              size="lg"
              className="w-full gap-2"
              onClick={() => router.push("/login")}
            >
              <span>Sign In with New Password</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-panel border border-border-default bg-surface-raised p-8 shadow-sm">
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-control bg-action-primary text-action-primary-foreground">
              <KeyRound className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-action-primary">
              Security Update
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text-primary">
            Choose a new password
          </h1>
          <p className="mt-1.5 text-sm text-text-secondary">
            Ensure your new password contains at least 15 characters.
          </p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-control border border-status-danger/30 bg-status-danger/10 p-3.5 text-sm text-status-danger"
          >
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-medium">Reset failed</p>
              <p className="text-xs mt-0.5 opacity-90">{errorMessage}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <Field id="reset-new-password" required>
            <Label>New Password</Label>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 15 characters"
                autoComplete="new-password"
                required
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary focus-visible:outline-none"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </Field>

          <Field id="reset-confirm-password" required>
            <Label>Confirm Password</Label>
            <div className="relative">
              <Input
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your new password"
                autoComplete="new-password"
                required
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary focus-visible:outline-none"
                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </Field>

          <div className="rounded-control border border-border-default bg-surface-subtle p-3.5 space-y-2 text-xs">
            <p className="font-semibold text-text-primary tracking-wide">
              Password Requirements:
            </p>
            <ul className="space-y-1.5 text-text-secondary">
              <li className="flex items-center gap-2">
                <span
                  className={hasMinLength ? "text-status-success" : "text-text-muted"}
                  aria-hidden="true"
                >
                  {hasMinLength ? "✓" : "○"}
                </span>
                <span className={hasMinLength ? "text-text-primary font-medium" : ""}>
                  Minimum 15 characters
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span
                  className={hasMixedCase ? "text-status-success" : "text-text-muted"}
                  aria-hidden="true"
                >
                  {hasMixedCase ? "✓" : "○"}
                </span>
                <span className={hasMixedCase ? "text-text-primary font-medium" : ""}>
                  Uppercase and lowercase letters
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span
                  className={hasNumberOrSymbol ? "text-status-success" : "text-text-muted"}
                  aria-hidden="true"
                >
                  {hasNumberOrSymbol ? "✓" : "○"}
                </span>
                <span className={hasNumberOrSymbol ? "text-text-primary font-medium" : ""}>
                  At least one number or symbol
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span
                  className={passwordsMatch ? "text-status-success" : "text-text-muted"}
                  aria-hidden="true"
                >
                  {passwordsMatch ? "✓" : "○"}
                </span>
                <span className={passwordsMatch ? "text-text-primary font-medium" : ""}>
                  Passwords match
                </span>
              </li>
            </ul>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full mt-4"
            disabled={!isValid || isSubmitting}
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-action-primary-foreground border-t-transparent" />
                Resetting password...
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>Confirm New Password</span>
              </span>
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
