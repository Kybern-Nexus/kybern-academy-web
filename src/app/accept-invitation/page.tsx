"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useInvitationLink } from "@/lib/auth/invitation-link";
import { acceptInvitation } from "@/lib/api/auth";
import { InstructorAccessLayout } from "@/components/auth/instructor-access-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  GraduationCap,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";
import { isKybernApiError } from "@/lib/errors";

export default function AcceptInvitationPage() {
  const router = useRouter();
  const { token, ready, clearToken } = useInvitationLink();
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [existingAccount, setExistingAccount] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState(false);

  React.useEffect(() => {
    if (!success) return;
    const timer = window.setTimeout(
      () => router.replace("/login?redirect=/instructor&accepted=1&reauth=1"),
      2000,
    );
    return () => window.clearTimeout(timer);
  }, [success, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isLoading) return;
    setErrorMessage(null);

    if (!token) {
      setErrorMessage(
        "No invitation token detected. Please check the invitation link.",
      );
      return;
    }

    if (!existingAccount && newPassword.length < 15) {
      setErrorMessage("Password must be at least 15 characters long.");
      return;
    }

    if (!existingAccount && newPassword !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setIsLoading(true);

    try {
      await acceptInvitation(
        existingAccount
          ? { token, currentPassword: newPassword }
          : { token, password: newPassword },
      );
      setSuccess(true);
      clearToken();
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setErrorMessage(
        isKybernApiError(err)
          ? err.message
          : "Failed to accept invitation. The invitation may be expired or already used.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <InstructorAccessLayout
      title={
        success
          ? "Your instructor access is ready."
          : !ready
            ? "Checking your invitation…"
            : token
              ? "Your teaching workspace starts here."
              : "Your invitation link is unavailable."
      }
    >
      <div className="access-form-card space-y-5">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-control bg-action-primary text-action-primary-foreground font-bold shadow-xs">
            <GraduationCap className="h-6 w-6" />
          </div>
          <h2 className="access-form-title text-2xl font-bold tracking-tight text-text-primary">
            Join Kybern Academy as an instructor
          </h2>
          <p className="text-sm text-text-muted">
            New to Kybern? Create your initial password. Already have an
            account? Confirm your current password to add instructor access.
            Complete any required first-login password change first.
          </p>
        </div>

        {success ? (
          <div className="space-y-4 text-center">
            <div className="p-4 rounded-control border border-status-success/30 bg-status-success/10 text-xs text-status-success flex items-center justify-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Invitation accepted! Redirecting to login...</span>
            </div>
            <Link
              href="/login?redirect=/instructor&reauth=1"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-action-primary hover:underline"
            >
              <span>Click here if not redirected automatically</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : !ready ? (
          <p role="status" className="text-sm text-text-muted">
            Checking your invitation…
          </p>
        ) : !token ? (
          <div className="space-y-4 text-center">
            <div
              role="alert"
              className="p-4 rounded-control border border-status-danger/30 bg-status-danger/10 text-xs text-status-danger flex items-center justify-center gap-2"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>
                Missing invitation token in URL. Please click the exact link
                from your email.
              </span>
            </div>
            <Link
              href="/login?redirect=%2Finstructor"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-muted hover:text-text-primary"
            >
              <span>Return to Login</span>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="flex items-center gap-3 text-sm text-text-primary">
              <input
                type="checkbox"
                checked={existingAccount}
                disabled={isLoading}
                onChange={(e) => {
                  setExistingAccount(e.target.checked);
                  setNewPassword("");
                  setConfirmPassword("");
                  setErrorMessage(null);
                }}
              />
              I already have a Kybern account
            </label>
            {errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3 rounded-control border border-status-danger/20 bg-status-danger/10 text-xs text-status-danger"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="new-password"
                className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1.5"
              >
                {existingAccount
                  ? "Current password"
                  : "Create Password (Min 15 Characters)"}{" "}
                *
              </label>
              <div className="relative">
                <Input
                  id="new-password"
                  type={showPassword ? "text" : "password"}
                  placeholder={
                    existingAccount
                      ? "Enter your current password"
                      : "Enter a secure 15+ character password"
                  }
                  value={newPassword}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setNewPassword(e.target.value)
                  }
                  autoComplete={
                    existingAccount ? "current-password" : "new-password"
                  }
                  required
                  minLength={existingAccount ? 1 : 15}
                  maxLength={existingAccount ? 4096 : 1024}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-1 top-1/2 -translate-y-1/2 rounded-control p-2 text-text-muted transition-colors hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              <p className="text-[11px] text-text-muted mt-1">
                {existingAccount
                  ? "Your password and existing roles will stay unchanged."
                  : "Use at least 15 characters. You’ll choose your permanent password at first sign-in."}
              </p>
            </div>

            {!existingAccount && (
              <div>
                <label
                  htmlFor="confirm-password"
                  className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1.5"
                >
                  Confirm Password *
                </label>
                <Input
                  id="confirm-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Repeat password"
                  value={confirmPassword}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setConfirmPassword(e.target.value)
                  }
                  autoComplete="new-password"
                  required
                  minLength={15}
                />
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isLoading}
              className="access-submit w-full gap-2"
            >
              <KeyRound className="h-4 w-4" />
              <span>
                {isLoading ? "Activating Account..." : "Accept invitation"}
              </span>
            </Button>
          </form>
        )}
      </div>
    </InstructorAccessLayout>
  );
}
