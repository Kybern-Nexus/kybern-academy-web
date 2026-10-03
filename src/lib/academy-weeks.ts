export interface WeekItem {
  weekNumber: number;
  title: string;
  topic: string;
  state: "Completed" | "In progress" | "Coming up" | "Upcoming";
  date: string;
  assignment: string;
  focus: string;
}

export const COURSE_WEEKS: WeekItem[] = [
  {
    weekNumber: 1,
    title: "Core System Architecture & Concurrency",
    topic: "Go runtime, goroutines, channels, and race detection",
    state: "Completed",
    date: "Sep 21–27",
    assignment: "Concurrent worker pool",
    focus: "Model concurrent work and verify correctness with race detection.",
  },
  {
    weekNumber: 2,
    title: "PostgreSQL Indexing & Storage Engines",
    topic: "B-trees, WAL, MVCC, and query plans",
    state: "In progress",
    date: "Sep 28–Oct 4",
    assignment: "Resilient service deployment",
    focus: "Read query plans, choose indexes, and reason about storage trade-offs.",
  },
  {
    weekNumber: 3,
    title: "Reliable Service Boundaries",
    topic: "Timeouts, retries, idempotency, and backpressure",
    state: "Coming up",
    date: "Oct 5–11",
    assignment: "Retry-safe worker review",
    focus: "Design service boundaries that remain understandable under partial failure.",
  },
  {
    weekNumber: 4,
    title: "Cloud Native Workloads",
    topic: "Containers, Kubernetes primitives, and deployments",
    state: "Upcoming",
    date: "Oct 12–18",
    assignment: "Production deployment manifest",
    focus: "Package and deploy an application with explicit runtime guarantees.",
  },
  {
    weekNumber: 5,
    title: "Service Discovery & Networking",
    topic: "DNS, ingress, service routing, and TLS",
    state: "Upcoming",
    date: "Oct 19–25",
    assignment: "Trace a request across services",
    focus: "Follow a request through the network and explain each routing decision.",
  },
  {
    weekNumber: 6,
    title: "Observability in Production",
    topic: "Structured logs, metrics, traces, and alert design",
    state: "Upcoming",
    date: "Oct 26–Nov 1",
    assignment: "Instrument a critical path",
    focus: "Make system behavior visible with useful signals and actionable alerts.",
  },
  {
    weekNumber: 7,
    title: "Resilience & Fault Injection",
    topic: "Health checks, graceful shutdown, and recovery",
    state: "Upcoming",
    date: "Nov 2–8",
    assignment: "Failure-mode exercise",
    focus: "Observe how a service behaves when dependencies fail or slow down.",
  },
  {
    weekNumber: 8,
    title: "Data Pipelines & Asynchronous Work",
    topic: "Queues, consumers, ordering, and dead letters",
    state: "Upcoming",
    date: "Nov 9–15",
    assignment: "Build a reliable job processor",
    focus: "Design workers that preserve correctness through retries and restarts.",
  },
  {
    weekNumber: 9,
    title: "Security for Cloud Services",
    topic: "Identity, secrets, least privilege, and supply chain",
    state: "Upcoming",
    date: "Nov 16–22",
    assignment: "Harden a service release",
    focus: "Apply pragmatic security controls across code and deployment.",
  },
  {
    weekNumber: 10,
    title: "Performance & Capacity",
    topic: "Profiling, load testing, and resource budgets",
    state: "Upcoming",
    date: "Nov 23–29",
    assignment: "Find and fix a bottleneck",
    focus: "Measure before optimizing and communicate capacity limits clearly.",
  },
  {
    weekNumber: 11,
    title: "System Design Integration",
    topic: "Architecture decisions, trade-offs, and verification",
    state: "Upcoming",
    date: "Nov 30–Dec 6",
    assignment: "Architecture decision record",
    focus: "Connect implementation choices to system-level constraints.",
  },
  {
    weekNumber: 12,
    title: "Capstone Delivery & Review",
    topic: "Production readiness, demo, and peer review",
    state: "Upcoming",
    date: "Dec 7–13",
    assignment: "Capstone release and walkthrough",
    focus: "Present, verify, and defend a production-minded system.",
  },
];
