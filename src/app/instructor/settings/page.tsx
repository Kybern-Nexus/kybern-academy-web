"use client";
import { ProfileEditor } from "@/components/account/profile-editor";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import {
  Mail,
  KeyRound,
  MonitorCheck,
  BellRing,
  ShieldCheck,
  LogOut,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { requestPasswordReset } from "@/lib/api/auth";
import { InstructorHeader } from "@/components/instructor/workspace-parts";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
export default function SettingsPage() {
  const auth = useAuth(),
    router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const reset = useMutation({
      mutationFn: () => requestPasswordReset(auth.user!.email),
    }),
    logout = useMutation({
      mutationFn: auth.logout,
      onSuccess: () => router.replace("/login"),
    });
  return (
    <main className="instructor-workspace max-w-[1120px]">
      <InstructorHeader
        eyebrow="Your account"
        title="Account & security"
        description="Review your sign-in identity and keep access to your instructor workspace safe."
      />
      <div className="mb-5">
        <ProfileEditor />
      </div>
      <section className="academy-card overflow-hidden">
        <div className="flex items-center gap-3 border-b border-border-default p-5">
          <span className="academy-icon h-11 w-11 rounded-full bg-surface-sage text-text-sage">
            {auth.user?.email.slice(0, 2).toUpperCase()}
          </span>
          <div>
            <p className="font-display text-base font-bold">
              {auth.user?.email}
            </p>
            <p className="mt-1 text-xs text-text-muted">
              Instructor workspace identity
            </p>
          </div>
          <span className="ml-auto rounded-full bg-surface-sage px-2.5 py-1 text-xs font-bold capitalize text-text-sage">
            {auth.user?.status} account
          </span>
        </div>
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <div className="rounded-xl border border-border-default p-4 sm:p-5">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <Mail className="h-4 w-4 text-text-accent" />
              Sign-in email
            </h2>
            <p className="mt-3 break-all font-mono text-sm font-medium">
              {auth.user?.email}
            </p>
            <p className="mt-2 text-xs font-semibold text-text-sage">
              {auth.user?.emailVerifiedAt
                ? "Email verified"
                : "Email not verified"}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-text-muted">
              Your email is managed by Kybern Identity. Contact an administrator
              if it needs to change.
            </p>
          </div>
          <div className="rounded-xl border border-border-default p-4 sm:p-5">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <KeyRound className="h-4 w-4 text-text-accent" />
              Password
            </h2>
            <p className="mt-3 text-sm font-semibold">
              Reset with a secure email link
            </p>
            <p className="mt-1 text-sm leading-relaxed text-text-muted">
              The one-time link lets you choose a new password. Completing a
              reset signs out existing sessions.
            </p>
            <button
              className="academy-outline mt-3 h-9 px-3.5 text-xs sm:text-sm font-semibold"
              disabled={reset.isPending}
              onClick={() => reset.mutate()}
            >
              Send password reset link
            </button>
            {reset.isSuccess && (
              <p
                role="status"
                className="mt-2 text-xs font-semibold text-text-sage"
              >
                If your account is eligible, a reset email will be sent.
              </p>
            )}
            {reset.error && (
              <p
                role="alert"
                className="mt-2 text-xs font-semibold text-status-danger"
              >
                Unable to request a reset. Please try again.
              </p>
            )}
          </div>
        </div>
        <p className="mx-5 mb-5 rounded-lg bg-surface-soft p-3.5 text-sm leading-relaxed text-text-secondary">
          Display name and course assignments are managed by Academy
          administrators. Your personal details can be updated above.
        </p>
      </section>
      <section className="mt-4 grid gap-4 lg:grid-cols-2">
        <article className="academy-card p-5">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <MonitorCheck className="h-4 w-4 text-text-sage" />
            This browser session
          </h2>
          <p className="mt-1 text-xs text-text-muted">
            Your current sign-in · Active
          </p>
          <p className="mt-3 text-sm leading-relaxed text-text-secondary">
            Sign out of Kybern Academy on this browser. Other sessions, if any,
            aren’t listed here.
          </p>
          <button
            className="academy-outline mt-3 h-9 px-3.5 text-xs sm:text-sm font-semibold inline-flex items-center gap-2"
            onClick={() => setConfirm(true)}
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </article>
        <article className="academy-card p-5">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <BellRing className="h-4 w-4 text-text-accent" />
            Notifications
          </h2>
          <p className="mt-1 text-xs text-text-muted">
            Updates for your teaching courses
          </p>
          <p className="mt-3 text-sm leading-relaxed text-text-secondary">
            Choose course updates, coursework, and discussion notifications.
            Email choices are saved for future delivery.
          </p>
          <Link
            href="/instructor/notifications"
            className="academy-dark-button mt-3 h-9 px-3.5 text-xs sm:text-sm font-semibold inline-flex items-center"
          >
            Manage notifications
          </Link>
        </article>
      </section>
      <section className="academy-card mt-4 flex gap-3 p-4 sm:p-5">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-text-sage" />
        <div>
          <h2 className="text-base font-bold">
            Your access stays course-scoped
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-text-secondary">
            Instructor tools and learner records are available only for courses
            assigned to your account. Role and course access changes are handled
            by authorized administrators.
          </p>
        </div>
      </section>
      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent className="bg-surface-card">
          <DialogTitle>Sign out of this browser?</DialogTitle>
          <DialogDescription>
            You’ll need to sign in again to use your teaching workspace.
          </DialogDescription>
          {logout.error && (
            <p role="alert" className="mt-3 text-status-danger">
              Unable to sign out. Please try again.
            </p>
          )}
          <div className="mt-4 flex gap-2">
            <button
              className="academy-outline"
              onClick={() => setConfirm(false)}
            >
              Cancel
            </button>
            <button
              className="academy-dark-button"
              disabled={logout.isPending}
              onClick={() => logout.mutate()}
            >
              Sign out
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
