"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  MessageSquare,
  SquarePen,
  BadgeCheck,
  ShieldCheck,
} from "lucide-react";
import {
  listDiscussionThreads,
  getDiscussionThread,
  createDiscussionThread,
  createDiscussionReply,
  type DiscussionThread,
  type DiscussionThreadRequest,
} from "@/lib/api/academy";
import { useAuth } from "@/hooks/use-auth";
import {
  CourseSelection,
  useTeachingCourse,
} from "@/components/instructor/course-selection";
import {
  InstructorHeader,
  InstructorMetric,
  InstructorRequestState,
  instructorTime,
} from "@/components/instructor/workspace-parts";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
export default function DiscussionsPage() {
  const selection = useTeachingCourse(),
    qc = useQueryClient(),
    auth = useAuth();
  const [search, setSearch] = useState(""),
    [status, setStatus] = useState("open"),
    [category, setCategory] = useState("all"),
    [activeId, setActiveId] = useState(""),
    [compose, setCompose] = useState(false),
    [reply, setReply] = useState("");
  const [draft, setDraft] = useState<DiscussionThreadRequest>({
    title: "",
    content: "",
    category: "question",
  });
  const threads = useQuery({
    queryKey: ["teaching", selection.courseId, "threads"],
    queryFn: async () => {
      const rows: DiscussionThread[] = [];
      let offset = 0;
      while (true) {
        const r = await listDiscussionThreads(selection.courseId, {
          limit: 100,
          offset,
        });
        rows.push(...r.data);
        if (rows.length >= r.meta.total || !r.data.length) return rows;
        offset += r.data.length;
      }
    },
    enabled: !!selection.courseId,
    retry: false,
  });
  const detail = useQuery({
    queryKey: ["teaching", "thread", activeId],
    queryFn: async () => {
      const first = await getDiscussionThread(activeId, {
        limit: 100,
        offset: 0,
      });
      const replies = [...first.data.replies];
      while (replies.length < first.data.repliesMeta.total) {
        const next = await getDiscussionThread(activeId, {
          limit: 100,
          offset: replies.length,
        });
        if (!next.data.replies.length) break;
        replies.push(...next.data.replies);
      }
      return { data: { ...first.data, replies } };
    },
    enabled: !!activeId,
    retry: false,
  });
  const refresh = () => void qc.invalidateQueries({ queryKey: ["teaching"] });
  const post = useMutation({
    mutationFn: () => createDiscussionThread(selection.courseId, draft),
    onSuccess: (r) => {
      setCompose(false);
      setDraft({ title: "", content: "", category: "question" });
      setActiveId(r.data.id);
      refresh();
    },
  });
  const postReply = useMutation({
    mutationFn: () =>
      createDiscussionReply(activeId, { content: reply.trim() }),
    onSuccess: () => {
      setReply("");
      refresh();
    },
  });
  const visible = (threads.data || []).filter(
    (t) =>
      (status === "all" || t.status === status) &&
      (category === "all" || t.category === category) &&
      (t.title || "").toLowerCase().includes(search.toLowerCase()),
  );
  const counts = (key: string) =>
    (threads.data || []).filter((t) => t.status === key).length;
  return (
    <main className="instructor-workspace max-w-[1180px]">
      <InstructorHeader
        eyebrow="Cohort conversation"
        title="Threads"
        description="Help learners get unstuck and keep useful answers easy to find."
      >
        <button
          className="academy-dark-button h-9"
          disabled={!threads.isSuccess}
          onClick={() => {
            post.reset();
            setCompose(true);
          }}
        >
          <SquarePen className="h-3.5 w-3.5" />
          Start a thread
        </button>
      </InstructorHeader>
      <section className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <InstructorMetric
          label="Open threads"
          value={threads.isSuccess ? counts("open") : "—"}
          detail="In the selected course"
        />
        <InstructorMetric
          label="Need an instructor reply"
          value="—"
          detail="Reply roles are not provided by the API"
        />
        <InstructorMetric
          label="Debugging help"
          value={
            threads.isSuccess
              ? threads.data.filter(
                  (t) => t.category === "debugging" && t.status === "open",
                ).length
              : "—"
          }
          detail="Learners sharing a blocker"
        />
        <article className="academy-card flex items-center gap-3 p-3.5">
          <span className="academy-icon bg-surface-sage text-text-sage">
            <BadgeCheck className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
              Instructor presence
            </p>
            <p className="mt-1 text-xs leading-relaxed text-text-secondary">
              Your answers help the cohort move forward.
            </p>
          </div>
        </article>
      </section>
      <section className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="academy-card overflow-hidden">
          <div className="space-y-3.5 border-b border-border-default p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-bold">
                  Course conversation
                </h2>
                <p className="mt-1 text-xs text-text-muted">
                  Threads and replies are visible to course participants.
                </p>
              </div>
              <CourseSelection
                compact
                selection={selection}
                beforeChange={() => {
                  setActiveId("");
                  return true;
                }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex gap-1 rounded-lg bg-surface-soft p-1">
                {["open", "resolved", "all"].map((s) => (
                  <button
                    key={s}
                    aria-pressed={s === status}
                    className={`rounded-md px-3 py-1.5 text-xs font-bold capitalize ${s === status ? "bg-surface-card shadow-sm" : "text-text-secondary"}`}
                    onClick={() => setStatus(s)}
                  >
                    {s}{" "}
                    {threads.isSuccess
                      ? s === "all"
                        ? threads.data.length
                        : counts(s)
                      : ""}
                  </button>
                ))}
              </div>
              <input
                aria-label="Search course threads"
                className="instructor-input max-w-[260px] text-xs"
                placeholder="Search course threads"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                ["all", "All topics"],
                ["question", "Questions"],
                ["debugging", "Debugging"],
                ["learning", "Learning"],
              ].map(([key, label]) => (
                <button
                  key={key}
                  aria-pressed={category === key}
                  onClick={() => setCategory(key)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${category === key ? "border-action-primary bg-surface-gold text-text-accent" : "border-border-default text-text-secondary"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <InstructorRequestState
            error={
              selection.cohorts.error ||
              selection.courses.error ||
              threads.error
            }
            loading={threads.isPending}
            empty={
              !visible.length ? "No threads match this selection." : undefined
            }
            retry={() => void threads.refetch()}
          >
            {visible.map((t) => (
              <button
                key={t.id}
                className="flex w-full gap-3 border-b border-border-default p-4 text-left hover:bg-surface-soft sm:p-5"
                onClick={() => {
                  setActiveId(t.id);
                  postReply.reset();
                  setReply("");
                }}
              >
                <span className="academy-icon h-9 w-9">
                  <MessageSquare className="h-4 w-4" />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-text-muted capitalize">
                    {t.category} · {t.status}
                  </p>
                  <h3 className="mt-1 text-sm font-bold truncate">
                    {t.title || "Removed thread"}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-text-secondary">
                    {t.content}
                  </p>
                  <p className="mt-2 text-xs text-text-muted">
                    {t.replyCount} replies · {instructorTime(t.updatedAt)}
                  </p>
                </div>
              </button>
            ))}
          </InstructorRequestState>
          <footer className="border-t border-border-default p-4 text-xs text-text-muted">
            {threads.isSuccess
              ? `${visible.length} threads shown`
              : "Course threads"}
          </footer>
        </div>
        <aside className="space-y-4 lg:sticky lg:top-24 self-start">
          <section className="academy-card p-4 sm:p-5">
            <h3 className="text-sm font-bold">A good instructor reply</h3>
            <p className="mt-1 text-xs text-text-muted">
              Clear beats clever.
            </p>
            <ol className="mt-3 space-y-2.5 text-xs leading-relaxed text-text-secondary">
              <li>01 · Meet the learner where they are.</li>
              <li>02 · Offer one useful next step.</li>
              <li>03 · Link to the relevant week or resource.</li>
            </ol>
          </section>
          <section className="academy-card p-4 sm:p-5">
            <h3 className="text-sm font-bold">Topics in this course</h3>
            <p className="mt-1 text-xs text-text-muted">Open threads</p>
            {["question", "debugging", "learning"].map((c) => (
              <p
                key={c}
                className="mt-3 flex justify-between text-xs capitalize"
              >
                <span>{c}</span>
                <b className="font-semibold text-text-primary">
                  {threads.isSuccess
                    ? threads.data.filter(
                        (t) => t.status === "open" && t.category === c,
                      ).length
                    : "—"}
                </b>
              </p>
            ))}
          </section>
          <section className="academy-card p-4 sm:p-5">
            <p className="flex items-center gap-2 text-xs font-bold">
              <ShieldCheck className="h-4 w-4 text-text-sage" />
              Moderation access
            </p>
            <p className="mt-2 text-xs leading-relaxed text-text-muted">
              Course access is checked by the API. This response does not expose
              moderation capabilities.
            </p>
          </section>
        </aside>
      </section>
      <Dialog open={compose} onOpenChange={setCompose}>
        <DialogContent className="max-w-[680px] bg-surface-card">
          <DialogTitle>Start a course thread</DialogTitle>
          <DialogDescription>{selection.course?.name}</DialogDescription>
          <form
            className="mt-4 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              post.mutate();
            }}
          >
            <label className="block text-xs font-semibold text-text-secondary">
              Title
              <input
                required
                maxLength={200}
                className="instructor-input mt-1.5 text-xs"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              />
            </label>
            <label className="block text-xs font-semibold text-text-secondary">
              Topic
              <select
                className="instructor-input academy-select mt-1.5 text-xs"
                value={draft.category}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    category: e.target
                      .value as DiscussionThreadRequest["category"],
                  })
                }
              >
                {["question", "debugging", "learning"].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-semibold text-text-secondary">
              Message
              <textarea
                required
                maxLength={30000}
                rows={7}
                className="instructor-input mt-1.5 text-xs"
                value={draft.content}
                onChange={(e) =>
                  setDraft({ ...draft, content: e.target.value })
                }
              />
            </label>
            {post.error && (
              <p role="alert" className="text-xs text-status-danger">
                {post.error.message}
              </p>
            )}
            <button disabled={post.isPending} className="academy-dark-button text-xs h-9 px-4">
              {post.isPending ? "Posting…" : "Post thread"}
            </button>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={!!activeId} onOpenChange={() => setActiveId("")}>
        <DialogContent className="max-h-[90vh] max-w-[900px] overflow-y-auto bg-surface-card">
          <DialogTitle>
            {detail.data?.data.thread.title || "Course thread"}
          </DialogTitle>
          <DialogDescription>
            Conversation in {selection.course?.name}
          </DialogDescription>
          <InstructorRequestState
            loading={detail.isPending}
            error={detail.error}
            retry={() => void detail.refetch()}
          >
            {detail.data && (
              <>
                <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed">
                  {detail.data.data.thread.content}
                </p>
                <div className="my-4 divide-y divide-border-default">
                  {detail.data.data.replies.map((r) => (
                    <article key={r.id} className="py-4">
                      <p className="text-xs text-text-muted">
                        {r.authorUserId === auth.user?.id
                          ? "Your reply"
                          : "Course participant"}{" "}
                        · {instructorTime(r.createdAt)}
                      </p>
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">
                        {r.content || "Reply removed"}
                      </p>
                      {r.endorsement && (
                        <p className="mt-2 text-xs font-semibold text-text-sage">
                          Endorsed answer
                        </p>
                      )}
                    </article>
                  ))}
                </div>
                {detail.data.data.repliesMeta.total >
                  detail.data.data.replies.length && (
                  <p className="mb-3 text-xs text-text-muted">
                    Showing the latest API reply page (
                    {detail.data.data.replies.length} of{" "}
                    {detail.data.data.repliesMeta.total}).
                  </p>
                )}
                {detail.data.data.thread.status === "open" && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      postReply.mutate();
                    }}
                  >
                    <label className="text-xs font-semibold text-text-secondary">
                      Your reply
                      <textarea
                        required
                        maxLength={30000}
                        className="instructor-input mt-1.5 text-xs"
                        rows={4}
                        value={reply}
                        onChange={(e) => setReply(e.target.value)}
                      />
                    </label>
                    {postReply.error && (
                      <p role="alert" className="text-xs text-status-danger">
                        {postReply.error.message}
                      </p>
                    )}
                    <button
                      className="academy-dark-button mt-3 text-xs h-9 px-4"
                      disabled={!reply.trim() || postReply.isPending}
                    >
                      Post reply
                    </button>
                  </form>
                )}
              </>
            )}
          </InstructorRequestState>
        </DialogContent>
      </Dialog>
    </main>
  );
}
