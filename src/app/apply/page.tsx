"use client";

import * as React from "react";
import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { Field, Label, Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { requestApplicationAccess } from "@/lib/api/academy";
import { Mail, CheckCircle2, ShieldCheck, ArrowRight } from "lucide-react";

export default function ApplyPage() {
  const [email, setEmail] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [submitted, setSubmitted] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      setError("Please provide a valid email address.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await requestApplicationAccess(email);
      setSubmitted(true);
    } catch {
      setError(
        "We couldn’t send your secure access link right now. Please try again shortly."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-12 md:py-20">
      <PageHeader
        title="Kybern Academy Admissions"
        description="Begin or resume your cohort application. We authenticate via secure magic link."
        breadcrumbs={
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <Link href="/" className="hover:text-text-primary">
              Home
            </Link>
            <span>/</span>
            <span className="text-text-secondary">Apply</span>
          </div>
        }
      />

      <div className="mt-8 rounded-card border border-border-default bg-surface-raised p-6 sm:p-8 shadow-xs">
        {submitted ? (
          <div className="space-y-6 text-center py-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-status-success/10 text-status-success">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-bold tracking-tight text-text-primary">
                Check your inbox
              </h2>
              {/* Playbook non-enumerating copy rule */}
              <p className="text-sm text-text-secondary max-w-md mx-auto leading-relaxed">
                We sent a secure access link if this email can be used. Click the link in your email to proceed with your application.
              </p>
            </div>

            <div className="pt-4 border-t border-border-default flex flex-col items-center gap-3">
              <p className="text-xs text-text-muted">
                Didn&apos;t receive the email? Check your spam folder or try again in a few minutes.
              </p>
              <Button
                variant="quiet"
                size="sm"
                onClick={() => {
                  setSubmitted(false);
                  setEmail("");
                }}
              >
                Use another email address
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <StatusBadge status="brand" size="sm">
                  <ShieldCheck className="h-3 w-3 mr-1" aria-hidden="true" />
                  Passwordless & Encrypted
                </StatusBadge>
              </div>
              <h2 className="text-lg font-bold text-text-primary">
                Enter your email address
              </h2>
              <p className="text-xs text-text-secondary leading-relaxed">
                We will email you a one-time sign-in link to start a new application or resume your saved draft.
              </p>
            </div>

            <Field error={error || undefined} required>
              <Label>Primary Email Address</Label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-text-muted">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                </div>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="engineer@domain.com"
                  className="pl-9"
                  autoComplete="email"
                  autoFocus
                  required
                />
              </div>
            </Field>

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                isLoading={isLoading}
                loadingText="Sending link..."
              >
                <span>Continue to Application</span>
                <ArrowRight className="h-4 w-4 ml-1" aria-hidden="true" />
              </Button>
            </div>

            <p className="text-xs text-text-muted text-center">
              By continuing, you agree to the Kybern Academy Terms of Admission and Privacy Policy.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
