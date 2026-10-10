"use client";
import { ProfileEditor } from "@/components/account/profile-editor";
import { Suspense, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/providers/theme-provider";
import {
  getNotificationPreferences,
  replaceNotificationPreferences,
} from "@/lib/api/academy";
import type { components } from "@/lib/api/schema";
import { QueryState, useEnrollments } from "@/components/academy/workspace";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  UserRound,
  BellRing,
  SunMoon,
  Shield,
  LifeBuoy,
  Mail,
  LockKeyhole,
  CalendarDays,
  ClipboardCheck,
  MessagesSquare,
  LogOut,
  Monitor,
} from "lucide-react";
function SettingsContent() {
  const params = useSearchParams();
  const { user, logout } = useAuth();
  const [localTab, setTab] = useState<string | null>(null);
  const requestedTab = params.get("tab");
  const tab =
    localTab ??
    (["profile", "notifications", "appearance", "security"].includes(
      requestedTab ?? "",
    )
      ? requestedTab
      : "profile");
  const [logoutError, setLogoutError] = useState(false);
  const enrollments = useEnrollments();
  const enrollment = enrollments.data?.data.enrollments.find(
    (e) => e.status === "active",
  );
  const { theme, setTheme } = useTheme();
  const cache = useQueryClient();
  const [draft, setDraft] = useState<
    components["schemas"]["NotificationPreferences"] | null
  >(null);
  const query = useQuery({
    queryKey: ["notification-preferences"],
    queryFn: getNotificationPreferences,
  });
  const preferences = draft ?? query.data?.data;
  const save = useMutation({
    mutationFn: replaceNotificationPreferences,
    onSuccess: (result) => {
      cache.setQueryData(["notification-preferences"], result);
      setDraft(null);
    },
  });
  return (
    <div className="academy-workspace max-w-[1240px]">
      <div className="mb-6 border-b border-border-default pb-5">
        <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-text-muted">
          ACCOUNT{" "}
          <span className="h-1.5 w-1.5 rounded-full bg-action-primary" />{" "}
          LEARNER SETTINGS
        </p>
        <h1 className="font-display text-2xl font-extrabold tracking-[-.045em] sm:text-3xl">
          Profile & settings
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-text-secondary">
          Manage your account details, notification preferences, and how your
          learning space looks.
        </p>
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="academy-card p-2.5 lg:sticky lg:top-24">
          <p className="px-3 pb-2 pt-2 text-xs font-bold uppercase tracking-[.14em] text-text-muted">
            Settings
          </p>
          <nav className="space-y-1" aria-label="Settings sections">
            {[
              { id: "profile", label: "Profile", icon: UserRound },
              { id: "notifications", label: "Notifications", icon: BellRing },
              { id: "appearance", label: "Appearance", icon: SunMoon },
              { id: "security", label: "Security", icon: Shield },
            ].map((t) => (
              <button
                key={t.id}
                aria-pressed={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`flex h-10 w-full items-center gap-2.5 rounded-lg px-3 text-left text-sm font-semibold transition-colors ${tab === t.id ? "bg-surface-gold text-text-accent" : "text-text-secondary hover:bg-surface-soft"}`}
              >
                <t.icon className="h-4 w-4 shrink-0" />
                {t.label}
              </button>
            ))}
          </nav>
          <div className="mx-2.5 my-3 border-t border-border-default" />
          <a
            href="mailto:academy@kybern.io?subject=Account%20support"
            className="flex h-10 items-center gap-2.5 rounded-lg px-3 text-sm font-semibold text-text-secondary hover:bg-surface-soft transition-colors"
          >
            <LifeBuoy className="h-4 w-4 shrink-0" />
            Account support
          </a>
        </aside>
        <div className="min-w-0">
          {tab === "profile" && (
            <section>
              <div className="mb-5">
                <ProfileEditor />
              </div>
              <div className="academy-card overflow-hidden">
                <div className="border-b border-border-default p-4 sm:p-5">
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-surface-gold text-sm font-bold text-text-accent">
                      {user?.email?.slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <h2 className="text-base font-bold">Your profile</h2>
                      <p className="mt-1 text-xs text-text-muted">
                        The account connected to your Academy learning.
                      </p>
                    </div>
                    <span className="ml-auto rounded-full bg-surface-sage px-2.5 py-1 text-xs font-bold text-text-sage">
                      {user?.status}
                    </span>
                  </div>
                </div>
                <dl className="divide-y divide-border-default">
                  {[
                    ["Email address", "Used for signing in", user?.email],
                    [
                      "Learning programme",
                      "Your active enrollment",
                      enrollment?.course.name ?? "No active enrollment",
                    ],
                    [
                      "Cohort",
                      "Your learning community",
                      enrollment?.cohort.name ?? "No active cohort",
                    ],
                  ].map(([label, desc, value]) => (
                    <div
                      className="grid gap-2 px-4 py-3.5 sm:grid-cols-[180px_1fr_auto] sm:items-center sm:px-5"
                      key={label}
                    >
                      <dt>
                        <p className="text-sm font-semibold">{label}</p>
                        <p className="mt-0.5 text-xs text-text-muted">{desc}</p>
                      </dt>
                      <dd className="break-all text-sm font-medium">{value}</dd>
                      <span className="inline-flex items-center gap-1.5 text-xs text-text-muted">
                        <LockKeyhole className="h-3.5 w-3.5" />
                        Managed by account
                      </span>
                    </div>
                  ))}
                </dl>
                <div className="flex flex-col justify-between gap-3 border-t border-border-default bg-surface-canvas px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
                  <p className="max-w-lg text-xs sm:text-sm leading-relaxed text-text-secondary">
                    Need to correct your account email? Our support team can
                    help verify and update your account details.
                  </p>
                  <a
                    href="mailto:academy@kybern.io?subject=Update%20my%20Academy%20account%20details"
                    className="academy-outline h-9 shrink-0 text-xs sm:text-sm font-medium"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Request an update
                  </a>
                </div>
              </div>
              <p className="mt-3 rounded-lg border border-action-primary/30 bg-surface-gold px-3.5 py-3 text-xs sm:text-sm leading-relaxed text-text-accent">
                Save your personal details above. Contact Academy support for
                verified sign-in email corrections.
              </p>
            </section>
          )}
          {tab === "notifications" && (
            <section className="academy-card overflow-hidden">
              <div className="border-b border-border-default p-4 sm:p-5">
                <h2 className="text-base font-bold">
                  Notification preferences
                </h2>
                <p className="mt-1 text-xs text-text-muted">
                  Choose which Academy updates appear in your notification
                  centre and set your email preference.
                </p>
              </div>
              <QueryState
                pending={query.isLoading}
                error={query.error}
                retry={() => {
                  void query.refetch();
                }}
              >
                {preferences && (
                  <>
                    <div className="grid grid-cols-[minmax(140px,1fr)_70px_70px] border-b border-border-default bg-surface-soft px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-text-muted sm:grid-cols-[minmax(150px,1fr)_120px_120px] sm:px-5">
                      <span>Update type</span>
                      <span className="text-center">In app</span>
                      <span className="text-center">Email preference</span>
                    </div>
                    <div className="divide-y divide-border-default">
                      {(
                        [
                          {
                            key: "courseUpdates",
                            label: "Course updates",
                            description:
                              "Schedule changes, recordings, and cohort announcements",
                            icon: CalendarDays,
                          },
                          {
                            key: "coursework",
                            label: "Coursework",
                            description:
                              "Assignments, grading, and lab reviews",
                            icon: ClipboardCheck,
                          },
                          {
                            key: "discussions",
                            label: "Discussions",
                            description:
                              "Replies, mentions, and instructor endorsements",
                            icon: MessagesSquare,
                          },
                        ] as const
                      ).map(({ key, label, description, icon: Icon }) => (
                        <div
                          className="grid grid-cols-[minmax(140px,1fr)_70px_70px] items-center gap-2 px-4 py-3.5 sm:grid-cols-[minmax(150px,1fr)_120px_120px] sm:px-5"
                          key={key}
                        >
                          <div className="flex items-start gap-3">
                            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-surface-soft text-text-accent">
                              <Icon className="h-4 w-4" />
                            </span>
                            <span>
                              <b className="block text-sm font-semibold">
                                {label}
                              </b>
                              <small className="mt-0.5 block text-xs leading-normal text-text-muted">
                                {description}
                              </small>
                            </span>
                          </div>
                          {(["inApp", "email"] as const).map((channel) => (
                            <button
                              type="button"
                              role="switch"
                              aria-checked={preferences[key][channel]}
                              aria-label={`${label} ${channel === "inApp" ? "in-app notifications" : "email preference"}`}
                              key={channel}
                              className="academy-toggle mx-auto"
                              onClick={() => {
                                save.reset();
                                setDraft({
                                  ...preferences,
                                  [key]: {
                                    ...preferences[key],
                                    [channel]: !preferences[key][channel],
                                  },
                                });
                              }}
                            />
                          ))}
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-border-default bg-surface-gold px-4 py-3 text-xs sm:text-sm leading-relaxed text-text-accent">
                      Email settings are saved as your preference for future
                      delivery.{" "}
                      <b>
                        Academy email notifications are not currently delivered.
                      </b>{" "}
                      In-app preferences control your notification centre.
                    </div>
                    <div className="flex items-center justify-between border-t border-border-default px-4 py-3">
                      <span role="status" className="text-xs text-text-muted">
                        {save.isSuccess
                          ? "Preferences saved"
                          : draft
                            ? "Unsaved changes"
                            : "Your saved preferences"}
                      </span>
                      <button
                        className="academy-dark-button h-9 text-xs sm:text-sm font-medium"
                        disabled={!draft || save.isPending}
                        onClick={() =>
                          save.mutate({
                            expectedVersion: preferences.version,
                            courseUpdates: preferences.courseUpdates,
                            coursework: preferences.coursework,
                            discussions: preferences.discussions,
                          })
                        }
                      >
                        {save.isPending ? "Saving…" : "Save preferences"}
                      </button>
                    </div>
                    {save.isError && (
                      <p
                        role="alert"
                        className="p-4 text-xs text-status-danger"
                      >
                        Unable to save. Reload preferences and try again.
                      </p>
                    )}
                  </>
                )}
              </QueryState>
            </section>
          )}
          {tab === "appearance" && (
            <section className="academy-card p-4 sm:p-5">
              <h2 className="text-base font-bold">Appearance</h2>
              <p className="mt-1 text-xs text-text-muted">
                Choose the look of your learning space.
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {(["light", "dark", "system"] as const).map((t) => (
                  <button
                    key={t}
                    aria-pressed={theme === t}
                    onClick={() => setTheme(t)}
                    className={`rounded-xl border p-3.5 text-left transition-all ${theme === t ? "border-action-primary ring-1 ring-action-primary" : "border-border-default hover:border-action-primary/40"}`}
                  >
                    <div
                      className={`mb-3 flex h-24 overflow-hidden rounded-lg border border-border-default ${t === "dark" ? "bg-surface-inverse" : "bg-surface-soft"}`}
                    >
                      <div className="w-8 border-r border-border-default bg-action-primary/15" />
                      <div className="flex-1 p-3">
                        <div className="h-2 w-2/3 rounded bg-action-primary/40" />
                        <div className="mt-3 h-10 rounded border border-action-primary/20" />
                      </div>
                    </div>
                    <b className="text-sm font-bold capitalize">{t}</b>
                    <p className="mt-1 text-xs text-text-muted">
                      {t === "system" ? "Follow your device" : `${t} workspace`}
                    </p>
                  </button>
                ))}
              </div>
            </section>
          )}
          {tab === "security" && (
            <section className="space-y-4">
              <div className="academy-card p-4 sm:p-5">
                <h2 className="text-base font-bold">Account security</h2>
                <div className="mt-4 flex items-center justify-between gap-4 border-t border-border-default pt-4">
                  <div>
                    <b className="text-sm font-semibold">Password</b>
                    <p className="mt-0.5 text-xs text-text-muted">
                      Request a secure link to reset your password.
                    </p>
                  </div>
                  <Link
                    href="/forgot-password"
                    className="academy-outline h-9 text-xs sm:text-sm font-medium"
                  >
                    Reset password →
                  </Link>
                </div>
              </div>
              <div className="academy-card p-4 sm:p-5">
                <div className="flex items-center gap-2">
                  <Monitor className="h-4 w-4 text-text-accent" />
                  <h2 className="text-base font-bold">This device</h2>
                </div>
                <p className="mt-1 text-xs sm:text-sm text-text-muted">
                  You’re signed in to your Academy account in this browser.
                </p>
              </div>
              <div className="academy-card p-4 sm:p-5">
                <h2 className="text-base font-bold">Sign out</h2>
                <p className="mt-1 text-xs sm:text-sm text-text-muted">
                  End your session on this device.
                </p>
                <button
                  className="academy-outline mt-4 h-9 text-xs sm:text-sm font-medium text-status-danger hover:bg-status-danger/10"
                  onClick={async () => {
                    try {
                      await logout();
                    } catch {
                      setLogoutError(true);
                    }
                  }}
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </button>
                {logoutError && (
                  <p role="alert" className="mt-2 text-xs text-status-danger">
                    Unable to sign out. Please try again.
                  </p>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense
      fallback={<div className="academy-workspace">Loading settings…</div>}
    >
      <SettingsContent />
    </Suspense>
  );
}
