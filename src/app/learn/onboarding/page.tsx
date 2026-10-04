"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  useEnrollments,
  QueryState,
  NoEnrollments,
} from "@/components/academy/workspace";
import {
  listCourseClassSessions,
  getPublishedCourseCurriculum,
} from "@/lib/api/academy";
import { formatDate } from "@/lib/format";
import { useAuth } from "@/hooks/use-auth";
import {
  Sparkles,
  CalendarDays,
  CloudCog,
  Video,
  LifeBuoy,
  ArrowRight,
  ArrowDown,
  Info,
  Check,
} from "lucide-react";
export default function Page() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/login?redirect=/learn/onboarding");
    }
  }, [authLoading, isAuthenticated, router]);
  const [checked, setChecked] = useState<number[]>([]);
  const query = useEnrollments();
  const enrollment = query.data?.data.enrollments.find(
    (e) => e.status === "active",
  );
  const id = enrollment?.courseId;
  const sessions = useQuery({
    queryKey: ["course", id, "sessions"],
    queryFn: () => listCourseClassSessions(id!),
    enabled: !!id,
  });
  const curriculum = useQuery({
    queryKey: ["course", id, "curriculum"],
    queryFn: () => getPublishedCourseCurriculum(id!),
    enabled: !!id,
  });
  const [now] = useState(() => Date.now());
  if (!authLoading && !isAuthenticated) {
    return null;
  }
  const next = sessions.data?.data
    .filter(
      (s) =>
        s.status === "live" ||
        (s.status === "scheduled" && new Date(s.endsAt).getTime() > now),
    )
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0];
  const tasks = [
    {
      title: "Review your account",
      description: "Check your email and notification preferences.",
      href: "/learn/settings",
    },
    {
      title: "Explore your course workspace",
      description: "Review the curriculum and your instructor’s materials.",
      href: `/learn/courses/${id}`,
    },
    {
      title: "Check your live schedule",
      description: "Make time for the upcoming instructor-led classes.",
      href: `/learn/courses/${id}?view=schedule`,
    },
    {
      title: "Meet your cohort",
      description: "Introduce yourself and ask your first question.",
      href: "/learn/discussions",
    },
  ];
  const downloadCalendar = () => {
    if (!next) return;
    const date = (s: string) =>
      new Date(s)
        .toISOString()
        .replace(/[-:]/g, "")
        .replace(/\.\d{3}/, "");
    const escape = (value: string) =>
      value
        .replaceAll(String.fromCharCode(92), String.fromCharCode(92, 92))
        .replaceAll("\n", String.fromCharCode(92) + "n")
        .replaceAll(",", String.fromCharCode(92) + ",")
        .replaceAll(";", String.fromCharCode(92) + ";");
    const url = URL.createObjectURL(
      new Blob(
        [
          `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Kybern//Academy//EN\r\nBEGIN:VEVENT\r\nUID:${next.id}@kybern-academy\r\nDTSTAMP:${date(new Date().toISOString())}\r\nDTSTART:${date(next.startsAt)}\r\nDTEND:${date(next.endsAt)}\r\nSUMMARY:${escape(next.title)}\r\nEND:VEVENT\r\nEND:VCALENDAR`,
        ],
        { type: "text/calendar" },
      ),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "academy-session.ics";
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div className="academy-workspace academy-onboarding max-w-[1120px]">
      <QueryState
        pending={query.isLoading}
        error={query.error}
        retry={() => {
          void query.refetch();
        }}
      >
        {!enrollment ? (
          <NoEnrollments />
        ) : (
          <>
            <section className="relative mb-5 overflow-hidden rounded-[14px] border border-border-default bg-surface-inverse p-5 text-text-inverse sm:p-8">
              <div className="absolute -right-10 -top-24 h-64 w-64 rounded-full border border-white/10" />
              <div className="relative">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-action-highlight">
                  <Sparkles className="h-3.5 w-3.5" />
                  You’re enrolled · let’s begin
                </div>
                <h1 className="font-display mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
                  Welcome to your cohort
                  {user?.email ? `, ${user.email.split("@")[0]}` : ""}.
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/75">
                  Your learning space is ready. Set up your account, get
                  familiar with your course, and make time for your first live
                  class.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link
                    href={`/learn/courses/${id}?view=schedule`}
                    className="academy-button h-10 text-sm"
                  >
                    <CalendarDays className="h-4 w-4" />
                    See your live schedule
                  </Link>
                  <a
                    href="#setup"
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/20 px-4 text-sm font-semibold hover:bg-white/10"
                  >
                    Finish setup <ArrowDown className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </section>
            <section className="mb-5 grid gap-4 md:grid-cols-2">
              <article className="academy-card p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
                      Your cohort
                    </p>
                    <h2 className="font-display mt-2 text-lg font-bold">
                      {enrollment.course.name}
                    </h2>
                    <p className="mt-1 text-xs text-text-muted">
                      {enrollment.cohort.name}
                    </p>
                  </div>
                  <span className="academy-icon">
                    <CloudCog className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {[
                    [
                      "Course starts",
                      formatDate(
                        enrollment.cohort.startsAt,
                        "EEEE, MMM d, yyyy",
                      ),
                    ],
                    [
                      "Course ends",
                      formatDate(enrollment.cohort.endsAt, "EEEE, MMM d, yyyy"),
                    ],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="rounded-lg border border-border-default p-3"
                    >
                      <span className="text-xs text-text-muted">
                        {label}
                      </span>
                      <b className="mt-1 block text-sm">{value}</b>
                    </div>
                  ))}
                </div>
                <Link
                  href={`/learn/courses/${id}`}
                  className="academy-link mt-3 inline-flex text-xs font-semibold"
                >
                  Explore your course workspace →
                </Link>
              </article>
              <article className="academy-card p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
                      Your first live session
                    </p>
                    <h2 className="font-display mt-2 text-lg font-bold">
                      {next?.title ?? "Your first class"}
                    </h2>
                  </div>
                  <span className="rounded-md bg-surface-sage px-2.5 py-1 text-xs font-bold text-text-sage">
                    LIVE CLASS
                  </span>
                </div>
                <QueryState
                  pending={sessions.isLoading}
                  error={sessions.error}
                  retry={() => {
                    void sessions.refetch();
                  }}
                >
                  <div className="mt-3 flex gap-3">
                    <span className="academy-icon h-10 w-10 bg-surface-soft">
                      <Video className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold">
                        {next
                          ? formatDate(next.startsAt, "EEEE, MMMM d · HH:mm")
                          : "No upcoming class scheduled yet."}
                      </p>
                      {next && (
                        <p className="mt-1 text-xs text-text-muted">
                          {formatDate(next.endsAt, "HH:mm")} end · Local time
                        </p>
                      )}
                    </div>
                  </div>
                </QueryState>
                <div className="mt-3 rounded-lg border border-action-primary/25 bg-surface-gold p-3">
                  <p className="flex items-start gap-2 text-xs leading-relaxed text-text-accent">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    Classes are live and instructor-led. Session recordings
                    appear after your instructor publishes them.
                  </p>
                </div>
                <div className="mt-3 flex gap-2">
                  <Link
                    className="academy-dark-button text-xs h-9 px-3.5"
                    href={`/learn/courses/${id}?view=schedule`}
                  >
                    <Video className="h-3.5 w-3.5" />
                    Session details
                  </Link>
                  <button
                    disabled={!next}
                    onClick={downloadCalendar}
                    className="academy-outline h-9 text-xs px-3.5"
                  >
                    Add to calendar
                  </button>
                </div>
              </article>
            </section>
            <div className="grid gap-4 lg:grid-cols-[1.1fr_.9fr]">
              <section id="setup" className="academy-card p-4 sm:p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="font-display text-base font-bold">
                      Get set up
                    </h2>
                    <p className="mt-1 text-xs text-text-muted">
                      A few quick steps before your first class.
                    </p>
                  </div>
                  <span className="rounded-md bg-surface-soft px-2.5 py-1 text-xs font-semibold text-text-secondary">
                    {checked.length} of 4 complete
                  </span>
                </div>
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-surface-soft">
                  <div
                    className="h-full rounded-full bg-action-primary transition-all"
                    style={{ width: `${(checked.length / 4) * 100}%` }}
                  />
                </div>
                <div className="mt-3 divide-y divide-border-default">
                  {tasks.map((t, i) => (
                    <div key={t.title} className="flex items-start gap-3 py-3">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={checked.includes(i)}
                        aria-label={`Mark ${t.title.toLowerCase()} complete`}
                        onClick={() =>
                          setChecked(
                            checked.includes(i)
                              ? checked.filter((n) => n !== i)
                              : [...checked, i],
                          )
                        }
                        className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded border ${checked.includes(i) ? "border-action-primary bg-action-primary text-action-primary-foreground" : "border-border-default"}`}
                      >
                        {checked.includes(i) && <Check className="h-3 w-3" />}
                      </button>
                      <div className="flex-1">
                        <b className="text-sm font-semibold">{t.title}</b>
                        <p className="mt-1 text-xs leading-relaxed text-text-muted">
                          {t.description}
                        </p>
                        <Link
                          href={t.href}
                          className="academy-link mt-1.5 inline-block text-xs font-semibold"
                        >
                          Open →
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
                <Link
                  href="/learn"
                  className="academy-dark-button mt-4 h-10 text-sm"
                >
                  Continue to your learning space{" "}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <p className="mt-2 text-xs text-text-muted">
                  Checklist progress is for this visit.
                </p>
              </section>
              <aside className="space-y-4 lg:sticky lg:top-24 self-start">
                <section className="academy-card p-4 sm:p-5">
                  <div className="flex justify-between">
                    <div>
                      <h2 className="font-display text-base font-bold">
                        Your first week
                      </h2>
                      <p className="mt-1 text-xs text-text-muted">
                        The rhythm of a live learning week.
                      </p>
                    </div>
                    <span className="academy-icon">
                      <CalendarDays className="h-4 w-4" />
                    </span>
                  </div>
                  <QueryState
                    pending={curriculum.isLoading}
                    error={curriculum.error}
                    retry={() => {
                      void curriculum.refetch();
                    }}
                  >
                    {(curriculum.data?.data?.weeks ?? [])
                      .slice()
                      .sort((a, b) => a.position - b.position)
                      .slice(0, 1)
                      .map((w) => (
                        <div
                          key={w.id}
                          className="mt-4 border-l-2 border-action-primary pl-3"
                        >
                          <b className="block text-sm font-semibold">{w.title}</b>
                          <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                            {w.summary}
                          </p>
                          <Link
                            href={`/learn/courses/${id}?week=${w.position}`}
                            className="academy-link mt-2 inline-flex text-xs font-semibold"
                          >
                            Open first module →
                          </Link>
                        </div>
                      ))}
                    {curriculum.data?.data?.weeks?.length === 0 && (
                      <p className="mt-4 text-xs text-text-secondary">
                        Your first module has not been published yet.
                      </p>
                    )}
                  </QueryState>
                  <Link
                    href={`/learn/courses/${id}?view=schedule`}
                    className="academy-link mt-4 inline-flex text-xs font-semibold"
                  >
                    Open full cohort schedule →
                  </Link>
                </section>
                <section className="academy-card p-4">
                  <div className="flex gap-3">
                    <span className="academy-icon h-9 w-9 bg-surface-sage text-text-sage">
                      <LifeBuoy className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold">Need a hand?</h3>
                      <p className="mt-1 text-xs leading-relaxed text-text-muted">
                        Your cohort can help with access, schedule, or getting
                        ready for class.
                      </p>
                      <Link
                        href="/learn/discussions"
                        className="academy-link mt-2 inline-flex text-xs font-semibold"
                      >
                        Ask your cohort →
                      </Link>
                    </div>
                  </div>
                </section>
              </aside>
            </div>
          </>
        )}
      </QueryState>
    </div>
  );
}
