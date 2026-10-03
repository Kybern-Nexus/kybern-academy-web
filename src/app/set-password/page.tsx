"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { confirmPasswordSetup } from "@/lib/api/auth";
import { Button } from "@/components/ui/button";
import { Field, Label, Input } from "@/components/ui/field";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Lock,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";

const emptySubscribe = () => () => {};

export default function SetPasswordPage() {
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

  // Scrub hash fragment from address bar for security once mounted
  useEffect(() => {
    if (token && typeof window !== "undefined") {
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, [token]);

  // Password requirements calculation
  const hasMinLength = password.length >= 15;
  const hasMixedCase = /[a-z]/.test(password) && /[A-Z]/.test(password);
  const hasNumberOrSymbol = /[0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password);
  const passwordsMatch = password.length > 0 && password === confirmPassword;
  const isValid = hasMinLength && hasMixedCase && hasNumberOrSymbol && passwordsMatch;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setErrorMessage("No setup token found. Please use the secure link sent to your email.");
      return;
    }
    if (!isValid) {
      setErrorMessage("Please ensure all password requirements are met.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await confirmPasswordSetup({
        token,
        newPassword: password,
      });
      setIsSuccess(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to set up password. The link may have expired.";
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
          <span className="text-sm">Verifying security token...</span>
        </div>
      </div>
    );
  }

  // Missing token state
  if (!token && !isSuccess) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-panel border border-border-default bg-surface-raised p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-control bg-status-warning/10 text-status-warning mb-4">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-text-primary">
            Missing Password Setup Link
          </h1>
          <p className="mt-3 text-sm text-text-secondary leading-relaxed">
            This page requires a one-time activation link sent to your email after your application enrollment was confirmed.
          </p>
          <div className="mt-6 space-y-3">
            <Link href="/login" className="block w-full">
              <Button variant="primary" className="w-full">
                Sign in with existing password
              </Button>
            </Link>
            <Link href="/apply" className="block w-full">
              <Button variant="secondary" className="w-full">
                Return to Academy
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Success state
  if (isSuccess) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-panel border border-border-default bg-surface-raised p-8 text-center shadow-sm animate-in fade-in-50 zoom-in-95 duration-200">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-control bg-status-success/15 text-status-success mb-5">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </div>
          <StatusBadge status="success" size="md" className="mb-3">
            Account Activated
          </StatusBadge>
          <h1 className="text-2xl font-bold tracking-tight text-text-primary">
            Password Set Successfully
          </h1>
          <p className="mt-3 text-sm text-text-secondary leading-relaxed">
            Your learner credentials are confirmed. You can now sign in to access your course syllabus, schedule, and live discussions.
          </p>
          <div className="mt-8">
            <Button
              variant="primary"
              size="lg"
              className="w-full gap-2"
              onClick={() => router.push("/login")}
            >
              <span>Continue to Sign In</span>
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
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-control bg-action-primary text-action-primary-foreground">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-action-primary">
              Learner Activation
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text-primary">
            Set your password
          </h1>
          <p className="mt-1.5 text-sm text-text-secondary">
            Create a secure password to complete your Kybern Academy enrollment.
          </p>
        </div>

        {/* Error Notice */}
        {errorMessage && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-control border border-status-danger/30 bg-status-danger/10 p-3.5 text-sm text-status-danger"
          >
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-medium">Setup failed</p>
              <p className="text-xs mt-0.5 opacity-90">{errorMessage}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* New Password */}
          <Field id="password" required>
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

          {/* Confirm Password */}
          <Field id="confirmPassword" required>
            <Label>Confirm Password</Label>
            <div className="relative">
              <Input
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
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

          {/* Password Requirements Checklist */}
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
                Setting up password...
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>Save Password & Activate</span>
              </span>
            )}
          </Button>
        </form>

        <div className="mt-6 text-center text-xs text-text-muted">
          Already set up your password?{" "}
          <Link
            href="/login"
            className="text-action-primary hover:underline font-semibold"
          >
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
