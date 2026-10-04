"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  useEnrollments,
  QueryState,
  NoEnrollments,
} from "@/components/academy/workspace";
import {
  getMyCapstone,
  saveCapstoneDraft,
  submitCapstoneRevision,
} from "@/lib/api/academy";
import type { components } from "@/lib/api/schema";
import { isKybernApiError } from "@/lib/errors";
import { formatDate } from "@/lib/format";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import Link from "next/link";
import {
  Award,
  FileBadge2,
  GitBranch,
  Network,
  MonitorPlay,
  ArrowUpRight,
  Pencil,
  Send,
  LockKeyhole,
  Check,
  Hourglass,
} from "lucide-react";
type Capstone = components["schemas"]["Capstone"];
function Project({ id, capstone }: { id: string; capstone: Capstone | null }) {
  const cache = useQueryClient();
  const [confirm, setConfirm] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    title: capstone?.title ?? "",
    description: capstone?.description ?? "",
    repositoryUrl: capstone?.repositoryUrl ?? "",
    architectureDiagramUrl: capstone?.architectureDiagramUrl ?? "",
    liveDemoUrl: capstone?.liveDemoUrl ?? "",
    linkedinUrl: capstone?.linkedinUrl ?? "",
    githubUrl: capstone?.githubUrl ?? "",
  });
  const update = (result: components["schemas"]["CapstoneSuccess"]) => {
    cache.setQueryData(["capstone", id], result);
    setEditing(false);
    setConfirm(false);
  };
  const save = useMutation({
    mutationFn: () =>
      saveCapstoneDraft(id, {
        ...form,
        expectedUpdatedAt: capstone?.updatedAt,
      }),
    onSuccess: update,
  });
  const submit = useMutation({
    mutationFn: () =>
      submitCapstoneRevision(id, { expectedUpdatedAt: capstone!.updatedAt }),
    onSuccess: update,
  });
  const editable =
    !capstone ||
    capstone.status === "draft" ||
    capstone.status === "changes_requested";
  const resources = [
    {
      label: "Source repository",
      url: capstone?.repositoryUrl,
      icon: GitBranch,
    },
    {
      label: "Architecture diagram",
      url: capstone?.architectureDiagramUrl,
      icon: Network,
    },
    { label: "Live demo", url: capstone?.liveDemoUrl, icon: MonitorPlay },
  ];
  return (
    <>
      <div className="mb-5 flex items-start gap-3 rounded-xl border border-action-primary/25 bg-surface-gold p-4 text-text-accent">
        <Hourglass className="mt-0.5 h-4 w-4 shrink-0" />
        <div>
          <b className="block text-sm capitalize font-semibold">
            {capstone?.status.replaceAll("_", " ") ?? "Prepare your capstone"}
          </b>
          <p className="mt-1 text-xs leading-relaxed opacity-85">
            {capstone?.status === "approved"
              ? "Your capstone has been approved. Review your feedback and project details below."
              : capstone?.status === "submitted"
                ? "Your capstone is with the review team. We’ll notify you when a decision is ready."
                : capstone?.status === "changes_requested"
                  ? "Your reviewer left feedback. Update your draft and submit a new revision when it’s ready."
                  : "Add your project details and submit when your work is ready."}
          </p>
        </div>
      </div>
      <section className="mb-5 grid gap-4 md:grid-cols-[1.25fr_.75fr]">
        <article className="academy-card p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.14em] text-text-muted">
                Capstone project
              </p>
              <h2 className="font-display mt-2 text-xl font-bold">
                {capstone?.title || "Your capstone project"}
              </h2>
              <p className="mt-1 text-xs text-text-muted">
                {capstone
                  ? `Updated ${formatDate(capstone.updatedAt)}`
                  : "No draft saved yet"}
              </p>
            </div>
            <span className="rounded-md bg-surface-gold px-2.5 py-1 text-xs font-bold capitalize text-text-accent">
              {capstone?.status.replaceAll("_", " ") ?? "Not started"}
            </span>
          </div>
          <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-text-secondary">
            {capstone?.description ||
              "Bring your work together in a project you’re ready to share."}
          </p>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {resources.map(({ label, url, icon: Icon }) =>
              url ? (
                <a
                  key={label}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[58px] items-center gap-2.5 rounded-lg border border-border-default p-3 hover:border-action-primary transition-colors"
                >
                  <Icon className="h-4 w-4 text-text-accent shrink-0" />
                  <span className="min-w-0 flex-1">
                    <b className="block text-xs font-semibold truncate">{label}</b>
                    <small className="text-xs text-text-muted">
                      Opens new tab
                    </small>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                </a>
              ) : (
                <div
                  key={label}
                  className="flex min-h-[58px] items-center gap-2.5 rounded-lg border border-border-default p-3"
                >
                  <Icon className="h-4 w-4 text-text-muted shrink-0" />
                  <span>
                    <b className="block text-xs font-semibold">{label}</b>
                    <small className="text-xs text-text-muted">
                      Not provided
                    </small>
                  </span>
                </div>
              ),
            )}
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {editable && (
              <>
                <button
                  className="academy-outline h-9 text-xs sm:text-sm font-medium"
                  onClick={() => setEditing(true)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  {capstone ? "Edit capstone draft" : "Add project details"}
                </button>
                {capstone && (
                  <button
                    className="academy-button h-9 text-xs sm:text-sm font-medium"
                    onClick={() => setConfirm(true)}
                  >
                    <Send className="h-3.5 w-3.5" />
                    Submit for review
                  </button>
                )}
              </>
            )}
            {capstone?.status === "approved" && (
              <Link href="/alumni" className="academy-outline h-9 text-xs sm:text-sm font-medium">
                Explore alumni →
              </Link>
            )}
          </div>
        </article>
        <article className="academy-card p-4 sm:p-5">
          <div className="flex justify-between">
            <div>
              <h2 className="font-display text-base font-bold">
                Graduation path
              </h2>
              <p className="mt-1 text-xs text-text-muted">
                A clear view of the final steps.
              </p>
            </div>
            <Award className="h-4 w-4 text-text-accent" />
          </div>
          <div className="mt-5">
            {[
              {
                label: "Core coursework",
                description: "Assignments and weekly modules",
                status: "View progress",
                done: false,
              },
              {
                label: "Attendance",
                description: "Your live participation record",
                status: "View progress",
                done: false,
              },
              {
                label: "Capstone review",
                description: "Submit a revision and receive approval",
                status: capstone?.status.replaceAll("_", " ") ?? "Not started",
                done: capstone?.status === "approved",
              },
              {
                label: "Graduation record",
                description: "Completion is managed by the Academy",
                status: "Contact your instructor",
                done: false,
              },
            ].map((step, i) => (
              <div className="flex gap-3 pb-4 last:pb-0" key={step.label}>
                <div className="flex flex-col items-center">
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${step.done ? "bg-surface-sage text-text-sage" : "bg-surface-soft text-text-muted"}`}
                  >
                    {step.done ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <LockKeyhole className="h-3.5 w-3.5" />
                    )}
                  </span>
                  {i < 3 && (
                    <span className="my-1 w-px flex-1 bg-border-default" />
                  )}
                </div>
                <div className="pb-1">
                  <b className="block text-sm font-semibold">{step.label}</b>
                  <p className="mt-0.5 text-xs text-text-muted">
                    {step.description}
                  </p>
                  {step.status === "View progress" ||
                  step.status === "Contact your instructor" ? (
                    <Link
                      className="mt-1 inline-block text-xs font-bold text-text-accent hover:underline"
                      href={
                        step.status === "View progress"
                          ? "/learn/progress"
                          : "/learn/discussions"
                      }
                    >
                      {step.status} →
                    </Link>
                  ) : (
                    <span className="mt-1 inline-block text-xs font-bold capitalize text-text-accent">
                      {step.status}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
          <Link
            href="/learn/progress"
            className="academy-link mt-4 inline-block text-xs sm:text-sm font-medium"
          >
            Review course progress →
          </Link>
        </article>
      </section>
      <div className="grid gap-4 lg:grid-cols-[1.2fr_.8fr]">
        <section className="academy-card p-4 sm:p-5">
          <div className="flex justify-between">
            <div>
              <h2 className="font-display text-base font-bold">
                Review history
              </h2>
              <p className="mt-1 text-xs text-text-muted">
                Every review is attached to the submitted revision.
              </p>
            </div>
            <span className="rounded-md bg-surface-soft px-2.5 py-1 text-xs font-bold text-text-secondary">
              {capstone?.revisions.length ?? 0} revisions
            </span>
          </div>
          <div className="mt-5">
            {capstone?.reviews.length ? (
              capstone.reviews.map((r) => (
                <article
                  key={r.id}
                  className="relative border-l border-border-default pb-5 pl-5"
                >
                  <span className="absolute -left-1 top-1.5 h-2 w-2 rounded-full bg-action-primary" />
                  <b className="text-sm font-bold capitalize">
                    {r.decision.replaceAll("_", " ")}
                  </b>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-text-secondary">
                    {r.feedback}
                  </p>
                  <p className="mt-2 text-xs text-text-muted">
                    {formatDate(r.decidedAt)}
                  </p>
                </article>
              ))
            ) : (
              <div className="rounded-lg border border-dashed border-border-default p-5 text-center">
                <b className="text-sm font-semibold">No reviews yet</b>
                <p className="mt-1 text-xs text-text-muted">
                  Your review history appears here after your capstone is
                  reviewed.
                </p>
              </div>
            )}
            {capstone?.revisions.map((r) => (
              <p
                key={r.id}
                className="mt-3 border-t border-border-default pt-3 text-xs text-text-muted"
              >
                Revision {r.revisionNumber} · Submitted{" "}
                {formatDate(r.submittedAt)}
              </p>
            ))}
          </div>
        </section>
        <aside className="space-y-4 xl:sticky xl:top-24 self-start">
          <section className="academy-card p-4 sm:p-5">
            <div className="flex justify-between gap-2">
              <h2 className="font-display text-base font-bold">
                Your graduate profile
              </h2>
              <span className="rounded-md bg-surface-soft px-2.5 py-1 text-xs font-medium text-text-secondary">
                Public directory
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-text-secondary">
              Published graduate profiles and their capstone work are available
              in the alumni directory.
            </p>
            <Link
              href="/alumni"
              className="academy-outline mt-4 h-9 text-xs sm:text-sm font-medium"
            >
              Explore alumni →
            </Link>
          </section>
          <section className="academy-card overflow-hidden">
            <div className="flex items-center gap-2 border-b border-border-default px-4 py-3">
              <FileBadge2 className="h-4 w-4 text-text-accent" />
              <div>
                <h2 className="font-display text-sm font-bold">
                  Certificate
                </h2>
                <p className="text-xs text-text-muted">
                  A graduation keepsake
                </p>
              </div>
            </div>
            <div className="p-4 sm:p-5">
              <div className="relative overflow-hidden rounded-lg border border-action-primary/25 bg-surface-gold p-4 text-center">
                <div className="absolute -right-5 -top-5 h-16 w-16 rounded-full border border-action-primary/20" />
                <span className="font-display text-xs font-extrabold tracking-wider">
                  KYBERN <span className="text-text-accent">ACADEMY</span>
                </span>
                <div className="mx-auto my-3 h-px w-12 bg-action-primary" />
                <FileBadge2 className="mx-auto h-9 w-9 text-text-accent" />
                <p className="mt-3 text-sm font-semibold">
                  Certificate issuance unavailable
                </p>
                <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                  Contact your Academy instructor for graduation documentation.
                </p>
              </div>
              <p className="mt-3 text-center text-xs leading-relaxed text-text-muted">
                Certificate issuance and download are not currently available.
              </p>
            </div>
          </section>
        </aside>
      </div>
      <Dialog open={editing} onOpenChange={setEditing}>
        <DialogContent className="max-w-[620px]">
          <DialogTitle>Edit project details</DialogTitle>
          <DialogDescription>
            Save your capstone draft before submitting a revision.
          </DialogDescription>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              save.mutate();
            }}
            className="mt-5 grid gap-3 sm:grid-cols-2"
          >
            {(
              [
                ["title", "Project title"],
                ["description", "Project overview"],
                ["architectureDiagramUrl", "Architecture diagram URL"],
                ["liveDemoUrl", "Live demo URL"],
                ["repositoryUrl", "Repository URL"],
                ["githubUrl", "GitHub profile"],
                ["linkedinUrl", "LinkedIn profile"],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className={`text-xs font-semibold text-text-secondary ${key === "title" || key === "description" || key === "linkedinUrl" ? "sm:col-span-2" : ""}`}
              >
                {label}
                {key === "description" ? (
                  <textarea
                    className="academy-input mt-1.5 min-h-24"
                    required
                    value={form[key]}
                    onChange={(e) =>
                      setForm({ ...form, [key]: e.target.value })
                    }
                  />
                ) : (
                  <input
                    className="academy-input mt-1.5"
                    type={key === "title" ? "text" : "url"}
                    required={key === "title" || key === "repositoryUrl"}
                    value={form[key]}
                    onChange={(e) =>
                      setForm({ ...form, [key]: e.target.value })
                    }
                  />
                )}
              </label>
            ))}
            <div className="flex justify-end gap-2 border-t border-border-default pt-4 sm:col-span-2">
              <button
                type="button"
                className="academy-outline h-9 text-xs sm:text-sm font-medium"
                onClick={() => setEditing(false)}
              >
                Cancel
              </button>
              <button
                className="academy-dark-button h-9 text-xs sm:text-sm font-medium"
                disabled={save.isPending}
              >
                {save.isPending ? "Saving…" : "Save draft"}
              </button>
            </div>
            {save.isError && (
              <p
                role="alert"
                className="text-xs text-status-danger sm:col-span-2"
              >
                Unable to save. Your form is preserved; check your connection
                and try again.
              </p>
            )}
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent className="max-w-[420px]">
          <DialogTitle>Submit this revision?</DialogTitle>
          <DialogDescription className="text-sm leading-relaxed">
            We’ll snapshot your saved project details and send this revision to
            the review team. You can make a new revision if changes are
            requested.
          </DialogDescription>
          <DialogFooter>
            <button
              className="academy-outline h-9 text-xs sm:text-sm font-medium"
              onClick={() => setConfirm(false)}
              disabled={submit.isPending}
            >
              Keep editing
            </button>
            <button
              className="academy-button h-9 text-xs sm:text-sm font-medium"
              onClick={() => submit.mutate()}
              disabled={submit.isPending}
            >
              {submit.isPending ? "Submitting…" : "Submit for review"}
            </button>
          </DialogFooter>
          {submit.isError && (
            <p role="alert" className="mt-3 text-xs text-status-danger">
              Unable to submit. Please try again.
            </p>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
export default function Page() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/login?redirect=/learn/graduation");
    }
  }, [authLoading, isAuthenticated, router]);
  const enrollments = useEnrollments();
  const [selected, setSelected] = useState("");
  const items = enrollments.data?.data.enrollments ?? [];
  const enrollment = items.find((e) => e.id === selected) ?? items[0];
  const id = enrollment?.id;
  const capstone = useQuery({
    queryKey: ["capstone", id],
    queryFn: async () => {
      try {
        return await getMyCapstone(id!);
      } catch (error) {
        if (isKybernApiError(error) && error.status === 404) return null;
        throw error;
      }
    },
    enabled: !!id,
  });
  if (!authLoading && !isAuthenticated) {
    return null;
  }
  return (
    <div className="academy-workspace academy-graduation max-w-[1160px]">
      <p className="academy-eyebrow">Your final project</p>
      <h1 className="font-display mt-2 text-[28px] font-bold tracking-[-.055em] sm:text-[34px]">
        Capstone & graduation
      </h1>
      <p className="mb-5 mt-1 text-sm text-text-secondary">
        Bring your work together, submit it for review, and follow its progress.
      </p>
      <QueryState
        pending={enrollments.isLoading}
        error={enrollments.error}
        retry={() => {
          void enrollments.refetch();
        }}
      >
        {enrollments.isSuccess && !enrollment ? (
          <NoEnrollments />
        ) : (
          <>
            <label className="mb-5 block max-w-md text-xs font-semibold text-text-secondary">
              Enrollment
              <select
                className="academy-input mt-2"
                value={enrollment.id}
                onChange={(e) => setSelected(e.target.value)}
              >
                {items.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.course.name} · {e.cohort.name}
                  </option>
                ))}
              </select>
            </label>
            <QueryState
              pending={capstone.isLoading}
              error={capstone.error}
              retry={() => {
                void capstone.refetch();
              }}
            >
              <Project
                key={`${id}:${capstone.data?.data.updatedAt ?? "new"}`}
                id={id!}
                capstone={capstone.data?.data ?? null}
              />
            </QueryState>
          </>
        )}
      </QueryState>
    </div>
  );
}
