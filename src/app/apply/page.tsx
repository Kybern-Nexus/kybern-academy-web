"use client";

import * as React from "react";
import Link from "next/link";
import { requestApplicationAccess } from "@/lib/api/academy";
import {
  Mail,
  MailCheck,
  Send,
  ShieldCheck,
  ArrowRight,
  Loader2,
} from "lucide-react";

export default function ApplyPage() {
  const [email, setEmail] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [submitted, setSubmitted] = React.useState(false);
  const [resendStatus, setResendStatus] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      setError("Please provide a valid email address.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setResendStatus(null);

    try {
      await requestApplicationAccess(email);
      setSubmitted(true);
    } catch {
      setError(
        "We couldn’t send your secure access link right now. Please try again shortly.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) return;
    setIsLoading(true);
    setResendStatus(null);
    try {
      await requestApplicationAccess(email);
      setResendStatus("A fresh secure link has been sent to your email.");
    } catch {
      setResendStatus(
        "Unable to resend at this moment. Please try again shortly.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="academy-admissions min-h-[calc(100vh-10rem)] py-7">
      <div className="mx-auto max-w-[1040px] px-4 sm:px-7">
        {/* Navigation Breadcrumb / Top Bar */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#9a792d]">
              {submitted
                ? "Secure Access · Email Sent"
                : "Admissions · Secure Access"}
            </p>
            <h1 className="brand mt-1 text-[24px] font-bold tracking-[-.04em] text-[#20231f] dark:text-[#f1efe8] sm:text-[29px]">
              {submitted
                ? "Check your inbox"
                : "Start or resume your application"}
            </h1>
          </div>
          <span className="rounded-full border border-border-default bg-surface-raised px-3 py-1.5 text-[10px] font-semibold text-text-secondary">
            {submitted ? "Step 2 · Email sent" : "Step 1 · Secure access"}
          </span>
        </div>

        {/* Content Box */}
        <section className="panel mx-auto max-w-[1040px] rounded-2xl border border-border-default bg-surface-raised p-5 sm:p-7">
          {submitted ? (
            <div className="mx-auto max-w-[520px] py-4 text-center">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#f2eee2] text-[#92752f] dark:bg-[#302b1d] dark:text-[#c39a3b]">
                <Send className="h-6 w-6" aria-hidden="true" />
              </div>

              <p className="mt-5 text-[10px] font-bold uppercase tracking-[.14em] text-[#9a792d]">
                One small step
              </p>
              <h2 className="brand mt-2 text-xl font-bold tracking-tight text-[#20231f] dark:text-[#f1efe8]">
                Your link is on its way.
              </h2>
              <p className="muted mx-auto mt-3 max-w-sm text-xs leading-5 text-text-secondary">
                If{" "}
                <strong className="font-semibold text-text-primary">
                  {email}
                </strong>{" "}
                can be used for Academy access, a secure link will arrive
                shortly. It’s valid for 24 hours.
              </p>

              <div className="mx-auto mt-6 max-w-sm rounded-xl border border-border-default bg-surface-subtle/50 p-4 text-left">
                <div className="flex items-center gap-3">
                  <Mail
                    className="h-4 w-4 shrink-0 text-text-muted"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-semibold text-text-primary">
                      Look for “Continue your Kybern Academy application”
                    </p>
                    <p className="mt-1 text-[11px] text-text-muted">
                      Check spam or promotions if it’s not in your inbox.
                    </p>
                  </div>
                </div>
              </div>

              {resendStatus && (
                <div
                  className="mt-4 text-xs font-medium text-[#9a792d]"
                  role="status"
                >
                  {resendStatus}
                </div>
              )}

              <div className="mt-6 flex flex-col items-center gap-3">
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={isLoading}
                  className="text-xs font-semibold text-[#8e712d] underline underline-offset-2 hover:text-[#b48b32] disabled:opacity-50"
                >
                  {isLoading ? "Sending new link..." : "Resend link"}
                </button>
                <p className="text-xs text-text-muted">
                  Wrong address?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setResendStatus(null);
                    }}
                    className="font-semibold text-text-primary underline hover:text-[#c39a3b]"
                  >
                    Go back and edit it
                  </button>
                </p>
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-[560px]">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f2eee2] text-[#92752f] dark:bg-[#302b1d] dark:text-[#c39a3b]">
                <MailCheck className="h-5 w-5" aria-hidden="true" />
              </div>

              <h2 className="brand mt-5 text-xl font-bold tracking-tight text-[#20231f] dark:text-[#f1efe8]">
                Let’s get you started.
              </h2>
              <p className="muted mt-2 max-w-md text-xs leading-5 text-text-secondary">
                Enter your email and we’ll send a private link to start a new
                application or return to a saved one. No password needed yet.
              </p>

              <form onSubmit={handleSubmit} className="mt-6" noValidate>
                <label className="block text-xs font-semibold text-text-primary">
                  Email address
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="you@example.com"
                    autoComplete="email"
                    autoFocus
                    required
                    className="mt-2 h-11 w-full rounded-lg border border-border-default bg-surface-raised px-3.5 text-sm font-normal text-text-primary outline-none transition-all placeholder:text-text-muted focus:border-[#c39a3b] focus:ring-2 focus:ring-[#c39a3b]/20"
                  />
                </label>

                {error && (
                  <p
                    className="mt-2 text-xs font-medium text-status-danger"
                    role="alert"
                  >
                    {error}
                  </p>
                )}

                <p className="mt-2 text-[11px] text-text-muted">
                  We use this address to save your application and contact you
                  about your admission.
                </p>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-text-primary px-4 text-xs font-bold text-surface-canvas transition-all hover:opacity-90 active:scale-[.98] disabled:opacity-60"
                >
                  {isLoading ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      <span>Sending secure link...</span>
                    </>
                  ) : (
                    <>
                      <span>Email me a secure link</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-6 flex items-start gap-2.5 rounded-xl bg-surface-subtle/60 p-3.5">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-status-success"
                  aria-hidden="true"
                />
                <p className="text-[11px] leading-4 text-text-secondary">
                  For your privacy, we’ll show the same confirmation whether or
                  not an account is already linked to this address.
                </p>
              </div>

              <div className="mt-6 text-center text-[11px] text-text-muted">
                Already have a password?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-text-primary underline hover:text-[#c39a3b]"
                >
                  Sign in directly
                </Link>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
