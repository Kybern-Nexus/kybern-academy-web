"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Mail, KeyRound } from "lucide-react";
import { requestPasswordSetup } from "@/lib/api/auth";
import { Button } from "@/components/ui/button";
import { Field, Input, Label } from "@/components/ui/field";

export default function PasswordSetupRequestPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || !email.trim()) return;
    setBusy(true);
    setError("");
    try {
      await requestPasswordSetup(email.trim());
      setSent(true);
    } catch {
      setError(
        "We couldn’t request your setup link. Please try again in a moment.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <section className="rounded-panel border border-border-default bg-surface-raised p-8 shadow-sm">
        <KeyRound
          className="mb-5 h-8 w-8 text-action-primary"
          aria-hidden="true"
        />
        <h1 className="text-2xl font-bold tracking-tight text-text-primary">
          {sent ? "Check your inbox" : "Set up your learner password"}
        </h1>
        <p className="mt-3 text-sm leading-6 text-text-secondary">
          {sent
            ? "If this email belongs to an eligible account without a password, you’ll receive a secure setup link. Check your spam folder too."
            : "Already confirmed your email and enrollment? Request a fresh link to create your first password. This does not create a new account or change your enrollment."}
        </p>
        {sent ? (
          <div className="mt-6 space-y-4">
            <p role="status" className="text-sm text-text-secondary">
              Request received. The link is private and works once.
            </p>
            <Button variant="secondary" onClick={() => setSent(false)}>
              Use a different email
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <Field id="setup-email" required>
              <Label>Email address</Label>
              <Input
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={busy}
              />
            </Field>
            {error && (
              <p role="alert" className="text-sm text-status-danger">
                {error}
              </p>
            )}
            <Button
              type="submit"
              isLoading={busy}
              loadingText="Requesting link…"
              className="w-full"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              Request setup link
            </Button>
          </form>
        )}
        <Link
          href="/login?redirect=%2Flearn"
          className="mt-6 inline-block rounded-control text-sm font-semibold text-action-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
        >
          Already have a password? Sign in
        </Link>
      </section>
    </main>
  );
}
