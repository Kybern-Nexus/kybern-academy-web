"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import {
  listMyEnrollments,
  listDiscussionThreads,
  createDiscussionThread,
  getDiscussionThread,
  createDiscussionReply,
  resolveDiscussionThread,
  setDiscussionReaction,
  removeDiscussionReaction,
  type LearnerEnrollment,
  type DiscussionThread,
  type DiscussionThreadRequest,
} from "@/lib/api/academy";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { Field, Label, Input } from "@/components/ui/field";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  MessageSquare,
  Plus,
  CheckCircle2,
  HelpCircle,
  Bug,
  BookOpen,
  ThumbsUp,
  Award,
  Send,
  Calendar,
  AlertCircle,
  MessageCircle,
  X,
  ChevronRight,
  Filter,
} from "lucide-react";
import { formatDate } from "@/lib/format";

type CategoryFilter = "all" | "question" | "debugging" | "learning";
type StatusFilter = "all" | "open" | "resolved";

export default function LearnerDiscussionsPage() {
  const { isLoading: isAuthLoading } = useAuth();
  const queryClient = useQueryClient();

  const [selectedEnrollmentId, setSelectedEnrollmentId] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [isNewThreadOpen, setIsNewThreadOpen] = useState(false);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  // New Thread Form state
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newCategory, setNewCategory] = useState<DiscussionThreadRequest["category"]>("question");

  // 1. Fetch learner's enrollments
  const {
    data: enrollmentsData,
    isLoading: isEnrollmentsLoading,
    error: enrollmentsError,
  } = useQuery({
    queryKey: ["my-enrollments"],
    queryFn: listMyEnrollments,
  });

  const enrollments: LearnerEnrollment[] = enrollmentsData?.data?.enrollments || [];
  const activeEnrollment =
    enrollments.find((e) => e.id === selectedEnrollmentId) || enrollments[0];
  const currentEnrollmentId = activeEnrollment?.id || "";
  const courseId = activeEnrollment?.course?.id;

  // 2. Fetch discussion threads for the selected course
  const {
    data: threadsData,
    isLoading: isThreadsLoading,
    error: threadsError,
  } = useQuery({
    queryKey: [
      "discussions",
      courseId,
      { category: categoryFilter, status: statusFilter },
    ],
    queryFn: () =>
      listDiscussionThreads(courseId!, {
        category: categoryFilter === "all" ? undefined : categoryFilter,
        status: statusFilter === "all" ? undefined : statusFilter,
      }),
    enabled: Boolean(courseId),
  });

  const threads: DiscussionThread[] = threadsData?.data || [];

  // 3. Fetch active thread details and replies
  const {
    data: activeThreadData,
    isLoading: isActiveThreadLoading,
  } = useQuery({
    queryKey: ["discussion", activeThreadId],
    queryFn: () => getDiscussionThread(activeThreadId!),
    enabled: Boolean(activeThreadId),
  });

  const activeThread = activeThreadData?.data?.thread;
  const activeReplies = activeThreadData?.data?.replies || [];

  // 4. Mutations
  const createThreadMutation = useMutation({
    mutationFn: (input: DiscussionThreadRequest) =>
      createDiscussionThread(courseId!, input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["discussions", courseId] });
      setIsNewThreadOpen(false);
      setNewTitle("");
      setNewContent("");
      setNewCategory("question");
      if (data?.data?.id) {
        setActiveThreadId(data.data.id);
      }
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Failed to create discussion thread";
      setActionError(msg);
    },
  });

  const createReplyMutation = useMutation({
    mutationFn: ({ threadId, content }: { threadId: string; content: string }) =>
      createDiscussionReply(threadId, { content }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["discussion", activeThreadId] });
      queryClient.invalidateQueries({ queryKey: ["discussions", courseId] });
      setReplyContent("");
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Failed to post reply";
      setActionError(msg);
    },
  });

  const resolveThreadMutation = useMutation({
    mutationFn: (thread: DiscussionThread) =>
      resolveDiscussionThread(thread.id, {
        expectedUpdatedAt: thread.updatedAt,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["discussion", activeThreadId] });
      queryClient.invalidateQueries({ queryKey: ["discussions", courseId] });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Failed to resolve thread";
      setActionError(msg);
    },
  });

  const toggleReactionMutation = useMutation({
    mutationFn: async ({
      entityType,
      entityId,
      reactionType,
      hasReacted,
    }: {
      entityType: "thread" | "reply";
      entityId: string;
      reactionType: "like" | "helpful" | "insightful" | "celebrate";
      hasReacted: boolean;
    }) => {
      if (hasReacted) {
        return removeDiscussionReaction(entityType, entityId, reactionType);
      } else {
        return setDiscussionReaction(entityType, entityId, reactionType);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["discussion", activeThreadId] });
      queryClient.invalidateQueries({ queryKey: ["discussions", courseId] });
    },
  });

  const handleCreateThread = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;
    setActionError(null);
    createThreadMutation.mutate({
      title: newTitle.trim(),
      content: newContent.trim(),
      category: newCategory,
    });
  };

  const handleCreateReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThreadId || !replyContent.trim()) return;
    setActionError(null);
    createReplyMutation.mutate({
      threadId: activeThreadId,
      content: replyContent.trim(),
    });
  };

  const renderCategoryIcon = (category: DiscussionThread["category"]) => {
    switch (category) {
      case "question":
        return <HelpCircle className="h-3.5 w-3.5 text-action-primary" />;
      case "debugging":
        return <Bug className="h-3.5 w-3.5 text-text-danger" />;
      case "learning":
      default:
        return <BookOpen className="h-3.5 w-3.5 text-text-success" />;
    }
  };

  if (isAuthLoading || isEnrollmentsLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 bg-surface-raised rounded animate-pulse" />
        <div className="h-12 bg-surface-raised rounded-panel animate-pulse" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-surface-raised rounded-panel animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (enrollmentsError || (enrollments.length === 0 && !isEnrollmentsLoading)) {
    return (
      <div className="rounded-panel border border-border-default bg-surface-raised p-8 text-center space-y-4 max-w-xl mx-auto my-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-surface-subtle text-action-primary">
          <MessageSquare className="h-7 w-7" />
        </div>
        <h3 className="text-xl font-bold text-text-primary">No Enrolled Courses</h3>
        <p className="text-sm text-text-secondary leading-relaxed">
          Course discussions and technical Q&A are reserved for active enrolled learners. Check out available programs to apply.
        </p>
        <div className="pt-2">
          <Link href="/apply">
            <Button variant="primary">Explore Programs</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-default pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono text-text-muted">
            <Link href="/learn" className="hover:text-text-primary transition-colors">
              Learner Workspace
            </Link>
            <span>/</span>
            <span className="text-text-primary">Discussions & Q&A</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            Course Discussions & Q&A
          </h1>
          <p className="text-sm text-text-secondary max-w-2xl">
            Collaborate with peers, ask technical debugging questions, and discuss engineering architectural principles with instructors.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Cohort Selector */}
          {enrollments.length > 1 && (
            <select
              value={currentEnrollmentId}
              onChange={(e) => {
                setSelectedEnrollmentId(e.target.value);
                setActiveThreadId(null);
              }}
              className="rounded-button border border-border-default bg-surface-raised px-3 py-1.5 text-xs text-text-primary focus:border-action-primary focus:outline-none"
            >
              {enrollments.map((enr) => (
                <option key={enr.id} value={enr.id}>
                  {enr.course?.name || "Applied Engineering"}
                </option>
              ))}
            </select>
          )}

          <Button
            variant="primary"
            size="sm"
            className="gap-2"
            onClick={() => setIsNewThreadOpen(true)}
          >
            <Plus className="h-4 w-4" />
            New Topic
          </Button>
        </div>
      </div>

      {/* Action Error Banner */}
      {actionError && (
        <div
          role="alert"
          className="rounded-panel border border-border-danger/30 bg-surface-danger/10 p-4 text-xs text-text-danger flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{actionError}</span>
          </div>
          <button
            onClick={() => setActionError(null)}
            className="text-text-muted hover:text-text-danger underline font-medium ml-4"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Grid: Discussion List & Selected Thread View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Thread List & Filters */}
        <div
          className={`${
            activeThreadId ? "hidden lg:block lg:col-span-5" : "col-span-12"
          } space-y-4`}
        >
          {/* Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-panel border border-border-default bg-surface-raised">
            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {(
                [
                  { id: "all", label: "All Topics" },
                  { id: "question", label: "Questions" },
                  { id: "debugging", label: "Debugging" },
                  { id: "learning", label: "Learning" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-control transition-colors ${
                    categoryFilter === tab.id
                      ? "bg-action-primary text-text-inverse font-semibold"
                      : "text-text-secondary hover:bg-surface-subtle hover:text-text-primary"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-1 text-xs">
              <Filter className="h-3.5 w-3.5 text-text-muted" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                className="bg-transparent text-text-primary font-medium text-xs focus:outline-none cursor-pointer"
              >
                <option value="all">All Statuses</option>
                <option value="open">Open</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
          </div>

          {/* Threads List */}
          {isThreadsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-28 bg-surface-raised rounded-panel animate-pulse" />
              ))}
            </div>
          ) : threadsError ? (
            <div className="rounded-panel border border-border-default bg-surface-raised p-6 text-center text-xs text-text-secondary">
              Failed to load discussions. Please try again.
            </div>
          ) : threads.length === 0 ? (
            <div className="rounded-panel border border-dashed border-border-default bg-surface-raised/60 p-8 text-center space-y-3">
              <MessageCircle className="h-7 w-7 text-text-muted mx-auto" />
              <p className="text-sm font-semibold text-text-primary">
                No discussion threads found
              </p>
              <p className="text-xs text-text-muted max-w-sm mx-auto">
                {categoryFilter !== "all" || statusFilter !== "all"
                  ? "Try resetting your search or category filters to see more threads."
                  : "Be the first to start a conversation or ask an engineering question for this cohort."}
              </p>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setIsNewThreadOpen(true)}
              >
                Start Discussion
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {threads.map((thread) => {
                const isSelected = thread.id === activeThreadId;
                const likes = thread.reactionCounts?.like || 0;
                const hasLiked = thread.viewerReactions?.includes("like");

                return (
                  <div
                    key={thread.id}
                    onClick={() => setActiveThreadId(thread.id)}
                    className={`rounded-panel border p-4 transition-all cursor-pointer space-y-3 shadow-xs ${
                      isSelected
                        ? "border-action-primary bg-action-primary/5 ring-1 ring-action-primary/30"
                        : "border-border-default bg-surface-raised hover:border-action-primary/40"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono uppercase px-2 py-0.5 rounded-full bg-surface-subtle font-medium text-text-secondary">
                          {renderCategoryIcon(thread.category)}
                          {thread.category}
                        </span>
                        {thread.status === "resolved" ? (
                          <StatusBadge status="success" size="sm">RESOLVED</StatusBadge>
                        ) : (
                          <StatusBadge status="neutral" size="sm">OPEN</StatusBadge>
                        )}
                      </div>
                      <span className="text-[11px] text-text-muted">
                        {formatDate(thread.createdAt, "MMM d")}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-text-primary line-clamp-1">
                        {thread.title}
                      </h3>
                      <p className="text-xs text-text-secondary line-clamp-2 mt-1 leading-relaxed">
                        {thread.content}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-xs text-text-muted pt-2 border-t border-border-default/60">
                      <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1 font-mono">
                          <MessageSquare className="h-3.5 w-3.5" />
                          {thread.replyCount} {thread.replyCount === 1 ? "reply" : "replies"}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleReactionMutation.mutate({
                              entityType: "thread",
                              entityId: thread.id,
                              reactionType: "like",
                              hasReacted: Boolean(hasLiked),
                            });
                          }}
                          className={`flex items-center gap-1 font-mono transition-colors ${
                            hasLiked ? "text-action-primary font-bold" : "hover:text-text-primary"
                          }`}
                        >
                          <ThumbsUp className="h-3.5 w-3.5" />
                          {likes}
                        </button>
                      </div>

                      <span className="flex items-center gap-1 text-[11px] text-action-primary font-medium">
                        View <ChevronRight className="h-3 w-3" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Active Thread Detail & Responses */}
        {activeThreadId ? (
          <div className="col-span-12 lg:col-span-7 space-y-6">
            {isActiveThreadLoading || !activeThread ? (
              <div className="rounded-panel border border-border-default bg-surface-raised p-6 space-y-4 animate-pulse">
                <div className="h-6 w-3/4 bg-surface-subtle rounded" />
                <div className="h-20 bg-surface-subtle rounded" />
                <div className="h-32 bg-surface-subtle rounded" />
              </div>
            ) : (
              <div className="rounded-panel border border-border-default bg-surface-raised p-6 space-y-6 shadow-xs">
                {/* Thread Header */}
                <div className="space-y-3 pb-4 border-b border-border-default">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-mono uppercase px-2.5 py-0.5 rounded-full bg-surface-subtle font-medium text-text-secondary">
                        {renderCategoryIcon(activeThread.category)}
                        {activeThread.category}
                      </span>
                      {activeThread.status === "resolved" ? (
                        <StatusBadge status="success" size="sm">RESOLVED</StatusBadge>
                      ) : (
                        <StatusBadge status="neutral" size="sm">OPEN</StatusBadge>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveThreadId(null)}
                      className="p-1 rounded-control text-text-muted hover:text-text-primary hover:bg-surface-subtle"
                      aria-label="Close thread detail"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <h2 className="text-xl font-bold text-text-primary">
                    {activeThread.title}
                  </h2>

                  <div className="flex items-center justify-between text-xs text-text-muted">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>Posted on {formatDate(activeThread.createdAt, "PPP p")}</span>
                    </div>

                    {activeThread.status === "open" && (
                      <Button
                        variant="secondary"
                        size="sm"
                        className="gap-1.5 text-xs text-text-success hover:border-text-success/50"
                        onClick={() => resolveThreadMutation.mutate(activeThread)}
                        disabled={resolveThreadMutation.isPending}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-text-success" />
                        Mark as Resolved
                      </Button>
                    )}
                  </div>
                </div>

                {/* Thread Question / Content */}
                <div className="text-sm text-text-secondary whitespace-pre-wrap leading-relaxed bg-surface-subtle/50 p-4 rounded-panel border border-border-default/60">
                  {activeThread.content}
                </div>

                {/* Replies Stream */}
                <div className="space-y-4 pt-2">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-text-muted">
                    Replies ({activeReplies.length})
                  </h4>

                  {activeReplies.length === 0 ? (
                    <div className="text-xs text-text-muted text-center py-6 border border-dashed border-border-default rounded-panel">
                      No replies yet. Be the first to provide insight or help solve this question!
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {activeReplies.map((reply) => {
                        const replyLikes = reply.reactionCounts?.like || 0;
                        const hasLiked = reply.viewerReactions?.includes("like");

                        return (
                          <div
                            key={reply.id}
                            className={`rounded-panel border p-4 space-y-3 text-xs shadow-xs ${
                              reply.endorsement
                                ? "border-action-primary/50 bg-action-primary/5"
                                : "border-border-default bg-surface-canvas"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-text-primary">
                                  Participant
                                </span>
                                {reply.endorsement && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-action-primary bg-action-primary/10 px-2 py-0.5 rounded-full font-semibold">
                                    <Award className="h-3 w-3" />
                                    Instructor Endorsed
                                  </span>
                                )}
                              </div>
                              <span className="text-[11px] text-text-muted">
                                {formatDate(reply.createdAt, "MMM d, p")}
                              </span>
                            </div>

                            <p className="text-text-secondary leading-relaxed whitespace-pre-wrap">
                              {reply.content}
                            </p>

                            <div className="flex items-center gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() =>
                                  toggleReactionMutation.mutate({
                                    entityType: "reply",
                                    entityId: reply.id,
                                    reactionType: "like",
                                    hasReacted: Boolean(hasLiked),
                                  })
                                }
                                className={`inline-flex items-center gap-1 font-mono text-xs px-2 py-0.5 rounded-full border transition-colors ${
                                  hasLiked
                                    ? "border-action-primary bg-action-primary/10 text-action-primary font-bold"
                                    : "border-border-default text-text-muted hover:border-action-primary/40 hover:text-text-primary"
                                }`}
                              >
                                <ThumbsUp className="h-3 w-3" />
                                {replyLikes}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Add Reply Form */}
                <form onSubmit={handleCreateReply} className="pt-4 border-t border-border-default space-y-3">
                  <label htmlFor="reply-input" className="text-xs font-semibold text-text-primary block">
                    Post a Response
                  </label>
                  <textarea
                    id="reply-input"
                    rows={3}
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    placeholder="Share code hints, architectural rationale, or documentation links..."
                    className="w-full rounded-control border border-border-default bg-surface-canvas p-3 text-xs text-text-primary placeholder:text-text-muted focus:border-action-primary focus:outline-none resize-none"
                  />
                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      className="gap-2 text-xs"
                      disabled={!replyContent.trim() || createReplyMutation.isPending}
                    >
                      <Send className="h-3.5 w-3.5" />
                      {createReplyMutation.isPending ? "Posting..." : "Reply"}
                    </Button>
                  </div>
                </form>
              </div>
            )}
          </div>
        ) : null}
      </div>

      {/* New Topic Creation Modal */}
      <Dialog open={isNewThreadOpen} onOpenChange={setIsNewThreadOpen}>
        <DialogContent className="sm:max-w-lg bg-surface-raised">
          <form onSubmit={handleCreateThread} className="space-y-5">
            <DialogHeader>
              <DialogTitle className="text-lg font-bold text-text-primary">
                Start a New Discussion Topic
              </DialogTitle>
              <DialogDescription className="text-xs text-text-secondary">
                Ask a technical question, share findings, or get debugging assistance from peers and instructors.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <Field>
                <Label htmlFor="topic-category" className="text-xs">
                  Category
                </Label>
                <select
                  id="topic-category"
                  value={newCategory}
                  onChange={(e) =>
                    setNewCategory(e.target.value as DiscussionThreadRequest["category"])
                  }
                  className="w-full rounded-button border border-border-default bg-surface-canvas px-3 py-2 text-xs text-text-primary focus:border-action-primary focus:outline-none"
                >
                  <option value="question">Question & Technical Inquiries</option>
                  <option value="debugging">Debugging & Incident Troubleshooting</option>
                  <option value="learning">Course Learning & Architectural Concepts</option>
                </select>
              </Field>

              <Field>
                <Label htmlFor="topic-title" className="text-xs">
                  Topic Title
                </Label>
                <Input
                  id="topic-title"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Goroutine leak under high network latency"
                  required
                />
              </Field>

              <Field>
                <Label htmlFor="topic-content" className="text-xs">
                  Details & Observations
                </Label>
                <textarea
                  id="topic-content"
                  rows={5}
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Describe what you observed, what you expected, steps to reproduce, or code snippets..."
                  className="w-full rounded-control border border-border-default bg-surface-canvas p-3 text-xs text-text-primary placeholder:text-text-muted focus:border-action-primary focus:outline-none resize-none"
                  required
                />
              </Field>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setIsNewThreadOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                className="gap-1.5"
                disabled={!newTitle.trim() || !newContent.trim() || createThreadMutation.isPending}
              >
                <Plus className="h-4 w-4" />
                {createThreadMutation.isPending ? "Creating..." : "Publish Topic"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
