"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  ArrowUp,
  ArrowDown,
  Trash2,
  FileText,
  Eye,
  Send,
  Info,
} from "lucide-react";
import {
  createCurriculum,
  listCourseCurricula,
  getCurriculumContent,
  listCurriculumVersionReviews,
  replaceCurriculumContent,
  submitCurriculum,
  type CurriculumContent,
  type CurriculumWeekInput,
  type CurriculumMaterialInput,
  type Course,
} from "@/lib/api/academy";
import {
  useTeachingCourse,
  CourseSelection,
  TeachingCourseError,
} from "@/components/instructor/course-selection";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { isForbiddenError } from "@/lib/errors";
import { LoadingState } from "@/components/feedback/loading-state";
import { ErrorState } from "@/components/feedback/error-state";
import { useAuth } from "@/providers/auth-provider";

export default function CurriculumPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <CurriculumStudio />
    </Suspense>
  );
}
function CurriculumStudio() {
  const params = useSearchParams();
  const selection = useTeachingCourse({
    cohortId: params.get("cohort") || undefined,
    courseId: params.get("course") || undefined,
  });
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const versions = useQuery({
    queryKey: ["academy", "course", selection.courseId, "curricula"],
    queryFn: () => listCourseCurricula(selection.courseId),
    enabled: !!selection.courseId,
  });
  const versionId =
    drafts[selection.courseId] ||
    (params.get("course") === selection.courseId
      ? params.get("version")
      : "") ||
    versions.data?.data[0]?.id ||
    selection.course?.publishedCurriculumVersionId ||
    "";
  const content = useQuery({
    queryKey: ["academy", "curriculum", versionId, "content"],
    queryFn: () => getCurriculumContent(versionId),
    enabled: !!versionId,
  });
  const create = useMutation({
    mutationFn: () =>
      createCurriculum(
        selection.courseId,
        versionId ? { sourceVersionId: versionId } : undefined,
      ),
    onSuccess: (res) => {
      void versions.refetch();
      setDrafts((d) => ({ ...d, [selection.courseId]: res.data.id }));
      const route = new URLSearchParams({
        cohort: selection.cohortId,
        course: selection.courseId,
        version: res.data.id,
      });
      window.history.replaceState(
        null,
        "",
        `/instructor/curriculum?${route.toString()}`,
      );
    },
  });
  return (
    <main className="instructor-workspace max-w-[1500px]">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="academy-eyebrow">Course design</p>
          <h1 className="font-display mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
            Curriculum studio
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            {selection.course?.name ||
              "Design your course’s weekly learning path."}
          </p>
        </div>
        {(!versionId || content.data?.data.version.status === "approved") &&
          !versions.isPending && (
            <button
              className="academy-outline"
              disabled={!selection.courseId || create.isPending}
              onClick={() => create.mutate()}
            >
              {create.isPending
                ? "Creating…"
                : versionId
                  ? "Start a new version"
                  : "Create curriculum draft"}
            </button>
          )}
      </div>
      {create.isError && (
        <p role="alert" className="mb-4 text-xs text-status-danger">
          Unable to create a draft. Check your teaching access and try again.
        </p>
      )}
      {selection.cohorts.isError || selection.courses.isError ? (
        <TeachingCourseError selection={selection} />
      ) : selection.cohorts.isPending ||
        (selection.cohortId && selection.courses.isPending) ? (
        <LoadingState />
      ) : versions.isError ? (
        <ErrorState
          title="Unable to load curriculum versions"
          onRetry={() => void versions.refetch()}
        />
      ) : versions.isPending || (versionId && content.isPending) ? (
        <LoadingState />
      ) : content.isError ? (
        <div className="space-y-4">
          <div className="academy-card p-4">
            <CourseSelection selection={selection} />
          </div>
          <ErrorState
            title={
              isForbiddenError(content.error)
                ? "Teaching access required"
                : "Unable to load curriculum"
            }
            message={
              isForbiddenError(content.error)
                ? "This account cannot manage this curriculum. Select a course you teach or sign in with your instructor account."
                : "Please retry loading this curriculum."
            }
            onRetry={() => void content.refetch()}
          />
        </div>
      ) : (
        <CurriculumEditor
          key={`${selection.courseId}:${versionId}`}
          content={
            (content.data && "data" in content.data
              ? (content.data as { data: CurriculumContent }).data
              : content.data) as CurriculumContent | undefined
          }
          selection={selection}
          course={selection.course}
        />
      )}
    </main>
  );
}
function CurriculumEditor({
  content,
  selection,
}: {
  content?: CurriculumContent;
  selection: ReturnType<typeof useTeachingCourse>;
  course?: Course;
}) {
  const { user } = useAuth();
  const cache = useQueryClient();
  const [weeks, setWeeks] = useState<CurriculumWeekInput[]>(
    () =>
      content?.weeks?.map((w) => ({
        title: w.title,
        summary: w.summary,
        materials:
          w.materials?.map((m) => ({
            kind: m.kind,
            title: m.title,
            url: m.url,
            description: m.description,
          })) ?? [],
      })) || [],
  );
  const [selected, setSelected] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [notice, setNotice] = useState("");
  const [materialOpen, setMaterialOpen] = useState(false);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [remove, setRemove] = useState<{ material?: number } | null>(null);
  const [resource, setResource] = useState<CurriculumMaterialInput>({
    kind: "link",
    title: "",
    url: "",
    description: "",
  });
  const version = content?.version;
  const [reviewOffset, setReviewOffset] = useState(0);
  const reviews = useQuery({
    queryKey: [
      "academy",
      "curriculum",
      version?.id,
      "reviews",
      version?.latestReviewId,
      reviewOffset,
    ],
    queryFn: () =>
      listCurriculumVersionReviews(version!.id, {
        limit: 10,
        offset: reviewOffset,
      }),
    enabled: Boolean(version),
    refetchInterval: 60_000,
  });
  const [snapshotTime, setSnapshotTime] = useState(
    content?.version.updatedAt || "",
  );
  const editable =
    !!version &&
    version.createdByUserId === user?.id &&
    ["draft", "changes_requested"].includes(version.status);
  const week = weeks[selected];
  const save = useMutation({
    mutationFn: () =>
      replaceCurriculumContent(version!.id, {
        expectedUpdatedAt: snapshotTime,
        weeks,
      }),
    onSuccess: (res) => {
      cache.setQueryData(
        ["academy", "curriculum", version!.id, "content"],
        res,
      );
      setDirty(false);
      setSnapshotTime(res.data.version.updatedAt);
      setNotice("Curriculum draft saved.");
    },
  });
  const submit = useMutation({
    mutationFn: () => submitCurriculum(version!.id),
    onSuccess: (res) => {
      cache.setQueryData(["academy", "curriculum", version!.id, "content"], {
        data: { ...content, version: res.data },
      });
      setSubmitOpen(false);
      setNotice("Curriculum submitted for review.");
    },
  });
  const update = (next: CurriculumWeekInput[]) => {
    setWeeks(next);
    setDirty(true);
    setNotice("");
  };
  const updateWeek = (patch: Partial<CurriculumWeekInput>) =>
    update(weeks.map((w, i) => (i === selected ? { ...w, ...patch } : w)));
  const changeCourse = () =>
    !dirty ||
    window.confirm("Discard unsaved curriculum changes and switch courses?");
  const move = (delta: number) => {
    const to = selected + delta;
    if (to < 0 || to >= weeks.length) return;
    const next = [...weeks];
    [next[selected], next[to]] = [next[to], next[selected]];
    update(next);
    setSelected(to);
  };
  const statusCopy =
    version &&
    version.createdByUserId !== user?.id &&
    ["draft", "changes_requested"].includes(version.status)
      ? "Read-only · Only this version’s creator can edit it."
      : version
        ? {
            draft: "Editable · Save your work, then submit it for review.",
            changes_requested: "Edit this version and resubmit it when ready.",
            in_review:
              "Submitted for review. This version is locked while review is in progress.",
            approved: "Approved · Start a new version to make changes.",
          }[version.status]
        : "Create a draft to begin structuring weeks and learning materials.";
  return (
    <>
      {notice && (
        <p role="status" className="mb-3 text-xs text-text-sage">
          {notice}
        </p>
      )}
      {(save.isError || submit.isError) && (
        <p role="alert" className="mb-3 text-xs text-status-danger">
          Unable to save this change. Your edits are still here. If another
          editor updated this version, reload the latest content before trying
          again.
        </p>
      )}
      <div className="academy-card mb-4 flex flex-wrap items-center justify-between gap-3 p-3.5">
        <div>
          <b className="text-sm font-semibold capitalize">
            {version
              ? `${version.status.replaceAll("_", " ")} · Version ${version.versionNumber}`
              : "No curriculum draft"}
          </b>
          <p className="mt-1 text-xs text-text-muted">{statusCopy}</p>
        </div>
        {editable && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-text-muted">
              {dirty
                ? "Unsaved changes"
                : `Saved ${new Date(version.updatedAt).toLocaleString()}`}
            </span>
            <button
              className="academy-dark-button"
              disabled={
                !dirty || save.isPending || !weeks.every((w) => w.title.trim())
              }
              onClick={() => save.mutate()}
            >
              {save.isPending ? "Saving…" : "Save draft"}
            </button>
            <button
              className="academy-outline instructor-gold-button"
              disabled={dirty || !weeks.length || submit.isPending}
              onClick={() => setSubmitOpen(true)}
            >
              Submit for review
            </button>
          </div>
        )}
      </div>
      <div className="grid gap-4 xl:grid-cols-[250px_minmax(0,1fr)_300px]">
        <aside className="academy-card h-fit overflow-hidden xl:sticky xl:top-24">
          <div className="border-b border-border-default p-3.5">
            <CourseSelection
              selection={selection}
              beforeChange={changeCourse}
            />
            <p className="mt-2 text-xs text-text-muted">
              {version
                ? `Version ${version.versionNumber}`
                : "No version selected"}
            </p>
          </div>
          <div className="flex items-center justify-between p-3.5">
            <p className="text-xs font-bold uppercase text-text-muted">
              Weeks ({weeks.length})
            </p>
            <button
              aria-label="Add week"
              className="instructor-icon-button"
              disabled={!editable || weeks.length >= 104}
              onClick={() => {
                update([...weeks, { title: "", summary: "", materials: [] }]);
                setSelected(weeks.length);
              }}
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <nav
            aria-label="Curriculum weeks"
            className="max-h-[62vh] space-y-1 overflow-y-auto px-2 pb-3"
          >
            {weeks.map((w, i) => (
              <button
                key={i}
                aria-current={i === selected ? "step" : undefined}
                className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left transition-colors ${i === selected ? "bg-surface-gold text-text-accent font-semibold" : "hover:bg-surface-soft text-text-secondary"}`}
                onClick={() => setSelected(i)}
              >
                <span className="rounded-md bg-surface-soft px-2 py-1 font-mono text-xs font-semibold">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1 truncate text-xs sm:text-sm">
                  {w.title || "Untitled week"}
                </span>
                <small className="text-xs text-text-muted">
                  {w.materials?.length || 0}
                </small>
              </button>
            ))}
          </nav>
          <p className="border-t border-border-default p-3.5 text-xs leading-relaxed text-text-muted">
            Up to 104 weeks · each week supports up to 100 learning materials.
          </p>
        </aside>
        <section className="min-w-0 space-y-4">
          {week ? (
            <>
              <article className="academy-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="rounded-md bg-surface-gold px-2.5 py-1 font-mono text-xs font-semibold text-text-accent">
                      WEEK {String(selected + 1).padStart(2, "0")}
                    </span>
                    <h2 className="font-display mt-3 text-lg font-bold sm:text-xl">
                      {week.title || "Untitled week"}
                    </h2>
                    <p className="mt-1 text-xs text-text-muted">
                      Weekly module content · student-facing
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      className="instructor-icon-button"
                      aria-label="Move week earlier"
                      disabled={!editable || !selected}
                      onClick={() => move(-1)}
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      className="instructor-icon-button"
                      aria-label="Move week later"
                      disabled={!editable || selected === weeks.length - 1}
                      onClick={() => move(1)}
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      className="instructor-icon-button text-status-danger"
                      aria-label="Remove week"
                      disabled={!editable}
                      onClick={() => setRemove({})}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <label className="mt-5 block text-xs font-bold text-text-secondary">
                  Week title
                  <input
                    className="instructor-input mt-1.5"
                    maxLength={200}
                    value={week.title}
                    disabled={!editable}
                    onChange={(e) => updateWeek({ title: e.target.value })}
                  />
                </label>
                <label className="mt-3 block text-xs font-bold text-text-secondary">
                  Learning summary{" "}
                  <span className="font-normal text-text-muted">
                    · optional
                  </span>
                  <textarea
                    className="instructor-input mt-1.5"
                    rows={4}
                    maxLength={2000}
                    disabled={!editable}
                    value={week.summary || ""}
                    onChange={(e) => updateWeek({ summary: e.target.value })}
                  />
                  <span className="block text-right text-xs font-normal text-text-muted mt-1">
                    {week.summary?.length || 0} / 2000
                  </span>
                </label>
              </article>
              <article className="academy-card overflow-hidden">
                <div className="flex items-center justify-between gap-3 border-b border-border-default px-5 py-3.5">
                  <div>
                    <h3 className="font-display text-base font-bold">
                      Learning materials
                    </h3>
                    <p className="mt-1 text-xs text-text-muted">
                      Links and resources that support the week’s live
                      instruction.
                    </p>
                  </div>
                  <button
                    className="academy-outline h-9 text-xs sm:text-sm font-medium"
                    disabled={!editable || (week.materials?.length || 0) >= 100}
                    onClick={() => {
                      setResource({
                        kind: "link",
                        title: "",
                        url: "",
                        description: "",
                      });
                      setMaterialOpen(true);
                    }}
                  >
                    Add material
                  </button>
                </div>
                {week.materials?.length ? (
                  week.materials.map((m, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3.5 border-b border-border-default px-5 py-3.5"
                    >
                      <FileText className="h-4 w-4 shrink-0 text-text-accent" />
                      <div className="min-w-0 flex-1">
                        <b className="block text-sm font-semibold text-text-primary">
                          {m.title}
                        </b>
                        <a
                          href={m.url}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-0.5 block truncate text-xs text-text-accent hover:underline font-mono"
                        >
                          {m.url}
                        </a>
                        {m.description && (
                          <p className="mt-1 text-xs text-text-muted">
                            {m.description}
                          </p>
                        )}
                        <span className="mt-1 inline-block text-xs uppercase text-text-muted font-mono font-medium">
                          {m.kind}
                        </span>
                      </div>
                      <button
                        aria-label={`Remove ${m.title}`}
                        disabled={!editable}
                        className="instructor-icon-button text-status-danger"
                        onClick={() => setRemove({ material: i })}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="p-7 text-center">
                    <b className="text-sm font-semibold">
                      No materials for this week
                    </b>
                    <p className="mt-1 text-xs text-text-muted">
                      Add a link, video, document, or repository for learners.
                    </p>
                  </div>
                )}
                <p className="px-5 py-2.5 text-xs text-text-muted">
                  {week.materials?.length || 0} of 100 materials
                </p>
              </article>
            </>
          ) : (
            <div className="academy-card p-10 text-center text-xs text-text-muted">
              {version
                ? "Add your first week to begin."
                : "Create a curriculum draft to begin."}
            </div>
          )}
          {version && !editable && (
            <p className="academy-card p-4 text-xs leading-relaxed text-text-muted">
              This version is read-only. Only its creator can edit a draft or a
              version with changes requested. Approved versions require a new
              draft.
            </p>
          )}
        </section>
        <aside className="space-y-4 xl:sticky xl:top-24 self-start">
          <section className="academy-card p-4 sm:p-5">
            <h2 className="font-display text-base font-bold">Review status</h2>
            <p className="mt-1 text-xs text-text-muted">
              Current curriculum version.
            </p>
            {version ? (
              <div className="mt-4 text-xs sm:text-sm">
                <b>Version {version.versionNumber}</b>
                <span className="ml-2 rounded bg-surface-gold px-2.5 py-1 text-xs font-semibold capitalize text-text-accent">
                  {version.status.replaceAll("_", " ")}
                </span>
                <p className="mt-3 text-xs text-text-muted">
                  Updated {new Date(version.updatedAt).toLocaleString()}
                </p>
                {version.submittedAt && (
                  <p className="mt-2 text-xs text-text-muted">
                    Submitted {new Date(version.submittedAt).toLocaleString()}
                  </p>
                )}
                {version.approvedAt && (
                  <p className="mt-2 text-xs text-text-sage font-medium">
                    Approved {new Date(version.approvedAt).toLocaleString()}
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-4 text-xs text-text-muted">
                No version available.
              </p>
            )}
          </section>
          <section
            className="academy-card p-4 sm:p-5"
            aria-label="Curriculum review feedback"
          >
            <h2 className="font-display text-base font-bold">
              Reviewer feedback
            </h2>
            <p className="mt-1 text-xs text-text-muted">
              Admin decisions and comments for this version, newest first.
            </p>
            {reviews.isPending ? (
              <p className="mt-4 text-sm text-text-muted" role="status">
                Loading feedback…
              </p>
            ) : reviews.isError ? (
              <div className="mt-4 space-y-3" role="alert">
                <p className="text-sm text-text-muted">
                  We couldn’t load the review comments.
                </p>
                <button
                  className="academy-outline"
                  onClick={() => void reviews.refetch()}
                >
                  Try again
                </button>
              </div>
            ) : !reviews.data?.data.length ? (
              <p className="mt-4 text-sm text-text-muted">
                {version?.latestReviewId
                  ? "No review comments are available on this page."
                  : "No reviews yet. Feedback will appear here after an administrator reviews this version."}
              </p>
            ) : (
              <ol className="mt-4 space-y-4">
                {reviews.data.data.map((review) => (
                  <li
                    key={review.id}
                    className="rounded-lg border border-border-default bg-surface-soft p-4"
                  >
                    <p className="text-sm font-semibold">
                      {review.decision === "changes_requested"
                        ? "Changes requested"
                        : "Approved"}
                    </p>
                    <p className="mt-1 text-xs text-text-muted">
                      <time dateTime={review.decidedAt}>
                        {new Date(review.decidedAt).toLocaleString()}
                      </time>{" "}
                      · Curriculum administrator
                    </p>
                    <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed">
                      {review.feedback || "No written comment was provided."}
                    </p>
                  </li>
                ))}
              </ol>
            )}
            {reviews.data && reviews.data.meta.total > 10 && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <button
                  className="academy-outline"
                  disabled={reviewOffset === 0 || reviews.isFetching}
                  onClick={() =>
                    setReviewOffset(Math.max(0, reviewOffset - 10))
                  }
                >
                  Newer
                </button>
                <button
                  className="academy-outline"
                  disabled={
                    reviewOffset + 10 >= reviews.data.meta.total ||
                    reviews.isFetching
                  }
                  onClick={() => setReviewOffset(reviewOffset + 10)}
                >
                  Older
                </button>
              </div>
            )}
          </section>
          <section className="academy-card p-4 sm:p-5">
            <h2 className="font-display flex items-center justify-between text-base font-bold">
              Learner preview
              <Eye className="h-4 w-4 text-text-accent" />
            </h2>
            <p className="mt-1 text-xs text-text-muted">
              How this week will appear in the portal.
            </p>
            <div className="mt-3 rounded-xl border border-border-default bg-surface-soft p-3.5">
              <span className="font-mono text-xs text-text-accent font-semibold">
                {week
                  ? `WEEK ${String(selected + 1).padStart(2, "0")}`
                  : "No week selected"}
              </span>
              <h3 className="font-display mt-2 text-sm font-bold">
                {week?.title || "Untitled week"}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-text-muted">
                {week?.summary || "Add a short overview for learners."}
              </p>
              <p className="mt-3 border-t border-border-default pt-2 text-xs text-text-muted">
                {week?.materials?.length || 0} learning materials
              </p>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-text-muted">
              Assignments and live classes are managed separately and attached
              to published weeks.
            </p>
          </section>
          <p className="flex gap-2 rounded-xl border border-border-default bg-surface-gold p-3.5 text-xs leading-relaxed text-text-accent">
            <Info className="h-4 w-4 shrink-0" />
            Submission sends this version to platform administrators for review.
            It does not publish course content by itself.
          </p>
        </aside>
      </div>
      <Dialog open={materialOpen} onOpenChange={setMaterialOpen}>
        <DialogContent className="bg-surface-card">
          <DialogTitle>Add learning material</DialogTitle>
          <DialogDescription>Link a resource for this week.</DialogDescription>
          <form
            className="mt-4 space-y-3.5 text-xs"
            onSubmit={(e) => {
              e.preventDefault();
              updateWeek({
                materials: [
                  ...(week.materials || []),
                  {
                    ...resource,
                    title: resource.title.trim(),
                    url: resource.url.trim(),
                  },
                ],
              });
              setMaterialOpen(false);
            }}
          >
            <label className="block">
              Resource type
              <select
                className="instructor-input academy-select mt-1"
                value={resource.kind}
                onChange={(e) =>
                  setResource({
                    ...resource,
                    kind: e.target.value as CurriculumMaterialInput["kind"],
                  })
                }
              >
                {["link", "document", "video", "repository"].map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </label>
            <label className="block">
              Resource title
              <input
                className="instructor-input mt-1"
                required
                maxLength={200}
                value={resource.title}
                onChange={(e) =>
                  setResource({ ...resource, title: e.target.value })
                }
              />
            </label>
            <label className="block">
              HTTPS URL
              <input
                className="instructor-input mt-1"
                required
                type="url"
                pattern="https://.*"
                maxLength={2048}
                value={resource.url}
                onChange={(e) =>
                  setResource({ ...resource, url: e.target.value })
                }
              />
            </label>
            <label className="block">
              Description
              <textarea
                className="instructor-input mt-1"
                maxLength={1000}
                value={resource.description || ""}
                onChange={(e) =>
                  setResource({ ...resource, description: e.target.value })
                }
              />
            </label>
            <button
              className="academy-dark-button"
              disabled={!resource.title.trim()}
            >
              Add material
            </button>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={submitOpen} onOpenChange={setSubmitOpen}>
        <DialogContent className="bg-surface-card">
          <Send className="h-5 w-5 text-text-accent" />
          <DialogTitle>Submit curriculum for review?</DialogTitle>
          <DialogDescription>
            This sends all {weeks.length} weeks to the Academy review team. You
            can’t edit this version during review.
          </DialogDescription>
          <button
            className="academy-dark-button mt-5"
            disabled={submit.isPending}
            onClick={() => submit.mutate()}
          >
            {submit.isPending ? "Submitting…" : "Submit version"}
          </button>
        </DialogContent>
      </Dialog>
      <Dialog open={!!remove} onOpenChange={() => setRemove(null)}>
        <DialogContent className="bg-surface-card">
          <DialogTitle>
            Remove{" "}
            {remove?.material === undefined ? "this week" : "this material"}?
          </DialogTitle>
          <DialogDescription>
            The removal takes effect when you save this draft.
          </DialogDescription>
          <button
            className="academy-dark-button mt-5"
            onClick={() => {
              if (remove?.material === undefined) {
                update(weeks.filter((_, i) => i !== selected));
                setSelected(Math.max(0, selected - 1));
              } else
                updateWeek({
                  materials: week.materials?.filter(
                    (_, i) => i !== remove.material,
                  ),
                });
              setRemove(null);
            }}
          >
            Remove from draft
          </button>
        </DialogContent>
      </Dialog>
    </>
  );
}
