"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BookOpenCheck,
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  CalendarDays,
  UsersRound,
  Presentation,
  FileCode2,
  GitPullRequest,
  Layers2,
  Clock3,
  LockKeyhole,
  MessageCircle,
  Video,
  CircleCheck,
  Play,
  Goal,
  ScrollText,
  ListChecks,
  ChartNoAxesColumnIncreasing,
  Send,
  UploadCloud,
  FileText,
  Image as ImageIcon,
  X,
  ShieldCheck,
  Check,
  Sun,
  Moon,
  Info,
} from "lucide-react";
import { useTheme } from "@/providers/theme-provider";

interface CourseWeek {
  title: string;
  topic: string;
  state: "Completed" | "In progress" | "Coming up" | "Upcoming";
  date: string;
  assignment: string;
  focus: string;
}

const courseWeeks: CourseWeek[] = [
  {
    title: "Core System Architecture & Concurrency",
    topic: "Go runtime, goroutines, channels, and race detection",
    state: "Completed",
    date: "Sep 21–27",
    assignment: "Concurrent worker pool",
    focus: "Model concurrent work and verify correctness with race detection.",
  },
  {
    title: "PostgreSQL Indexing & Storage Engines",
    topic: "B-trees, WAL, MVCC, and query plans",
    state: "In progress",
    date: "Sep 28–Oct 4",
    assignment: "Resilient service deployment",
    focus: "Read query plans, choose indexes, and reason about storage trade-offs.",
  },
  {
    title: "Reliable Service Boundaries",
    topic: "Timeouts, retries, idempotency, and backpressure",
    state: "Coming up",
    date: "Oct 5–11",
    assignment: "Retry-safe worker review",
    focus: "Design service boundaries that remain understandable under partial failure.",
  },
  {
    title: "Cloud Native Workloads",
    topic: "Containers, Kubernetes primitives, and deployments",
    state: "Upcoming",
    date: "Oct 12–18",
    assignment: "Production deployment manifest",
    focus: "Package and deploy an application with explicit runtime guarantees.",
  },
  {
    title: "Service Discovery & Networking",
    topic: "DNS, ingress, service routing, and TLS",
    state: "Upcoming",
    date: "Oct 19–25",
    assignment: "Trace a request across services",
    focus: "Follow a request through the network and explain each routing decision.",
  },
  {
    title: "Observability in Production",
    topic: "Structured logs, metrics, traces, and alert design",
    state: "Upcoming",
    date: "Oct 26–Nov 1",
    assignment: "Instrument a critical path",
    focus: "Make system behavior visible with useful signals and actionable alerts.",
  },
  {
    title: "Resilience & Fault Injection",
    topic: "Health checks, graceful shutdown, and recovery",
    state: "Upcoming",
    date: "Nov 2–8",
    assignment: "Failure-mode exercise",
    focus: "Observe how a service behaves when dependencies fail or slow down.",
  },
  {
    title: "Data Pipelines & Asynchronous Work",
    topic: "Queues, consumers, ordering, and dead letters",
    state: "Upcoming",
    date: "Nov 9–15",
    assignment: "Build a reliable job processor",
    focus: "Design workers that preserve correctness through retries and restarts.",
  },
  {
    title: "Security for Cloud Services",
    topic: "Identity, secrets, least privilege, and supply chain",
    state: "Upcoming",
    date: "Nov 16–22",
    assignment: "Harden a service release",
    focus: "Apply pragmatic security controls across code and deployment.",
  },
  {
    title: "Performance & Capacity",
    topic: "Profiling, load testing, and resource budgets",
    state: "Upcoming",
    date: "Nov 23–29",
    assignment: "Find and fix a bottleneck",
    focus: "Measure before optimizing and communicate capacity limits clearly.",
  },
  {
    title: "System Design Integration",
    topic: "Architecture decisions, trade-offs, and verification",
    state: "Upcoming",
    date: "Nov 30–Dec 6",
    assignment: "Architecture decision record",
    focus: "Connect implementation choices to system-level constraints.",
  },
  {
    title: "Capstone Delivery & Review",
    topic: "Production readiness, demo, and peer review",
    state: "Upcoming",
    date: "Dec 7–13",
    assignment: "Capstone release and walkthrough",
    focus: "Present, verify, and defend a production-minded system.",
  },
];

interface AssignmentItem {
  id: string;
  week: number;
  title: string;
  due: string;
  status: "To do" | "In review" | "Completed";
  score: number | null;
  max: number;
  repoRequired: boolean;
  fileRequired: boolean;
  fileLabel: string;
  summary: string;
  instructions: string;
  tasks: string[];
  rubric: Array<[string, string, number]>;
  submission: string;
}

const initialAssignments: AssignmentItem[] = [
  {
    id: "a1",
    week: 2,
    title: "Resilient service deployment",
    due: "Oct 4, 2026 · 23:59 UTC",
    status: "To do",
    score: null,
    max: 100,
    repoRequired: true,
    fileRequired: true,
    fileLabel: "Architecture diagram (PDF or image)",
    summary:
      "Deploy a resilient service to Kubernetes and verify that it recovers cleanly after a pod restart.",
    instructions:
      "Create a production-minded deployment for the starter service. Configure readiness and liveness probes, set resource requests and limits, and demonstrate a safe rollout.\n\nRun the service locally or in your cohort cluster, then capture evidence that it recovers after a pod restart. Explain any trade-offs you made.",
    tasks: [
      "Review the service and identify its health signals.",
      "Write the Deployment and Service manifests.",
      "Configure probes and resource requests/limits.",
      "Roll out the service and test recovery after a pod restart.",
      "Submit your repository link and an architecture diagram.",
    ],
    rubric: [
      ["Deployment correctness", "Manifests apply cleanly; service remains available during rollout.", 30],
      ["Health & recovery", "Probes reflect real readiness and the service recovers from a restart.", 30],
      ["Verification", "Tests or command output demonstrate the expected behavior.", 20],
      ["Engineering notes", "Clear README, assumptions, and architecture diagram.", 20],
    ],
    submission:
      "Submit the repository URL and one PDF, PNG, or JPEG architecture diagram. Keep the diagram under 10 MB. Your instructor will review the implementation and leave feedback here.",
  },
  {
    id: "a2",
    week: 1,
    title: "Concurrent worker pool",
    due: "Sep 27, 2026 · 23:59 UTC",
    status: "Completed",
    score: 92,
    max: 100,
    repoRequired: true,
    fileRequired: false,
    fileLabel: "Optional supporting files",
    summary: "Build a bounded worker pool and verify correctness under concurrent load.",
    instructions:
      "Implement a worker pool that processes jobs concurrently while respecting a configurable limit. The pool should stop cleanly when its context is cancelled and report errors without leaking goroutines.",
    tasks: [
      "Implement bounded worker startup and shutdown.",
      "Propagate cancellation to in-flight work.",
      "Run the race detector and resolve reported issues.",
      "Record benchmark results and environment details.",
    ],
    rubric: [
      ["Correctness", "Jobs are processed once and errors are surfaced.", 35],
      ["Concurrency safety", "No races, leaks, or blocked shutdown paths.", 35],
      ["Tests & evidence", "Useful tests and reproducible benchmark output.", 20],
      ["Clarity", "Readable implementation and concise explanation.", 10],
    ],
    submission:
      "Submit the repository URL. Supporting benchmark output may be attached as a text file or PDF.",
  },
  {
    id: "a3",
    week: 3,
    title: "Retry-safe worker review",
    due: "Oct 11, 2026 · 23:59 UTC",
    status: "In review",
    score: null,
    max: 100,
    repoRequired: true,
    fileRequired: true,
    fileLabel: "Peer review report (PDF)",
    summary:
      "Review a peer implementation and identify where retries could duplicate side effects.",
    instructions:
      "Inspect the assigned pull request as if it were headed to production. Focus on idempotency, error boundaries, and observability. Give feedback that is specific, kind, and actionable.",
    tasks: [
      "Trace the successful and failed request paths.",
      "Find one retry hazard or confirm the idempotency boundary.",
      "Leave inline review comments with a concrete suggestion.",
      "Export or write a short review report and submit its PDF.",
    ],
    rubric: [
      ["Technical accuracy", "Findings reflect the actual control flow and failure modes.", 40],
      ["Actionability", "Comments include a clear explanation and a practical next step.", 30],
      ["Coverage", "Review addresses idempotency, errors, and observability.", 20],
      ["Professional communication", "Feedback is concise, respectful, and useful.", 10],
    ],
    submission:
      "Submit the pull request review URL and a one-page PDF summary. Do not include credentials or private production data.",
  },
  {
    id: "a4",
    week: 4,
    title: "Production deployment manifest",
    due: "Oct 18, 2026 · 23:59 UTC",
    status: "To do",
    score: null,
    max: 100,
    repoRequired: true,
    fileRequired: false,
    fileLabel: "Optional supporting files",
    summary:
      "Create a production-minded deployment with clear resource and rollout settings.",
    instructions:
      "Package the application for Kubernetes. Make resource usage, update behavior, and configuration explicit. Include a short explanation of the assumptions behind your deployment values.",
    tasks: [
      "Set resource requests and limits.",
      "Configure a rolling update strategy.",
      "Keep environment-specific configuration outside the image.",
      "Document assumptions and verification steps.",
    ],
    rubric: [
      ["Deployability", "Resources are valid and the workload starts successfully.", 35],
      ["Operational safety", "Rollout and resource settings are appropriate.", 35],
      ["Configuration", "Configuration is externalized and documented.", 20],
      ["Communication", "Assumptions are concise and testable.", 10],
    ],
    submission:
      "Submit a repository URL with your manifests and a short README. Optional diagrams or test evidence may be attached.",
  },
];

type PortalView = "overview" | "weeks" | "weekDetail" | "assignments" | "assignmentDetail";

interface MockFile {
  name: string;
  size: number;
  type: string;
  url: string;
}

function formatBytes(n: number) {
  return n < 1024 * 1024
    ? Math.max(1, Math.round(n / 1024)) + " KB"
    : (n / (1024 * 1024)).toFixed(1) + " MB";
}

export default function StudentPortalPreviewPage() {
  const { resolvedTheme, setTheme } = useTheme();

  const [currentView, setCurrentView] = useState<PortalView>("overview");
  const [selectedWeekIndex, setSelectedWeekIndex] = useState<number>(1); // Week 2
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>("a1");
  const [assignmentFilter, setAssignmentFilter] = useState<"All" | "To do" | "In review" | "Completed">("All");

  const [assignments, setAssignments] = useState<AssignmentItem[]>(initialAssignments);
  const [checkedTasks, setCheckedTasks] = useState<Record<string, Record<number, boolean>>>({});
  const [submittedData, setSubmittedData] = useState<
    Record<string, { url: string; note: string; files: MockFile[]; time: string }>
  >({});

  const [repoInput, setRepoInput] = useState("https://github.com/adaeze/k8s-resilience");
  const [noteInput, setNoteInput] = useState("Configured readiness/liveness probes and tested eviction recovery.");
  const [uploadedFiles, setUploadedFiles] = useState<MockFile[]>([
    {
      name: "cluster-topology.png",
      size: 482000,
      type: "image/png",
      url: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&auto=format&fit=crop",
    },
  ]);
  const [previewFile, setPreviewFile] = useState<MockFile | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const currentWeek = courseWeeks[selectedWeekIndex] || courseWeeks[0];
  const currentAssignment = assignments.find((a) => a.id === selectedAssignmentId) || assignments[0];
  const currentSubmitted = submittedData[currentAssignment.id] || null;

  const currentChecked = checkedTasks[currentAssignment.id] || {};
  const currentCheckedCount = Object.values(currentChecked).filter(Boolean).length;

  const handleTaskToggle = (taskIdx: number) => {
    setCheckedTasks((prev) => ({
      ...prev,
      [currentAssignment.id]: {
        ...(prev[currentAssignment.id] || {}),
        [taskIdx]: !currentChecked[taskIdx],
      },
    }));
  };

  const handleAssignmentSubmit = () => {
    if (!repoInput.trim()) {
      showToast("Repository URL is required.");
      return;
    }
    const submission = {
      url: repoInput,
      note: noteInput,
      files: [...uploadedFiles],
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setSubmittedData((prev) => ({
      ...prev,
      [currentAssignment.id]: submission,
    }));

    setAssignments((prev) =>
      prev.map((a) => (a.id === currentAssignment.id ? { ...a, status: "In review" } : a))
    );

    showToast("Assignment submitted · your files are saved");
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files) {
      addMockFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      addMockFiles(Array.from(e.target.files));
    }
  };

  const addMockFiles = (files: File[]) => {
    const items: MockFile[] = files.map((f) => ({
      name: f.name,
      size: f.size,
      type: f.type || "application/octet-stream",
      url: URL.createObjectURL(f),
    }));
    setUploadedFiles((prev) => [...prev, ...items]);
    showToast(`${items.length} file(s) attached`);
  };

  const removeUploadedFile = (idx: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const filteredAssignments = assignments.filter(
    (a) => assignmentFilter === "All" || a.status === assignmentFilter
  );

  return (
    <div className="min-h-screen bg-[#f8f7f4] dark:bg-[#141612] text-[#20231f] dark:text-[#f1efe8]">
      {/* Interactive Screen Selector Control Bar */}
      <div className="sticky top-0 z-50 border-b border-[#e8e5de] bg-[#fffefa]/95 px-4 py-2.5 backdrop-blur-md dark:border-[#34362f] dark:bg-[#1a1d18]/95">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="grid h-6 w-6 place-items-center rounded-md bg-[#20231f] text-[10px] font-bold text-white dark:bg-white dark:text-[#20231f]">
              K
            </span>
            <span className="text-xs font-bold text-[#20231f] dark:text-[#f1efe8]">
              Student Portal Live Interactive Preview
            </span>
            <span className="rounded bg-[#f1ead7] dark:bg-[#302b1d] px-1.5 py-0.5 text-[9px] font-bold text-[#80672d] dark:text-[#e4c676]">
              All 5 Views
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => setCurrentView("overview")}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                currentView === "overview"
                  ? "bg-[#c39a3b] text-[#20231f]"
                  : "bg-[#f0eee8] text-[#696a62] hover:bg-[#e8e5de] dark:bg-[#252822] dark:text-[#aaa99f]"
              }`}
            >
              01 Overview
            </button>
            <button
              onClick={() => setCurrentView("weeks")}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                currentView === "weeks"
                  ? "bg-[#c39a3b] text-[#20231f]"
                  : "bg-[#f0eee8] text-[#696a62] hover:bg-[#e8e5de] dark:bg-[#252822] dark:text-[#aaa99f]"
              }`}
            >
              02 All Weeks (12)
            </button>
            <button
              onClick={() => setCurrentView("weekDetail")}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                currentView === "weekDetail"
                  ? "bg-[#c39a3b] text-[#20231f]"
                  : "bg-[#f0eee8] text-[#696a62] hover:bg-[#e8e5de] dark:bg-[#252822] dark:text-[#aaa99f]"
              }`}
            >
              03 Week Detail
            </button>
            <button
              onClick={() => setCurrentView("assignments")}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                currentView === "assignments"
                  ? "bg-[#c39a3b] text-[#20231f]"
                  : "bg-[#f0eee8] text-[#696a62] hover:bg-[#e8e5de] dark:bg-[#252822] dark:text-[#aaa99f]"
              }`}
            >
              04 Assignments List
            </button>
            <button
              onClick={() => setCurrentView("assignmentDetail")}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                currentView === "assignmentDetail"
                  ? "bg-[#c39a3b] text-[#20231f]"
                  : "bg-[#f0eee8] text-[#696a62] hover:bg-[#e8e5de] dark:bg-[#252822] dark:text-[#aaa99f]"
              }`}
            >
              05 Assignment Submission
            </button>

            <button
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              className="ml-2 grid h-7 w-7 place-items-center rounded-lg border border-[#e8e5de] hover:bg-[#f0eee8] dark:border-[#383a32] dark:hover:bg-[#252822]"
              aria-label="Toggle theme"
            >
              {resolvedTheme === "dark" ? (
                <Sun className="h-3.5 w-3.5 text-[#e4c676]" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* VIEW 01: OVERVIEW DASHBOARD */}
      {currentView === "overview" && (
        <div className="mx-auto max-w-[1440px] px-4 pb-12 pt-7 sm:px-7 sm:pt-9 animate-in fade-in-50">
          <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="mb-2 flex items-center gap-2 text-[10px] font-medium text-[#77776f] dark:text-[#aaa99f]">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
                Saturday, October 3, 2026 <span className="text-[#c7c2b6] dark:text-[#52554a]">·</span> Preview workspace
              </p>
              <h1 className="font-display text-[27px] font-bold tracking-[-.05em] text-[#20231f] dark:text-[#f1efe8] sm:text-[32px]">
                Good morning, Adaeze<span className="text-[#b48b32]">.</span>
              </h1>
              <p className="mt-1.5 max-w-2xl text-[12px] leading-5 text-[#696a62] dark:text-[#b5b4aa] sm:text-[13px]">
                Your learning space is ready. Pick up your course, check what’s coming up, or jump into the cohort conversation.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setCurrentView("weeks")}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#c39a3b] px-4 text-[10px] font-bold text-[#20231f] shadow-[0_2px_0_#98762c] hover:-translate-y-0.5 hover:bg-[#d0a94e] active:translate-y-0 transition-all"
              >
                <BookOpenCheck className="h-3.5 w-3.5" />
                <span>Continue learning</span>
              </button>
              <button
                onClick={() => setCurrentView("weeks")}
                className="hidden h-10 items-center gap-1.5 rounded-lg border border-[#dedbd3] bg-[#fffefa] px-3.5 text-[10px] font-semibold text-[#505148] hover:bg-white dark:border-[#34362f] dark:bg-[#1a1d18] dark:text-[#d5d3c8] dark:hover:bg-[#20231f] md:inline-flex transition-colors"
              >
                <span>View syllabus</span>
                <ArrowUpRight className="h-3 w-3" />
              </button>
              <button
                onClick={() => setCurrentView("assignments")}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#dedbd3] bg-[#fffefa] px-3.5 text-[10px] font-semibold text-[#505148] hover:border-[#c9b77e] hover:bg-white dark:border-[#34362f] dark:bg-[#1a1d18] dark:text-[#d5d3c8] dark:hover:bg-[#20231f] transition-colors"
              >
                <span>Assignments</span>
                <ArrowUpRight className="h-3 w-3" />
              </button>
            </div>
          </section>

          {/* Hero Row */}
          <section className="mt-7 grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,.8fr)]">
            <article className="relative isolate overflow-hidden rounded-2xl bg-[#222620] p-6 text-white shadow-[0_18px_48px_-32px_rgba(32,35,31,.6)] sm:p-8">
              <div className="absolute -right-14 -top-28 -z-10 h-64 w-64 rounded-full border border-white/[.08]" />
              <div className="absolute -right-2 -top-16 -z-10 h-48 w-48 rounded-full border border-white/[.08]" />
              <div className="absolute -bottom-24 right-14 -z-10 h-48 w-48 rounded-full bg-[#c39a3b]/15 blur-3xl pointer-events-none" />

              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-white/10 bg-white/[.07] px-2 py-1 text-[8px] font-bold uppercase tracking-[.13em] text-[#e4c676]">
                  Active enrollment
                </span>
                <span className="text-[9px] text-white/55">
                  Cohort 09 · Full Capstone
                </span>
              </div>

              <p className="mt-6 text-[10px] font-medium text-white/45">
                Your current course
              </p>
              <h2 className="font-display mt-1.5 text-[22px] font-bold tracking-[-.04em] sm:text-[27px] text-white">
                Cloud Native & Kubernetes
              </h2>
              <p className="mt-2 max-w-xl text-[10px] leading-5 text-white/60">
                Build, verify, and operate real software under production constraints. Your coursework, sessions, and cohort tools live here.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[9px] text-white/55">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5 text-[#d1b461]" />
                    <span>12-week course path</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <UsersRound className="h-3.5 w-3.5 text-[#d1b461]" />
                    <span>Lead-instructor cohort</span>
                  </span>
                </div>
                <button
                  onClick={() => setCurrentView("weeks")}
                  className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#c39a3b] px-3.5 text-[10px] font-bold text-[#20231f] hover:bg-[#d0a94e] transition-colors"
                >
                  <span>Open course workspace</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>

            {/* Next in Cohort */}
            <article className="surface rounded-2xl border border-[#e8e5de] bg-[#fffefa] p-5 shadow-[0_1px_2px_rgba(32,35,31,.04)] dark:border-[#34362f] dark:bg-[#1a1d18]">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[.13em] text-[#85847b] dark:text-[#aaa99f]">
                    Next in your cohort
                  </p>
                  <h2 className="font-display mt-2 text-[16px] font-bold tracking-tight text-[#20231f] dark:text-[#f1efe8]">
                    Architecture lecture
                  </h2>
                </div>
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f1ead7] text-[#8d712c] dark:bg-[#302b1d] dark:text-[#e4c676]">
                  <Presentation className="h-4 w-4" />
                </span>
              </div>

              <p className="mt-2 text-[10px] leading-4 text-[#77776f] dark:text-[#aaa99f]">
                System walkthrough · Distributed state & concurrency
              </p>

              <div className="mt-4 flex items-center gap-3 rounded-xl bg-[#f0eee8] p-3 dark:bg-[#252822]">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#fffefa] text-center dark:bg-[#1a1d18]">
                  <span className="block text-[7px] font-bold uppercase tracking-wider text-[#8b887f] dark:text-[#aaa99f]">
                    Wed
                  </span>
                  <b className="font-display text-[15px] leading-4 text-[#20231f] dark:text-[#f1efe8]">
                    07
                  </b>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-[#20231f] dark:text-[#f1efe8]">
                    Wednesday, October 7 · 18:00–20:00 UTC
                  </p>
                  <p className="mt-0.5 text-[8px] text-[#85847b] dark:text-[#aaa99f]">
                    Cohort 09 live session
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  setSelectedWeekIndex(1);
                  setCurrentView("weekDetail");
                }}
                className="mt-4 inline-flex items-center gap-1 text-[9px] font-bold text-[#80672d] dark:text-[#d0a94e] hover:underline"
              >
                <span>View course schedule</span>
                <ArrowUpRight className="h-3 w-3" />
              </button>
            </article>
          </section>

          {/* Row 2 */}
          <section className="mt-8 grid gap-7 xl:grid-cols-[minmax(0,1.55fr)_minmax(290px,.8fr)]">
            <div className="space-y-7">
              {/* Checkpoints */}
              <section id="assignments">
                <div className="mb-3 flex items-end justify-between">
                  <div>
                    <h2 className="font-display text-[16px] font-bold tracking-[-.03em] text-[#20231f] dark:text-[#f1efe8]">
                      Your work
                    </h2>
                    <p className="mt-0.5 text-[10px] text-[#77776f] dark:text-[#aaa99f]">
                      Keep an eye on these upcoming checkpoints
                    </p>
                  </div>
                  <button
                    onClick={() => setCurrentView("assignments")}
                    className="rounded-md px-2 py-1 text-[9px] font-bold text-[#80672d] hover:bg-[#f0eee8] dark:text-[#d0a94e] dark:hover:bg-[#252822] transition-colors"
                  >
                    All assignments →
                  </button>
                </div>

                <div className="overflow-hidden rounded-xl border border-[#e8e5de] bg-[#fffefa] dark:border-[#34362f] dark:bg-[#1a1d18]">
                  <div className="flex items-center gap-3 border-b border-[#efede7] p-4 transition hover:bg-[#fbfaf7] dark:border-[#34362f] dark:hover:bg-[#20231f]">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#f1ead7] text-[#876d2b] dark:bg-[#302b1d] dark:text-[#e4c676]">
                      <FileCode2 className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-[10px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                          Resilient service deployment
                        </h3>
                        <span className="rounded-md bg-[#f7efdd] px-1.5 py-0.5 text-[8px] font-semibold text-[#80672d] dark:bg-[#38311f] dark:text-[#e4c676]">
                          Due tomorrow
                        </span>
                      </div>
                      <p className="mt-0.5 text-[9px] text-[#85847b] dark:text-[#aaa99f]">
                        Kubernetes workloads · Lab 04
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedAssignmentId("a1");
                        setCurrentView("assignmentDetail");
                      }}
                      className="grid h-8 w-8 place-items-center rounded-lg text-[#85847b] hover:bg-[#f0eee8] dark:text-[#aaa99f] dark:hover:bg-[#252822] transition-colors"
                      aria-label="Open resilient service deployment"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3 p-4 transition hover:bg-[#fbfaf7] dark:hover:bg-[#20231f]">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#e8ece7] text-[#59725d] dark:bg-[#232f25] dark:text-[#7bb581]">
                      <GitPullRequest className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-[10px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                          Concurrency review: retry-safe workers
                        </h3>
                        <span className="rounded-md bg-[#f0eee8] px-1.5 py-0.5 text-[8px] font-semibold text-[#696a62] dark:bg-[#252822] dark:text-[#b5b4aa]">
                          Due Oct 12
                        </span>
                      </div>
                      <p className="mt-0.5 text-[9px] text-[#85847b] dark:text-[#aaa99f]">
                        Distributed systems · Peer review
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedAssignmentId("a3");
                        setCurrentView("assignmentDetail");
                      }}
                      className="grid h-8 w-8 place-items-center rounded-lg text-[#85847b] hover:bg-[#f0eee8] dark:text-[#aaa99f] dark:hover:bg-[#252822] transition-colors"
                      aria-label="Open concurrency review"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </section>

              {/* Course Workspace */}
              <section id="courses">
                <div className="mb-3 flex items-end justify-between">
                  <div>
                    <h2 className="font-display text-[16px] font-bold tracking-[-.03em] text-[#20231f] dark:text-[#f1efe8]">
                      Course workspace
                    </h2>
                    <p className="mt-0.5 text-[10px] text-[#77776f] dark:text-[#aaa99f]">
                      Curriculum, sessions, and learning materials
                    </p>
                  </div>
                  <button
                    onClick={() => setCurrentView("weeks")}
                    className="rounded-md px-2 py-1 text-[9px] font-bold text-[#80672d] hover:bg-[#f0eee8] dark:text-[#d0a94e] dark:hover:bg-[#252822] transition-colors"
                  >
                    View all weeks →
                  </button>
                </div>

                <article className="grid gap-0 overflow-hidden rounded-xl border border-[#e8e5de] bg-[#fffefa] md:grid-cols-[.95fr_1.05fr] dark:border-[#34362f] dark:bg-[#1a1d18]">
                  <div className="relative min-h-[180px] overflow-hidden bg-[#e8e5da] p-5 dark:bg-[#242721]">
                    <div className="absolute -right-8 -top-16 h-48 w-48 rounded-full border border-[#b9b2a1] dark:border-white/10" />
                    <div className="absolute right-5 top-4 h-36 w-36 rounded-full border border-[#b9b2a1] dark:border-white/10" />
                    <div className="absolute bottom-5 left-5 rounded-lg border border-[#cec6b5] bg-[#f8f7f2] p-3 shadow-xs dark:border-[#383a32] dark:bg-[#1d201b]">
                      <span className="text-[7px] font-bold uppercase tracking-wider text-[#938668] dark:text-[#d0a94e]">
                        Current curriculum
                      </span>
                      <p className="font-display mt-1 text-[12px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                        Production systems
                      </p>
                      <p className="mt-0.5 text-[8px] text-[#77776f] dark:text-[#aaa99f]">
                        Distributed state · Kubernetes · Reliability
                      </p>
                    </div>
                    <span className="absolute right-6 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-[#c39a3b] text-[#20231f] shadow-lg">
                      <Layers2 className="h-4 w-4" />
                    </span>
                  </div>

                  <div className="flex flex-col justify-center p-5">
                    <span className="text-[8px] font-bold uppercase tracking-[.13em] text-[#9a792d] dark:text-[#d0a94e]">
                      Cloud Native & Kubernetes
                    </span>
                    <h3 className="font-display mt-2 text-[14px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                      Build with real constraints.
                    </h3>
                    <p className="mt-2 text-[9px] leading-5 text-[#77776f] dark:text-[#aaa99f]">
                      Follow the published curriculum, join live walkthroughs, and use instructor-reviewed labs to test your understanding.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        onClick={() => setCurrentView("weeks")}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#dedbd3] px-3 text-[9px] font-semibold text-[#20231f] hover:bg-[#f8f7f4] dark:border-[#383a32] dark:text-[#f1efe8] dark:hover:bg-[#252822] transition-colors"
                      >
                        <span>View syllabus</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => showToast("Open current lab environment")}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#20231f] px-3 text-[9px] font-semibold text-white hover:bg-[#383b34] dark:bg-[#34362f] dark:hover:bg-[#43463d] transition-colors"
                      >
                        <span>Open current lab</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </article>
              </section>
            </div>

            {/* Right Column */}
            <div className="space-y-7">
              <section id="labs">
                <div className="mb-3 flex items-end justify-between">
                  <div>
                    <h2 className="font-display text-[16px] font-bold tracking-[-.03em] text-[#20231f] dark:text-[#f1efe8]">
                      Break-It Labs
                    </h2>
                    <p className="mt-0.5 text-[10px] text-[#77776f] dark:text-[#aaa99f]">
                      Practice diagnosing what breaks
                    </p>
                  </div>
                  <button
                    onClick={() => showToast("Browse all Break-It Labs")}
                    className="rounded-md px-2 py-1 text-[9px] font-bold text-[#80672d] hover:bg-[#f0eee8] dark:text-[#d0a94e] dark:hover:bg-[#252822] transition-colors"
                  >
                    Browse labs →
                  </button>
                </div>

                <article className="overflow-hidden rounded-xl border border-[#e8e5de] bg-[#fffefa] dark:border-[#34362f] dark:bg-[#1a1d18]">
                  <div className="flex items-center justify-between bg-[#e8ece7] px-4 py-3 dark:bg-[#232f25]">
                    <span className="rounded-md bg-white/80 px-2 py-1 text-[8px] font-bold uppercase tracking-wider text-[#59725d] dark:bg-black/30 dark:text-[#7bb581]">
                      Open challenge
                    </span>
                    <span className="flex items-center gap-1 text-[8px] text-[#69756a] dark:text-[#88998a]">
                      <Clock3 className="h-3 w-3" />
                      <span>~25 min</span>
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="text-[11px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                      The runaway deployment
                    </h3>
                    <p className="mt-1.5 text-[9px] leading-4 text-[#77776f] dark:text-[#aaa99f]">
                      A service keeps restarting after rollout. Follow the events, logs, and health checks to find the failure.
                    </p>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-[8px] text-[#85847b] dark:text-[#88877e]">
                        Cloud Native · Lab 04
                      </span>
                      <button
                        onClick={() => showToast("Opening The Runaway Deployment interactive lab")}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#20231f] px-3 text-[9px] font-semibold text-white hover:bg-[#383b34] dark:bg-[#34362f] dark:hover:bg-[#43463d] transition-colors"
                      >
                        <span>Open lab</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </article>

                <div className="mt-2 flex gap-2 rounded-lg border border-[#e8e5de] bg-[#f4f1e8] p-3 dark:border-[#34362f] dark:bg-[#252822]">
                  <LockKeyhole className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8d712c] dark:text-[#d0a94e]" />
                  <p className="text-[8px] leading-4 text-[#6c6658] dark:text-[#aaa99f]">
                    Active cohort labs are private to enrolled learners. Closed public labs are available from the Academy homepage.
                  </p>
                </div>
              </section>

              {/* Discussions */}
              <section id="discussions">
                <div className="mb-3 flex items-end justify-between">
                  <div>
                    <h2 className="font-display text-[16px] font-bold tracking-[-.03em] text-[#20231f] dark:text-[#f1efe8]">
                      From your cohort
                    </h2>
                    <p className="mt-0.5 text-[10px] text-[#77776f] dark:text-[#aaa99f]">
                      Learn in the open, together
                    </p>
                  </div>
                  <button
                    onClick={() => showToast("Cohort discussions opened")}
                    className="rounded-md px-2 py-1 text-[9px] font-bold text-[#80672d] hover:bg-[#f0eee8] dark:text-[#d0a94e] dark:hover:bg-[#252822] transition-colors"
                  >
                    Open discussions →
                  </button>
                </div>

                <div className="overflow-hidden rounded-xl border border-[#e8e5de] bg-[#fffefa] dark:border-[#34362f] dark:bg-[#1a1d18]">
                  <button
                    onClick={() => showToast("Discussion: Tracing retries without losing context")}
                    className="flex w-full items-start gap-3 border-b border-[#efede7] p-4 text-left hover:bg-[#fbfaf7] dark:border-[#34362f] dark:hover:bg-[#20231f] transition-colors"
                  >
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#e6e1d4] text-[8px] font-bold text-[#655735] dark:bg-[#343026] dark:text-[#e4c676]">
                      TO
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[9px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                        Tracing retries without losing context
                      </span>
                      <span className="mt-1 block text-[8px] leading-4 text-[#85847b] dark:text-[#aaa99f]">
                        Tomi Ojo · “I added a correlation ID at the worker boundary…”
                      </span>
                      <span className="mt-2 flex items-center gap-3 text-[8px] text-[#8b887f] dark:text-[#77776f]">
                        <span className="flex items-center gap-1">
                          <MessageCircle className="h-3 w-3" />
                          <span>6 replies</span>
                        </span>
                        <span>35 min ago</span>
                      </span>
                    </span>
                  </button>

                  <button
                    onClick={() => showToast("Discussion: Where should readiness checks live?")}
                    className="flex w-full items-start gap-3 p-4 text-left hover:bg-[#fbfaf7] dark:hover:bg-[#20231f] transition-colors"
                  >
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#e3e9e2] text-[8px] font-bold text-[#4f6b54] dark:bg-[#232f25] dark:text-[#7bb581]">
                      CA
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[9px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                        Where should readiness checks live?
                      </span>
                      <span className="mt-1 block text-[8px] leading-4 text-[#85847b] dark:text-[#aaa99f]">
                        Chidi A. · “I’m comparing startup and dependency checks…”
                      </span>
                      <span className="mt-2 flex items-center gap-3 text-[8px] text-[#8b887f] dark:text-[#77776f]">
                        <span className="flex items-center gap-1">
                          <MessageCircle className="h-3 w-3" />
                          <span>3 replies</span>
                        </span>
                        <span>Yesterday</span>
                      </span>
                    </span>
                  </button>
                </div>
              </section>
            </div>
          </section>
        </div>
      )}

      {/* VIEW 02: ALL WEEKS (12 WEEKS) */}
      {currentView === "weeks" && (
        <section className="mx-auto min-h-[calc(100vh-72px)] max-w-[1440px] px-4 pb-12 pt-7 sm:px-7 sm:pt-9 animate-in fade-in-50">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <button
                onClick={() => setCurrentView("overview")}
                className="mb-4 inline-flex items-center gap-1.5 text-[9px] font-semibold text-[#80672d] dark:text-[#d0a94e] hover:underline"
              >
                <ArrowLeft className="h-3 w-3" />
                <span>Back to overview</span>
              </button>
              <p className="mb-2 text-[9px] font-bold uppercase tracking-[.15em] text-[#9a792d] dark:text-[#d0a94e]">
                Cloud Native & Kubernetes · Cohort 09
              </p>
              <h1 className="font-display text-[26px] font-bold tracking-[-.05em] text-[#20231f] dark:text-[#f1efe8] sm:text-[32px]">
                Your learning<span className="text-[#b48b32]">.</span>
              </h1>
              <p className="mt-2 max-w-xl text-[11px] leading-5 text-[#696a62] dark:text-[#b5b4aa]">
                Choose a week to see its schedule, recordings, assignments, and materials together.
              </p>
            </div>

            <span className="rounded-lg border border-[#e8e5de] bg-[#fffefa] px-3 py-2 text-[9px] font-medium text-[#696a62] dark:border-[#34362f] dark:bg-[#1a1d18] dark:text-[#b5b4aa]">
              {courseWeeks.length} learning weeks <span className="mx-1 text-[#c7c2b6] dark:text-[#52554a]">·</span> Sample curriculum
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {courseWeeks.map((w, index) => {
              const weekNum = String(index + 1).padStart(2, "0");
              return (
                <button
                  key={w.title}
                  onClick={() => {
                    setSelectedWeekIndex(index);
                    setCurrentView("weekDetail");
                  }}
                  className="week-card group focus-visible:outline-2 focus-visible:outline-[#c39a3b]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f1ead7] text-[9px] font-bold text-[#80672d] dark:bg-[#302b1d] dark:text-[#e4c676]">
                      W{weekNum}
                    </span>
                    <span
                      className={`rounded-md px-2 py-1 text-[7px] font-bold ${
                        w.state === "Completed"
                          ? "bg-[#e8ece7] text-[#58735d] dark:bg-[#232f25] dark:text-[#7bb581]"
                          : w.state === "In progress"
                          ? "bg-[#f1ead7] text-[#80672d] dark:bg-[#302b1d] dark:text-[#e4c676]"
                          : "bg-[#f0eee8] text-[#696a62] dark:bg-[#252822] dark:text-[#b5b4aa]"
                      }`}
                    >
                      {w.state}
                    </span>
                  </div>

                  <h2 className="font-display mt-4 text-[11px] font-bold leading-4 text-[#20231f] dark:text-[#f1efe8]">
                    {w.title}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-[8px] leading-4 text-[#77776f] dark:text-[#b5b4aa]">
                    {w.topic}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-[#efede7] pt-3 text-[8px] text-[#85847b] dark:border-[#34362f] dark:text-[#aaa99f]">
                    <span>{w.date}</span>
                    <span className="flex items-center gap-1 font-bold text-[#80672d] dark:text-[#d0a94e] group-hover:translate-x-0.5 transition-transform">
                      <span>Open week</span>
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <p className="mt-6 flex items-center gap-2 text-[8px] text-[#85847b] dark:text-[#aaa99f]">
            <Info className="h-3.5 w-3.5 shrink-0" />
            <span>Each course can contain any number of published weeks. The week list and count follow the curriculum data.</span>
          </p>
        </section>
      )}

      {/* VIEW 03: WEEK DETAIL WITH INTERACTIVE RECORDING & CALENDAR */}
      {currentView === "weekDetail" && (
        <section className="mx-auto min-h-[calc(100vh-72px)] max-w-[1440px] px-4 pb-12 pt-7 sm:px-7 sm:pt-9 animate-in fade-in-50">
          <button
            onClick={() => setCurrentView("weeks")}
            className="mb-5 inline-flex items-center gap-1.5 text-[9px] font-semibold text-[#80672d] dark:text-[#d0a94e] hover:underline"
          >
            <ArrowLeft className="h-3 w-3" />
            <span>All weeks</span>
          </button>

          <div className="mb-6">
            <p className="text-[9px] font-bold uppercase tracking-[.14em] text-[#9a792d] dark:text-[#d0a94e]">
              Cloud Native & Kubernetes · Week 0{selectedWeekIndex + 1} · {currentWeek.date}
            </p>
            <h1 className="font-display mt-2 text-[24px] font-bold tracking-[-.05em] text-[#20231f] dark:text-[#f1efe8] sm:text-[30px]">
              {currentWeek.title}
              <span className="text-[#b48b32]">.</span>
            </h1>
            <p className="mt-2 max-w-2xl text-[10px] leading-5 text-[#696a62] dark:text-[#b5b4aa]">
              {currentWeek.focus}
            </p>
          </div>

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,.75fr)]">
            <div className="space-y-5">
              {/* Schedule Card */}
              <section>
                <div className="mb-2 flex items-center justify-between">
                  <h2 className="font-display text-[13px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                    Week schedule
                  </h2>
                  <span className="text-[8px] text-[#85847b] dark:text-[#aaa99f]">Times shown in UTC</span>
                </div>

                <div className="detail-card overflow-hidden">
                  {/* Concluded lecture with video preview */}
                  <div className="detail-row">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#e8ece7] text-[#58735d] dark:bg-[#232f25] dark:text-[#7bb581]">
                      <CircleCheck className="h-4 w-4" />
                    </span>
                    <div className="flex-1">
                      <b className="text-[9px] text-[#20231f] dark:text-[#f1efe8]">
                        Architecture lecture & system walkthrough
                      </b>
                      <span className="ml-2 rounded-full bg-[#e8ece7] px-1.5 py-0.5 text-[7px] font-bold text-[#58735d] dark:bg-[#232f25] dark:text-[#7bb581]">
                        Concluded
                      </span>
                      <p className="mt-1 text-[8px] text-[#85847b] dark:text-[#aaa99f]">
                        Monday · 18:00–20:00 UTC
                      </p>

                      {/* Video Recording Preview */}
                      <div className="mt-3 overflow-hidden rounded-xl border border-[#343a43] bg-[#131820]">
                        <button
                          type="button"
                          onClick={() => showToast("Recording preview · stream connected")}
                          className="video-preview relative block aspect-video w-full overflow-hidden text-left"
                        >
                          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_20%,rgba(195,154,59,.22),transparent_42%),linear-gradient(135deg,#252c34,#11161d_68%)]" />
                          <div className="absolute inset-0 p-4 sm:p-6">
                            <div className="flex justify-between">
                              <span className="rounded-md border border-white/15 bg-black/20 px-2 py-1 text-[7px] font-bold uppercase tracking-widest text-white/75">
                                Class recording
                              </span>
                              <span className="rounded-md bg-black/35 px-2 py-1 font-mono text-[7px] text-white/80">
                                1:42:18
                              </span>
                            </div>

                            <div className="absolute left-[8%] right-[8%] top-[27%] rounded-lg border border-white/10 bg-[#1b222b]/85 p-3 shadow-2xl backdrop-blur-xs sm:p-5">
                              <span className="text-[7px] font-semibold uppercase tracking-wider text-[#d4b35b]">
                                Architecture lecture
                              </span>
                              <p className="font-display mt-1 text-[clamp(11px,2.2vw,18px)] font-bold leading-tight text-white">
                                {currentWeek.title}
                              </p>
                              <div className="mt-2.5 flex items-center gap-2">
                                <span className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[6px] text-white/75">
                                  REQUEST
                                </span>
                                <span className="h-px flex-1 bg-[#c39a3b]/70" />
                                <span className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[6px] text-white/75">
                                  SERVICE
                                </span>
                                <span className="h-px flex-1 bg-[#c39a3b]/70" />
                                <span className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[6px] text-white/75">
                                  STATE
                                </span>
                              </div>
                            </div>

                            <span className="play-orb absolute left-1/2 top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/30 bg-[#c39a3b] text-[#20231f] shadow-xl">
                              <Play className="ml-0.5 h-4 w-4 fill-current" />
                            </span>

                            <span className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/80 to-transparent" />
                            <span className="absolute bottom-3 left-4 right-4 flex items-center gap-2">
                              <span className="h-1 flex-1 rounded-full bg-white/30">
                                <span className="block h-full w-1/3 rounded-full bg-[#c39a3b]" />
                              </span>
                              <span className="font-mono text-[7px] text-white/80">34:10 / 1:42:18</span>
                            </span>
                          </div>
                        </button>
                        <div className="flex items-center justify-between px-3 py-2.5 bg-[#1a1d18]">
                          <div>
                            <b className="block text-[8px] text-white">Architecture lecture recording</b>
                            <span className="text-[7px] text-[#aaa99f]">Cohort 09 · Session notes available</span>
                          </div>
                          <button
                            onClick={() => showToast("Session notes opened")}
                            className="rounded-md border border-[#383a32] px-2 py-1 text-[7px] font-semibold text-white hover:bg-[#252822]"
                          >
                            Notes
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Upcoming Lab Checkpoint */}
                  <div className="detail-row">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#f1ead7] text-[#80672d] dark:bg-[#302b1d] dark:text-[#e4c676]">
                      <Video className="h-4 w-4" />
                    </span>
                    <div className="flex-1">
                      <b className="text-[9px] text-[#20231f] dark:text-[#f1efe8]">
                        Lab handoff & verification checkpoint
                      </b>
                      <span className="ml-2 rounded-full bg-[#f7efdd] px-1.5 py-0.5 text-[7px] font-bold text-[#80672d] dark:bg-[#38311f] dark:text-[#e4c676]">
                        Upcoming
                      </span>
                      <p className="mt-1 text-[8px] text-[#85847b] dark:text-[#aaa99f]">
                        Wednesday · 17:00–19:00 UTC · Cohort 09
                      </p>
                      <button
                        onClick={() => showToast("Opening cohort live classroom...")}
                        className="mt-2 inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#20231f] px-3 text-[8px] font-semibold text-white hover:bg-[#383b34] dark:bg-[#34362f] dark:hover:bg-[#43463d] transition-colors"
                      >
                        <Video className="h-3 w-3" />
                        <span>Join session</span>
                      </button>
                      <p className="mt-1 text-[7px] text-[#85847b] dark:text-[#aaa99f]">
                        Room opens 10 minutes before the session.
                      </p>
                    </div>
                  </div>

                  {/* Peer Code Review */}
                  <div className="detail-row">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#f0eee8] text-[#696a62] dark:bg-[#252822] dark:text-[#aaa99f]">
                      <UsersRound className="h-4 w-4" />
                    </span>
                    <div className="flex-1">
                      <b className="text-[9px] text-[#20231f] dark:text-[#f1efe8]">
                        Peer code review & capstone demo
                      </b>
                      <span className="ml-2 rounded-full bg-[#f0eee8] px-1.5 py-0.5 text-[7px] font-bold text-[#696a62] dark:bg-[#252822] dark:text-[#aaa99f]">
                        Upcoming
                      </span>
                      <p className="mt-1 text-[8px] text-[#85847b] dark:text-[#aaa99f]">
                        Friday · 18:00–19:30 UTC
                      </p>
                      <button
                        onClick={() => showToast("Event added to your calendar")}
                        className="mt-2 rounded-md border border-[#e8e5de] px-2.5 py-1.5 text-[8px] font-semibold text-[#20231f] hover:bg-[#f8f7f4] dark:border-[#383a32] dark:text-[#f1efe8] dark:hover:bg-[#252822]"
                      >
                        Add to calendar
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              {/* Assignment Brief in Week */}
              <section className="detail-card p-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-[12px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                    This week’s assignment
                  </h2>
                  <span className="rounded-md bg-[#f7efdd] px-2 py-1 text-[7px] font-bold text-[#80672d] dark:bg-[#38311f] dark:text-[#e4c676]">
                    Due Sunday
                  </span>
                </div>
                <h3 className="mt-2 text-[10px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                  {currentWeek.assignment}
                </h3>
                <p className="mt-1 text-[8px] leading-4 text-[#77776f] dark:text-[#aaa99f]">
                  Apply this week’s concepts in a practical deliverable. Open the brief for requirements, rubric, and submission guidance.
                </p>
                <button
                  onClick={() => {
                    setSelectedAssignmentId("a1");
                    setCurrentView("assignmentDetail");
                  }}
                  className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#c39a3b] px-3 text-[8px] font-bold text-[#20231f] hover:bg-[#d0a94e] transition-colors"
                >
                  <span>Open assignment brief</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </section>
            </div>

            {/* Sidebar */}
            <aside className="space-y-4">
              <article className="detail-card p-4">
                <p className="text-[8px] font-bold uppercase tracking-wider text-[#85847b] dark:text-[#aaa99f]">
                  Break-It Lab
                </p>
                <h3 className="mt-1 text-[10px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                  {selectedWeekIndex === 1 ? "The runaway deployment" : "Weekly failure drill"}
                </h3>
                <p className="mt-2 text-[8px] leading-4 text-[#77776f] dark:text-[#aaa99f]">
                  Practice diagnosing a realistic failure using this week’s ideas.
                </p>
                <button
                  onClick={() => showToast("Opening failure drill challenge...")}
                  className="mt-3 rounded-lg border border-[#e8e5de] px-3 py-1.5 text-[8px] font-semibold text-[#20231f] hover:bg-[#f8f7f4] dark:border-[#383a32] dark:text-[#f1efe8] dark:hover:bg-[#252822]"
                >
                  Open lab →
                </button>
              </article>

              <article className="detail-card bg-[#f4f1e8] p-4 dark:bg-[#20231f]">
                <h3 className="text-[9px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                  Cohort conversation
                </h3>
                <p className="mt-2 text-[8px] leading-4 text-[#696a62] dark:text-[#aaa99f]">
                  What trade-offs did you make while working on {currentWeek.assignment}?
                </p>
                <button
                  onClick={() => showToast("Cohort conversation opened")}
                  className="mt-2 text-[8px] font-bold text-[#80672d] dark:text-[#d0a94e] hover:underline"
                >
                  Discuss with your cohort →
                </button>
              </article>
            </aside>
          </div>
        </section>
      )}

      {/* VIEW 04: ASSIGNMENTS LIST */}
      {currentView === "assignments" && (
        <section className="mx-auto min-h-[calc(100vh-72px)] max-w-[1440px] px-4 pb-12 pt-7 sm:px-7 sm:pt-9 animate-in fade-in-50">
          <button
            onClick={() => setCurrentView("overview")}
            className="mb-5 inline-flex items-center gap-1.5 text-[9px] font-semibold text-[#80672d] dark:text-[#d0a94e] hover:underline"
          >
            <ArrowLeft className="h-3 w-3" />
            <span>Back to overview</span>
          </button>

          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[.14em] text-[#9a792d] dark:text-[#d0a94e]">
                Cloud Native & Kubernetes · Cohort 09
              </p>
              <h1 className="font-display mt-2 text-[26px] font-bold tracking-[-.05em] text-[#20231f] dark:text-[#f1efe8]">
                Assignments<span className="text-[#b48b32]">.</span>
              </h1>
              <p className="mt-2 text-[10px] text-[#696a62] dark:text-[#b5b4aa]">
                Weekly deliverables, submissions, and instructor feedback.
              </p>
            </div>
            <span className="rounded-md border border-[#e8e5de] bg-[#fffefa] px-2.5 py-1.5 text-[8px] text-[#77776f] dark:border-[#34362f] dark:bg-[#1a1d18] dark:text-[#b5b4aa]">
              Preview workspace
            </span>
          </div>

          {/* Metric cards */}
          <div className="grid gap-3 sm:grid-cols-3">
            <article className="detail-card p-3">
              <small className="text-[8px] text-[#85847b] dark:text-[#aaa99f]">To do</small>
              <b className="font-display mt-1 block text-[17px] text-[#20231f] dark:text-[#f1efe8]">
                {assignments.filter((a) => a.status === "To do").length}
              </b>
            </article>
            <article className="detail-card p-3">
              <small className="text-[8px] text-[#85847b] dark:text-[#aaa99f]">In review</small>
              <b className="font-display mt-1 block text-[17px] text-[#80672d] dark:text-[#d0a94e]">
                {assignments.filter((a) => a.status === "In review").length}
              </b>
            </article>
            <article className="detail-card p-3">
              <small className="text-[8px] text-[#85847b] dark:text-[#aaa99f]">Completed</small>
              <b className="font-display mt-1 block text-[17px] text-emerald-600 dark:text-emerald-400">
                {assignments.filter((a) => a.status === "Completed").length}
              </b>
            </article>
          </div>

          {/* Filters */}
          <div className="mt-4 flex flex-wrap gap-2">
            {(["All", "To do", "In review", "Completed"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setAssignmentFilter(f)}
                className="assignment-filter"
                aria-pressed={assignmentFilter === f}
              >
                {f === "All" ? "All assignments" : f}
              </button>
            ))}
          </div>

          {/* Cards */}
          <div className="mt-3 grid gap-3 lg:grid-cols-2">
            {filteredAssignments.map((a) => (
              <article key={a.id} className="assignment-card p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[7px] font-bold uppercase tracking-widest text-[#9a792d] dark:text-[#d0a94e]">
                    Week 0{a.week}
                  </span>
                  <span
                    className={`rounded-full px-2 py-1 text-[7px] font-bold ${
                      a.status === "Completed"
                        ? "bg-[#e8ece7] text-[#58735d] dark:bg-[#232f25] dark:text-[#7bb581]"
                        : a.status === "In review"
                        ? "bg-[#f7efdd] text-[#80672d] dark:bg-[#38311f] dark:text-[#e4c676]"
                        : "bg-[#f1ead7] text-[#80672d] dark:bg-[#302b1d] dark:text-[#e4c676]"
                    }`}
                  >
                    {a.status}
                  </span>
                </div>

                <h2 className="font-display mt-3 text-[11px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                  {a.title}
                </h2>
                <p className="mt-1.5 text-[8px] leading-4 text-[#77776f] dark:text-[#aaa99f]">
                  {a.summary}
                </p>

                <div className="mt-3 flex items-center justify-between border-t border-[#efede7] pt-3 dark:border-[#34362f]">
                  <span className="text-[7px] text-[#85847b] dark:text-[#aaa99f]">Due {a.due}</span>
                  <button
                    onClick={() => {
                      setSelectedAssignmentId(a.id);
                      setCurrentView("assignmentDetail");
                    }}
                    className="text-[8px] font-bold text-[#80672d] dark:text-[#d0a94e] hover:underline"
                  >
                    View details →
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* VIEW 05: ASSIGNMENT DETAIL & SUBMISSION */}
      {currentView === "assignmentDetail" && (
        <section className="mx-auto min-h-[calc(100vh-72px)] max-w-[1440px] px-4 pb-12 pt-7 sm:px-7 sm:pt-9 animate-in fade-in-50">
          <button
            onClick={() => setCurrentView("assignments")}
            className="mb-5 inline-flex items-center gap-1.5 text-[9px] font-semibold text-[#80672d] dark:text-[#d0a94e] hover:underline"
          >
            <ArrowLeft className="h-3 w-3" />
            <span>All assignments</span>
          </button>

          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[.14em] text-[#9a792d] dark:text-[#d0a94e]">
                Week 0{currentAssignment.week} · Cloud Native & Kubernetes
              </p>
              <h1 className="font-display mt-2 text-[23px] font-bold tracking-[-.05em] text-[#20231f] dark:text-[#f1efe8] sm:text-[29px]">
                {currentAssignment.title}
                <span className="text-[#b48b32]">.</span>
              </h1>
              <p className="mt-2 text-[9px] text-[#77776f] dark:text-[#aaa99f]">
                Assignment 0{currentAssignment.week} <span className="mx-1 text-[#c7c2b6]">·</span> {currentAssignment.max} points{" "}
                <span className="mx-1 text-[#c7c2b6]">·</span> Due {currentAssignment.due}
              </p>
            </div>

            <span
              className={`rounded-full px-2.5 py-1.5 text-[8px] font-bold ${
                currentSubmitted
                  ? "bg-[#e8ece7] text-[#58735d] dark:bg-[#232f25] dark:text-[#7bb581]"
                  : "bg-[#f7efdd] text-[#80672d] dark:bg-[#38311f] dark:text-[#e4c676]"
              }`}
            >
              {currentSubmitted ? "Submitted · In review" : currentAssignment.status}
            </span>
          </div>

          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,.65fr)]">
            {/* Left Content */}
            <div className="space-y-4">
              {/* Overview */}
              <section className="detail-card p-4 sm:p-5">
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#f1ead7] text-[#80672d] dark:bg-[#302b1d] dark:text-[#e4c676]">
                    <Goal className="h-4 w-4" />
                  </span>
                  <h2 className="font-display text-[12px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                    Assignment overview
                  </h2>
                </div>
                <p className="mt-3 text-[9px] leading-5 text-[#55564f] dark:text-[#aaa99f]">
                  {currentAssignment.summary}
                </p>
                <div className="mt-4 rounded-lg bg-[#f8f7f4] p-3 dark:bg-[#20231f]">
                  <p className="text-[8px] font-bold uppercase tracking-wider text-[#85847b] dark:text-[#aaa99f]">
                    What you’ll demonstrate
                  </p>
                  <p className="mt-1.5 text-[8px] leading-4 text-[#696a62] dark:text-[#aaa99f]">
                    Apply the week’s engineering concepts to a realistic task, verify your decisions, and explain the reasoning behind your approach.
                  </p>
                </div>
              </section>

              {/* Instructions */}
              <section className="detail-card p-4 sm:p-5">
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#e8ece7] text-[#58735d] dark:bg-[#232f25] dark:text-[#7bb581]">
                    <ScrollText className="h-4 w-4" />
                  </span>
                  <h2 className="font-display text-[12px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                    Instructions
                  </h2>
                </div>
                <p className="mt-3 whitespace-pre-line text-[9px] leading-5 text-[#55564f] dark:text-[#aaa99f]">
                  {currentAssignment.instructions}
                </p>
              </section>

              {/* Tasks Checklist */}
              <section className="detail-card p-4 sm:p-5">
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#f1ead7] text-[#80672d] dark:bg-[#302b1d] dark:text-[#e4c676]">
                    <ListChecks className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="font-display text-[12px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                      Tasks to complete
                    </h2>
                    <p className="mt-0.5 text-[8px] text-[#85847b] dark:text-[#aaa99f]">
                      Use this checklist to track your work.
                    </p>
                  </div>
                </div>

                <div className="mt-3 space-y-2">
                  {currentAssignment.tasks.map((task, i) => (
                    <label
                      key={i}
                      className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-[#efede7] p-2.5 hover:bg-[#fbfaf7] dark:border-[#34362f] dark:hover:bg-[#20231f] transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(currentChecked[i])}
                        onChange={() => handleTaskToggle(i)}
                        className="mt-0.5 accent-[#a47f2d]"
                      />
                      <span className="text-[8px] leading-4 text-[#55564f] dark:text-[#aaa99f]">
                        {task}
                      </span>
                    </label>
                  ))}
                </div>
                <p className="mt-2 text-[7px] text-[#85847b] dark:text-[#aaa99f]">
                  {currentCheckedCount} of {currentAssignment.tasks.length} tasks checked
                </p>
              </section>

              {/* Rubric */}
              <section className="detail-card overflow-hidden">
                <div className="border-b border-[#efede7] p-4 sm:p-5 dark:border-[#34362f]">
                  <div className="flex items-center gap-2">
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#e8ece7] text-[#58735d] dark:bg-[#232f25] dark:text-[#7bb581]">
                      <ChartNoAxesColumnIncreasing className="h-4 w-4" />
                    </span>
                    <div>
                      <h2 className="font-display text-[12px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                        Grading rubric
                      </h2>
                      <p className="mt-0.5 text-[8px] text-[#85847b] dark:text-[#aaa99f]">
                        How your {currentAssignment.max} points are awarded
                      </p>
                    </div>
                  </div>
                </div>
                <div className="divide-y divide-[#efede7] dark:divide-[#34362f]">
                  {currentAssignment.rubric.map((r, i) => (
                    <div key={i} className="flex items-start gap-3 p-3.5 sm:px-5">
                      <div className="min-w-0 flex-1">
                        <b className="block text-[8px] text-[#20231f] dark:text-[#f1efe8]">{r[0]}</b>
                        <p className="mt-1 text-[8px] leading-4 text-[#77776f] dark:text-[#aaa99f]">{r[1]}</p>
                      </div>
                      <span className="shrink-0 rounded-md bg-[#f8f7f4] px-2 py-1 text-[8px] font-bold text-[#696a62] dark:bg-[#252822] dark:text-[#b5b4aa]">
                        {r[2]} pts
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between bg-[#fbfaf7] px-4 py-3 text-[8px] dark:bg-[#20231f]">
                  <span className="font-semibold text-[#20231f] dark:text-[#f1efe8]">Total possible</span>
                  <b className="text-[#20231f] dark:text-[#f1efe8]">
                    {currentAssignment.rubric.reduce((acc, r) => acc + r[2], 0)} points
                  </b>
                </div>
              </section>

              {/* Submission Instructions */}
              <section className="detail-card p-4 sm:p-5">
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#f1ead7] text-[#80672d] dark:bg-[#302b1d] dark:text-[#e4c676]">
                    <Send className="h-4 w-4" />
                  </span>
                  <h2 className="font-display text-[12px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                    Submission instructions
                  </h2>
                </div>
                <p className="mt-3 text-[9px] leading-5 text-[#55564f] dark:text-[#aaa99f]">
                  {currentAssignment.submission}
                </p>
                <ol className="mt-3 space-y-1 text-[8px] text-[#696a62] dark:text-[#aaa99f]">
                  <li>1. Confirm each required task is complete.</li>
                  <li>2. Add your repository URL and required files in the submission panel.</li>
                  <li>3. Review the attached documents, then submit before the deadline.</li>
                </ol>
              </section>
            </div>

            {/* Right Aside Submission Form */}
            <aside className="space-y-4 xl:sticky xl:top-[88px]">
              <section className="detail-card overflow-hidden">
                <div className="border-b border-[#efede7] bg-[#fbfaf7] p-4 dark:border-[#34362f] dark:bg-[#20231f]">
                  <p className="text-[8px] font-bold uppercase tracking-wider text-[#85847b] dark:text-[#aaa99f]">
                    Your submission
                  </p>
                  <h2 className="font-display mt-1 text-[12px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                    {currentSubmitted ? "Submitted for review" : "Ready when you are"}
                  </h2>
                  <p className="mt-1 text-[8px] text-[#77776f] dark:text-[#aaa99f]">
                    {currentSubmitted
                      ? `Submitted ${currentSubmitted.time}. Your files are saved below.`
                      : `Due ${currentAssignment.due}`}
                  </p>
                </div>

                <div className="space-y-4 p-4">
                  {/* Repo URL */}
                  <div>
                    <label className="block text-[8px] font-semibold text-[#20231f] dark:text-[#f1efe8]">
                      Repository URL{" "}
                      {currentAssignment.repoRequired ? (
                        <span className="text-red-700">*</span>
                      ) : (
                        <span className="font-normal text-[#85847b] dark:text-[#aaa99f]">Optional</span>
                      )}
                    </label>
                    <input
                      type="url"
                      readOnly={Boolean(currentSubmitted)}
                      value={currentSubmitted ? currentSubmitted.url : repoInput}
                      onChange={(e) => setRepoInput(e.target.value)}
                      placeholder="https://github.com/you/project"
                      className="mt-1.5 h-9 w-full rounded-lg border border-[#dedbd3] bg-white px-2.5 text-[8px] font-normal outline-none focus:border-[#c39a3b] dark:border-[#383a32] dark:bg-[#20231f] dark:text-[#f1efe8]"
                    />
                  </div>

                  {/* File Upload Zone */}
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[8px] font-semibold text-[#20231f] dark:text-[#f1efe8]">
                        Files{" "}
                        {currentAssignment.fileRequired ? (
                          <span className="text-red-700">*</span>
                        ) : (
                          <span className="font-normal text-[#85847b] dark:text-[#aaa99f]">Optional</span>
                        )}
                      </span>
                      <span className="text-[7px] text-[#85847b] dark:text-[#aaa99f]">Up to 10 MB each</span>
                    </div>
                    <p className="mt-0.5 text-[7px] text-[#77776f] dark:text-[#aaa99f]">
                      {currentAssignment.fileLabel} · PDF, DOCX, PNG, JPG, TXT, ZIP
                    </p>

                    {!currentSubmitted && (
                      <div
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={handleFileDrop}
                        className="upload-zone mt-2 flex cursor-pointer flex-col items-center px-4 py-5 text-center"
                        onClick={() => document.getElementById("filePicker")?.click()}
                      >
                        <input
                          id="filePicker"
                          type="file"
                          multiple
                          accept=".pdf,.png,.jpg,.jpeg,.txt"
                          className="sr-only"
                          onChange={handleFileInput}
                        />
                        <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f1ead7] text-[#80672d] dark:bg-[#302b1d] dark:text-[#e4c676]">
                          <UploadCloud className="h-4 w-4" />
                        </span>
                        <b className="mt-2 text-[8px] text-[#20231f] dark:text-[#f1efe8]">
                          Drop files here, or <span className="text-[#80672d] dark:text-[#d0a94e] underline">browse</span>
                        </b>
                        <span className="mt-1 text-[7px] text-[#85847b] dark:text-[#aaa99f]">
                          PDF, DOCX, images, text, or ZIP · max 10 MB
                        </span>
                      </div>
                    )}

                    {/* Files List */}
                    <div className="mt-2 space-y-2">
                      {(currentSubmitted ? currentSubmitted.files : uploadedFiles).map((f, i) => (
                        <article key={i} className="file-preview flex items-center gap-2 p-2">
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#f1ead7] text-[#80672d] dark:bg-[#302b1d] dark:text-[#e4c676]">
                            {f.type.startsWith("image/") ? (
                              <ImageIcon className="h-3.5 w-3.5" />
                            ) : (
                              <FileText className="h-3.5 w-3.5" />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <b className="block truncate text-[7px] text-[#20231f] dark:text-[#f1efe8]">{f.name}</b>
                            <small className="text-[7px] text-[#85847b] dark:text-[#aaa99f]">
                              {formatBytes(f.size)} {currentSubmitted ? "· Submitted" : "· Ready to attach"}
                            </small>
                          </span>
                          <button
                            type="button"
                            onClick={() => setPreviewFile(f)}
                            className="rounded-md px-1.5 py-1 text-[7px] font-bold text-[#80672d] dark:text-[#d0a94e] hover:bg-[#f1ead7] dark:hover:bg-[#302b1d]"
                          >
                            Preview
                          </button>
                          {!currentSubmitted && (
                            <button
                              type="button"
                              onClick={() => removeUploadedFile(i)}
                              className="grid h-6 w-6 place-items-center rounded text-[#85847b] hover:bg-[#f0eee8] dark:hover:bg-[#252822]"
                              aria-label="Remove file"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          )}
                        </article>
                      ))}
                    </div>
                  </div>

                  {/* Note to instructor */}
                  <div>
                    <label className="block text-[8px] font-semibold text-[#20231f] dark:text-[#f1efe8]">
                      Note to your instructor <span className="font-normal text-[#85847b] dark:text-[#aaa99f]">Optional</span>
                    </label>
                    <textarea
                      readOnly={Boolean(currentSubmitted)}
                      rows={3}
                      value={currentSubmitted ? currentSubmitted.note : noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder="Add a note about your approach or anything you’d like reviewed."
                      className="mt-1.5 w-full resize-none rounded-lg border border-[#dedbd3] bg-white p-2.5 text-[8px] font-normal outline-none focus:border-[#c39a3b] dark:border-[#383a32] dark:bg-[#20231f] dark:text-[#f1efe8]"
                    />
                  </div>

                  {/* Action or received badge */}
                  {currentSubmitted ? (
                    <div className="rounded-lg border border-[#dce8dc] bg-[#eff5ee] p-3 dark:border-[#2a402d] dark:bg-[#1c2c1e]">
                      <div className="flex items-center gap-2 text-[#45664b] dark:text-[#7bb581]">
                        <CircleCheck className="h-4 w-4" />
                        <b className="text-[8px]">Submission received</b>
                      </div>
                      <p className="mt-1 text-[7px] leading-4 text-[#56715a] dark:text-[#9bc79f]">
                        Your uploaded documents are attached to this submission. Use Preview to review them after submission.
                      </p>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleAssignmentSubmit}
                      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#c39a3b] text-[9px] font-bold text-[#20231f] hover:bg-[#d0a94e] shadow-xs active:scale-[0.99] transition-all"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>Submit assignment</span>
                    </button>
                  )}
                </div>
              </section>

              <section className="detail-card p-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#80672d] dark:text-[#d0a94e]" />
                  <b className="text-[8px] text-[#20231f] dark:text-[#f1efe8]">Before you submit</b>
                </div>
                <p className="mt-2 text-[7px] leading-4 text-[#77776f] dark:text-[#aaa99f]">
                  Check that links are accessible to your instructor. Never upload passwords, access tokens, or private learner data.
                </p>
              </section>
            </aside>
          </div>
        </section>
      )}

      {/* Document Preview Modal */}
      {previewFile && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#141612]/75 p-3 backdrop-blur-xs"
          onClick={() => setPreviewFile(null)}
        >
          <section
            className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#d8d5cc] bg-[#fffefa] shadow-2xl dark:border-[#383a32] dark:bg-[#1a1d18]"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <header className="flex items-center justify-between border-b border-[#e8e5de] px-4 py-3 dark:border-[#34362f]">
              <div>
                <h3 className="text-[11px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                  {previewFile.name}
                </h3>
                <p className="mt-0.5 text-[8px] text-[#85847b] dark:text-[#aaa99f]">
                  {formatBytes(previewFile.size)} · Pre-submission document preview
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewFile(null)}
                className="grid h-8 w-8 place-items-center rounded-lg hover:bg-[#f0eee8] dark:hover:bg-[#252822]"
                aria-label="Close preview"
              >
                <X className="h-4 w-4" />
              </button>
            </header>
            <div className="flex-1 overflow-auto bg-[#f0eee8] p-3 sm:p-6 dark:bg-[#20231f]">
              {previewFile.type.startsWith("image/") ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewFile.url}
                  alt={previewFile.name}
                  className="mx-auto max-h-[75vh] max-w-full rounded-lg bg-white object-contain shadow"
                />
              ) : previewFile.type === "application/pdf" ? (
                <iframe
                  title={`PDF preview: ${previewFile.name}`}
                  src={previewFile.url}
                  className="h-[70vh] w-full rounded-lg border border-[#dedbd3] bg-white"
                />
              ) : (
                <div className="mx-auto mt-14 max-w-sm rounded-xl bg-white p-8 text-center shadow dark:bg-[#1a1d18]">
                  <FileText className="mx-auto h-8 w-8 text-[#80672d] dark:text-[#d0a94e]" />
                  <h3 className="mt-3 text-[11px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                    Document attached
                  </h3>
                  <p className="mt-2 text-[8px] leading-4 text-[#77776f] dark:text-[#aaa99f]">
                    {previewFile.name} is attached to your submission and will be reviewed by your instructor.
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {/* Floating Action Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 rounded-xl bg-[#20231f] px-4 py-3 text-[10px] font-medium text-white shadow-xl dark:bg-[#1a1d18] dark:border dark:border-[#383a32] flex items-center gap-2"
        >
          <Check className="h-3.5 w-3.5 text-[#c39a3b]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
