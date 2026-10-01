"use client";

import React, { useState } from "react";
import Link from "next/link";
import { requestPasswordReset } from "@/lib/api/auth";
import { Button } from "@/components/ui/button";
import { Field, Label, Input } from "@/components/ui/field";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Mail,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Send,
} from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await requestPasswordReset(email.trim());
      setIsSubmitted(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to request password reset.";
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-panel border border-border-default bg-surface-raised p-8 text-center shadow-sm animate-in fade-in-50 zoom-in-95 duration-200">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-control bg-status-success/15 text-status-success mb-4">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <StatusBadge status="success" size="md" className="mb-3">
            Reset Link Dispatched
          </StatusBadge>
          <h1 className="text-2xl font-bold tracking-tight text-text-primary">
            Check your inbox
          </h1>
          <p className="mt-3 text-sm text-text-secondary leading-relaxed">
            If an account exists for <strong className="text-text-primary font-medium">{email}</strong>, we have sent a secure one-time password reset link.
          </p>
          <div className="mt-8 space-y-3">
            <Link href="/login" className="block w-full">
              <Button variant="primary" className="w-full">
                Return to Sign In
              </Button>
            </Link>
            <Button
              variant="quiet"
              size="sm"
              onClick={() => setIsSubmitted(false)}
              className="text-xs text-text-muted hover:text-text-primary"
            >
              Try another email address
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
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary mb-4 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to sign in</span>
          </Link>
          <div className="flex items-center gap-2 mb-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-control bg-action-primary text-action-primary-foreground">
              <KeyRound className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-action-primary">
              Account Recovery
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text-primary">
            Reset your password
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Enter your email and we&apos;ll send you a link to reset your account password.
          </p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-3 rounded-control border border-status-danger/30 bg-status-danger/10 p-3.5 text-sm text-status-danger"
          >
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-xs">{errorMessage}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field id="reset-email" required>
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

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full mt-4 gap-2"
            disabled={isSubmitting || !email}
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-action-primary-foreground border-t-transparent" />
                Sending reset link...
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Send Reset Link</span>
              </span>
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
