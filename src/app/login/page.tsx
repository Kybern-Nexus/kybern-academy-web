"use client";
import { BrandLogo } from "@/components/brand/brand-logo";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { getWorkspaceAccess } from "@/lib/api/auth";
import { InstructorAccessLayout } from "@/components/auth/instructor-access-layout";
import { Button } from "@/components/ui/button";
import { Field, Label, Input } from "@/components/ui/field";
import {
  Lock,
  Mail,
  AlertCircle,
  Eye,
  EyeOff,
  GraduationCap,
  ArrowRight,
} from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = getSafeRedirect(searchParams.get("redirect"));
  const isInstructorLogin = redirectTarget?.startsWith("/instructor") ?? false;
  const requireReauthentication = searchParams.get("reauth") === "1";

  const {
    login,
    isAuthenticated,
    isLoading: isAuthLoading,
    mustChangePassword,
  } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSubmittedLogin, setHasSubmittedLogin] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // If already authenticated, redirect to workspace
  useEffect(() => {
    if (
      requireReauthentication ||
      isAuthLoading ||
      hasSubmittedLogin ||
      !isAuthenticated
    )
      return;
    let active = true;
    void resolveLoginDestination(redirectTarget, mustChangePassword)
      .then((destination) => {
        if (active) router.replace(destination);
      })
      .catch(() => {
        if (active)
          setErrorMessage(
            "Couldn’t check workspace access. Please try signing in again.",
          );
      });
    return () => {
      active = false;
    };
  }, [
    isAuthenticated,
    isAuthLoading,
    hasSubmittedLogin,
    mustChangePassword,
    router,
    redirectTarget,
    requireReauthentication,
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setHasSubmittedLogin(true);
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const result = await login({
        email: email.trim(),
        password,
      });
      router.replace(
        await resolveLoginDestination(
          redirectTarget,
          result.mustChangePassword,
        ),
      );
    } catch (err) {
      setHasSubmittedLogin(false);
      const message =
        err instanceof Error
          ? err.message
          : "Invalid email or password. Please try again.";
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const form = (
    <div className="access-form-outer flex min-h-[80vh] items-center justify-center px-4 py-16">
      <div className="access-form-card w-full max-w-md rounded-panel border border-border-default bg-surface-raised p-8 shadow-sm">
        {/* Brand Header */}
        <div
          className={`mb-6 ${isInstructorLogin ? "flex items-start gap-3" : ""}`}
        >
          {isInstructorLogin && (
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-action-primary/10 text-action-primary">
              <Lock className="h-4 w-4" aria-hidden="true" />
            </span>
          )}
          <div>
            <div
              className={
                isInstructorLogin ? "hidden" : "flex items-center gap-2.5 mb-3"
              }
            >
              <BrandLogo />
            </div>
            <div className="access-form-title text-2xl font-bold tracking-tight text-text-primary">
              {isInstructorLogin ? (
                <>
                  <p className="mb-2 font-mono text-[8px] uppercase tracking-[.13em] text-action-primary">
                    Instructor workspace
                  </p>
                  <h2>Welcome back.</h2>
                </>
              ) : (
                <h1>Sign in to Workspace</h1>
              )}
            </div>
            <p className="mt-1 text-sm text-text-secondary">
              {isInstructorLogin
                ? "Sign in to continue to your teaching workspace."
                : "Access your course materials, cohort discussions, and assignments."}
            </p>
          </div>
        </div>

        {/* Error Alert */}
        {searchParams.get("accepted") === "1" && (
          <div className="mb-5 flex items-start gap-2.5 rounded-control border border-status-success/30 bg-status-success/10 p-3.5 text-sm text-status-success">
            <GraduationCap
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <p>
              Your invitation is accepted. Sign in with the first password you
              created to finish setting up your instructor access.
            </p>
          </div>
        )}
        {searchParams.get("passwordChanged") === "1" && (
          <div className="mb-5 flex items-start gap-2.5 rounded-control border border-status-success/30 bg-status-success/10 p-3.5 text-sm text-status-success">
            <GraduationCap
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <p>
              Your permanent password is set. Sign in again to open your
              workspace.
            </p>
          </div>
        )}
        {errorMessage && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-3 rounded-control border border-status-danger/30 bg-status-danger/10 p-3.5 text-sm text-status-danger"
          >
            <AlertCircle
              className="h-5 w-5 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <p className="font-medium">Authentication Failed</p>
              <p className="text-xs mt-0.5 opacity-90">{errorMessage}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field id="login-email" required>
            <Label>Email Address</Label>
            <div className="relative">
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                autoComplete="email"
                required
                className="pl-9"
              />
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted pointer-events-none" />
            </div>
          </Field>

          <Field id="login-password" required>
            <div className="flex items-center justify-between">
              <Label>Password</Label>
              {!isInstructorLogin && (
                <Link
                  href="/forgot-password"
                  className="text-xs text-action-primary hover:underline font-medium"
                >
                  Forgot password?
                </Link>
              )}
            </div>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••••••"
                autoComplete="current-password"
                required
                className="pl-9 pr-10"
              />
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted pointer-events-none" />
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

          {isInstructorLogin && (
            <div className="text-right">
              <Link
                href="/forgot-password"
                className="text-[10px] text-action-primary underline underline-offset-2"
              >
                Forgot password?
              </Link>
            </div>
          )}

          {!isInstructorLogin && (
            <Link
              href="/password-setup"
              className="block rounded-control text-xs font-medium text-action-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
            >
              First course? Request your password setup link
            </Link>
          )}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            className={`w-full mt-4 gap-2 ${isInstructorLogin ? "access-submit" : ""}`}
            disabled={isSubmitting || !email || !password}
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-action-primary-foreground border-t-transparent" />
                Signing in...
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                <span>
                  {isInstructorLogin ? "Sign in to Academy" : "Sign In"}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            )}
          </Button>
        </form>

        {/* Footer info */}
        <div
          className={`mt-4 text-center text-xs text-text-muted ${isInstructorLogin ? "" : "border-t border-border-default pt-4"}`}
        >
          {isInstructorLogin ? (
            <p>
              Having trouble?{" "}
              <a
                href="mailto:academy@kybernnexus.com"
                className="text-action-primary underline underline-offset-2"
              >
                Contact Academy support
              </a>
            </p>
          ) : (
            <>
              New to Kybern?{" "}
              <Link
                href="/apply"
                className="text-action-primary hover:underline font-semibold"
              >
                Apply for a Cohort
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
  return isInstructorLogin ? (
    <InstructorAccessLayout title="Welcome back.">
      {form}
    </InstructorAccessLayout>
  ) : (
    form
  );
}

function getSafeRedirect(value: string | null): string | null {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    [...value].some((character) => character.charCodeAt(0) <= 32)
  ) {
    return null;
  }
  return value;
}

async function resolveLoginDestination(
  redirect: string | null,
  mustChangePassword: boolean,
) {
  if (mustChangePassword) {
    return redirect
      ? `/first-login-password?redirect=${encodeURIComponent(redirect)}`
      : "/first-login-password";
  }
  if (redirect) return redirect;
  const access = await getWorkspaceAccess();
  return access.instructor && !access.learner ? "/instructor" : "/learn";
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[70vh] items-center justify-center p-4">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-action-primary border-t-transparent" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
