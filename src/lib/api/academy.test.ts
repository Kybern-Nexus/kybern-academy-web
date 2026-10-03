import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  confirmApplicationAccess,
  logoutApplicationAccess,
  startOrResumeApplication,
  saveApplicationDraft,
  submitApplicationForPayment,
  initializeEnrollmentCheckout,
  getPublishedCourseCurriculum,
  listCourseClassSessions,
  joinClassSession,
  listCourseAssignments,
  getMyAssignmentSubmission,
  submitAssignment,
  listCourseLabs,
  getLab,
  getMyLabSubmission,
  submitLabFix,
  getEnrollmentBilling,
  initializeInstallmentCheckout,
  listDiscussionThreads,
  createDiscussionThread,
  getDiscussionThread,
  createDiscussionReply,
  resolveDiscussionThread,
  setDiscussionReaction,
  removeDiscussionReaction,
  listNotifications,
  getNotificationUnreadCount,
  markNotificationRead,
  markAllNotificationsRead,
  createCurriculum,
  replaceCurriculumContent,
  submitCurriculum,
  createClassSession,
  listClassSessionAttendance,
  createAssignment,
  listAssignmentSubmissions,
  gradeAssignmentSubmission,
} from "./academy";
import { getCsrfToken, setCsrfToken, clearCsrfToken } from "@/lib/auth/csrf";

describe("Academy API Client Functions", () => {
  beforeEach(() => {
    clearCsrfToken();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    clearCsrfToken();
  });

  it("confirmApplicationAccess sends token to API and returns ApplicantSessionSuccess", async () => {
    const mockResponse = {
      data: {
        csrfToken: "csrf_token_test_12345",
        sessionExpiresAt: "2026-10-02T12:00:00Z",
      },
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/application-access/confirm");
      expect(init.method).toBe("POST");
      expect(JSON.parse(init.body)).toEqual({ token: "raw_magic_token_abc" });
      return {
        ok: true,
        status: 200,
        json: async () => mockResponse,
      };
    });

    const res = await confirmApplicationAccess("raw_magic_token_abc");
    expect(res).toEqual(mockResponse);
  });

  it("logoutApplicationAccess clears the in-memory CSRF token", async () => {
    setCsrfToken("active_csrf_token");
    expect(getCsrfToken()).toBe("active_csrf_token");

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 204,
    });

    await logoutApplicationAccess();
    expect(getCsrfToken()).toBeNull();
  });

  it("startOrResumeApplication transmits cohortId and courseId in request body", async () => {
    setCsrfToken("csrf_token_abc");

    const mockProgress = {
      data: {
        application: { id: "app-123", status: "draft" },
        profile: { firstName: "Test" },
        nextAction: "complete_application",
      },
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(init.method).toBe("POST");
      expect(init.headers["X-CSRF-Token"]).toBe("csrf_token_abc");
      expect(JSON.parse(init.body)).toEqual({
        cohortId: "cohort-1",
        courseId: "course-1",
      });
      return {
        ok: true,
        status: 200,
        json: async () => mockProgress,
      };
    });

    const res = await startOrResumeApplication("cohort-1", "course-1");
    expect(res.data.application.id).toBe("app-123");
  });

  it("saveApplicationDraft puts profile snapshot to draft endpoint with CSRF", async () => {
    setCsrfToken("csrf_token_abc");

    const mockProfile = {
      firstName: "Grace",
      lastName: "Hopper",
      phone: "+2348012345678",
      currentRole: "Compiler Architect",
      learningGoal: "Master distributed fault-tolerant topologies in production",
      experienceLevel: "Senior Engineer (5-8 yrs)",
      hasLaptop: true,
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/applications/app-777/draft");
      expect(init.method).toBe("PUT");
      expect(init.headers["X-CSRF-Token"]).toBe("csrf_token_abc");
      expect(JSON.parse(init.body)).toEqual(mockProfile);
      return {
        ok: true,
        status: 200,
        json: async () => ({ data: { application: { id: "app-777" } } }),
      };
    });

    await saveApplicationDraft("app-777", mockProfile);
  });

  it("submitApplicationForPayment passes chosen paymentPlan", async () => {
    setCsrfToken("csrf_token_abc");

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/applications/app-777/submit");
      expect(init.method).toBe("POST");
      expect(JSON.parse(init.body)).toEqual({ paymentPlan: "installments" });
      return {
        ok: true,
        status: 200,
        json: async () => ({
          data: {
            application: { id: "app-777" },
            reservation: { status: "held" },
            nextAction: "payment_required",
          },
        }),
      };
    });

    const res = await submitApplicationForPayment("app-777", "installments");
    expect(res.data.nextAction).toBe("payment_required");
  });

  it("initializeEnrollmentCheckout sends empty body and expects authoritative Gateway pricing", async () => {
    setCsrfToken("csrf_token_abc");

    const mockCheckout = {
      data: {
        paymentId: "pay-111",
        transactionId: "tx-222",
        amountMinor: 75000000,
        currency: "NGN",
        authorizationUrl: "https://checkout.paystack.com/access_code_123",
        provider: "paystack",
      },
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/applications/app-777/checkout");
      expect(init.method).toBe("POST");
      expect(init.body).toBeUndefined(); // Crucial: no client price or payer email
      return {
        ok: true,
        status: 200,
        json: async () => mockCheckout,
      };
    });

    const res = await initializeEnrollmentCheckout("app-777");
    expect(res.data.amountMinor).toBe(75000000);
    expect(res.data.currency).toBe("NGN");
    expect(res.data.authorizationUrl).toContain("paystack.com");
  });

  it("getPublishedCourseCurriculum requests the course curriculum endpoint", async () => {
    const mockCurriculum = {
      data: {
        version: { id: "curriculum-v1", courseId: "course-123", status: "published" },
        weeks: [
          {
            id: "week-1",
            position: 1,
            title: "Distributed Systems Foundations",
            summary: "Consensus, replication, and CAP theorem",
            materials: [
              {
                id: "mat-1",
                position: 1,
                kind: "repository",
                title: "Raft Consensus Starter",
                url: "https://github.com/kybern/raft-starter",
                description: "Lab repo",
              },
            ],
          },
        ],
      },
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/courses/course-123/curriculum");
      expect(init.method).toBe("GET");
      return {
        ok: true,
        status: 200,
        json: async () => mockCurriculum,
      };
    });

    const res = await getPublishedCourseCurriculum("course-123");
    expect(res.data.weeks).toHaveLength(1);
    expect(res.data.weeks[0].title).toBe("Distributed Systems Foundations");
  });

  it("listCourseClassSessions sends query pagination params", async () => {
    const mockSessions = {
      data: [
        {
          id: "session-1",
          courseId: "course-123",
          title: "Live Lecture: Raft Leader Election",
          startsAt: "2026-10-10T18:00:00Z",
          endsAt: "2026-10-10T20:00:00Z",
          status: "scheduled",
          recordings: [],
        },
      ],
      meta: { limit: 20, offset: 0, total: 1 },
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/courses/course-123/sessions?limit=20&offset=0");
      expect(init.method).toBe("GET");
      return {
        ok: true,
        status: 200,
        json: async () => mockSessions,
      };
    });

    const res = await listCourseClassSessions("course-123", { limit: 20, offset: 0 });
    expect(res.data).toHaveLength(1);
    expect(res.data[0].title).toContain("Raft Leader Election");
  });

  it("joinClassSession posts with CSRF token and returns meeting URL", async () => {
    setCsrfToken("csrf_token_session_join");
    const mockJoin = {
      data: {
        meetingUrl: "https://meet.kybern.edu/room-xyz",
        recorded: true,
        attendance: {
          id: "att-1",
          sessionId: "session-1",
          userId: "user-1",
          firstJoinedAt: "2026-10-10T18:01:00Z",
        },
      },
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/sessions/session-1/join");
      expect(init.method).toBe("POST");
      expect(init.headers["X-CSRF-Token"]).toBe("csrf_token_session_join");
      return {
        ok: true,
        status: 200,
        json: async () => mockJoin,
      };
    });

    const res = await joinClassSession("session-1");
    expect(res.data.meetingUrl).toBe("https://meet.kybern.edu/room-xyz");
    expect(res.data.recorded).toBe(true);
  });

  it("listCourseAssignments fetches assignments for a given course", async () => {
    const mockAssignments = {
      data: [
        {
          id: "asg-1",
          courseId: "course-123",
          title: "Implement Raft Log Compaction",
          maximumScore: 100,
          passingScore: 70,
          status: "open",
        },
      ],
      meta: { limit: 20, offset: 0, total: 1 },
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/courses/course-123/assignments");
      expect(init.method).toBe("GET");
      return {
        ok: true,
        status: 200,
        json: async () => mockAssignments,
      };
    });

    const res = await listCourseAssignments("course-123");
    expect(res.data).toHaveLength(1);
    expect(res.data[0].title).toBe("Implement Raft Log Compaction");
  });

  it("submitAssignment sends submission payload with CSRF token", async () => {
    setCsrfToken("csrf_token_asg_submit");
    const mockSubmission = {
      data: {
        id: "sub-1",
        assignmentId: "asg-1",
        status: "pending",
        revisionCount: 1,
        revisions: [],
        grades: [],
      },
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/assignments/asg-1/submissions");
      expect(init.method).toBe("POST");
      expect(init.headers["X-CSRF-Token"]).toBe("csrf_token_asg_submit");
      const body = JSON.parse(init.body);
      expect(body.repositoryUrl).toBe("https://github.com/student/raft-lab");
      expect(body.comment).toBe("Completed leader election and log compaction");
      return {
        ok: true,
        status: 201,
        json: async () => mockSubmission,
      };
    });

    const res = await submitAssignment("asg-1", {
      repositoryUrl: "https://github.com/student/raft-lab",
      comment: "Completed leader election and log compaction",
      files: [],
    });
    expect(res.data.id).toBe("sub-1");
    expect(res.data.status).toBe("pending");
  });

  it("getMyAssignmentSubmission fetches the learner's submission", async () => {
    const mockSubmission = {
      data: {
        id: "sub-1",
        assignmentId: "asg-1",
        status: "passed",
        revisionCount: 1,
        revisions: [],
        grades: [
          {
            id: "grade-1",
            score: 95,
            outcome: "passed",
            feedback: "Excellent raft consensus implementation",
          },
        ],
      },
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/assignments/asg-1/submissions/me");
      expect(init.method).toBe("GET");
      return {
        ok: true,
        status: 200,
        json: async () => mockSubmission,
      };
    });

    const res = await getMyAssignmentSubmission("asg-1");
    expect(res.data.status).toBe("passed");
    expect(res.data.grades[0].score).toBe(95);
  });

  it("listCourseLabs queries the course labs endpoint", async () => {
    const mockLabs = {
      data: [
        {
          id: "lab-1",
          courseId: "course-123",
          title: "Memory Leak in Event Loop",
          scenario: "High CPU and heap allocation in connection handler",
          phase: "open",
        },
      ],
      meta: { limit: 20, offset: 0, total: 1 },
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/courses/course-123/labs");
      expect(init.method).toBe("GET");
      return {
        ok: true,
        status: 200,
        json: async () => mockLabs,
      };
    });

    const res = await listCourseLabs("course-123");
    expect(res.data).toHaveLength(1);
    expect(res.data[0].title).toBe("Memory Leak in Event Loop");
  });

  it("submitLabFix posts fix with CSRF token", async () => {
    setCsrfToken("csrf_token_lab_fix");
    const mockSubmission = {
      data: {
        id: "lab-sub-1",
        labId: "lab-1",
        status: "pending",
        revisionCount: 1,
        revisions: [],
        reviews: [],
      },
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/labs/lab-1/submissions");
      expect(init.method).toBe("POST");
      expect(init.headers["X-CSRF-Token"]).toBe("csrf_token_lab_fix");
      const body = JSON.parse(init.body);
      expect(body.proposedFix).toContain("defer close(connCh)");
      return {
        ok: true,
        status: 201,
        json: async () => mockSubmission,
      };
    });

    const res = await submitLabFix("lab-1", {
      proposedFix: "defer close(connCh)",
    });
    expect(res.data.id).toBe("lab-sub-1");
    expect(res.data.status).toBe("pending");
  });

  it("getLab retrieves a single lab challenge", async () => {
    const mockLab = {
      data: {
        id: "lab-1",
        courseId: "course-123",
        title: "Memory Leak in Event Loop",
        scenario: "High CPU scenario",
        brokenArtifact: "leak.go",
        phase: "open",
      },
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/labs/lab-1");
      expect(init.method).toBe("GET");
      return {
        ok: true,
        status: 200,
        json: async () => mockLab,
      };
    });

    const res = await getLab("lab-1");
    expect(res.data.title).toBe("Memory Leak in Event Loop");
  });

  it("getMyLabSubmission retrieves learner's lab submission", async () => {
    const mockSub = {
      data: {
        id: "lab-sub-1",
        labId: "lab-1",
        status: "accepted",
        revisions: [],
        reviews: [],
      },
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/labs/lab-1/submissions/me");
      expect(init.method).toBe("GET");
      return {
        ok: true,
        status: 200,
        json: async () => mockSub,
      };
    });

    const res = await getMyLabSubmission("lab-1");
    expect(res.data.status).toBe("accepted");
  });

  it("getEnrollmentBilling retrieves billing schedule, breakdown and receipts", async () => {
    const mockBilling = {
      data: {
        status: "partially_paid",
        amountDueMinor: 100000000,
        allocatedAmountMinor: 50000000,
        remainingAmountMinor: 50000000,
        installmentPlan: {
          planType: "split_2",
          totalInstallments: 2,
          installments: [
            {
              sequence: 1,
              amountDueMinor: 50000000,
              status: "paid",
              dueAt: "2026-10-01T00:00:00Z",
            },
            {
              sequence: 2,
              amountDueMinor: 50000000,
              status: "due",
              dueAt: "2026-11-01T00:00:00Z",
            },
          ],
        },
        receipts: [
          {
            id: "rcp-1",
            number: "RCP-2026-001",
            amountMinor: 50000000,
            currency: "NGN",
            issuedAt: "2026-10-01T12:00:00Z",
          },
        ],
      },
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/enrollments/enr-123/billing");
      expect(init.method).toBe("GET");
      return {
        ok: true,
        status: 200,
        json: async () => mockBilling,
      };
    });

    const res = await getEnrollmentBilling("enr-123");
    expect(res.data.status).toBe("partially_paid");
    expect(res.data.amountDueMinor).toBe(100000000);
    expect(res.data.installmentPlan?.installments).toHaveLength(2);
    expect(res.data.receipts).toHaveLength(1);
    expect(res.data.receipts[0].number).toBe("RCP-2026-001");
  });

  it("initializeInstallmentCheckout triggers POST to installment-checkout endpoint", async () => {
    const mockCheckout = {
      data: {
        authorizationUrl: "https://checkout.paystack.com/inst-abc123",
        reference: "kybern_inst_ref_123",
        amountMinor: 50000000,
        currency: "NGN",
      },
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/enrollments/enr-123/installment-checkout");
      expect(init.method).toBe("POST");
      return {
        ok: true,
        status: 200,
        json: async () => mockCheckout,
      };
    });

    const res = await initializeInstallmentCheckout("enr-123");
    expect(res.data.amountMinor).toBe(50000000);
    expect(res.data.currency).toBe("NGN");
    expect(res.data.authorizationUrl).toContain("paystack.com/inst-abc123");
  });

  it("listDiscussionThreads queries course discussions with search filters", async () => {
    const mockList = {
      data: [
        {
          id: "thread-1",
          courseId: "course-123",
          authorUserId: "user-1",
          category: "question",
          status: "open",
          title: "How to handle Raft network partitions?",
          content: "In scenario 3, does leader step down immediately?",
          replyCount: 2,
          reactionCounts: { like: 4 },
          viewerReactions: ["like"],
          createdAt: "2026-10-01T10:00:00Z",
          updatedAt: "2026-10-01T10:00:00Z",
        },
      ],
      meta: { limit: 20, offset: 0, total: 1 },
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/courses/course-123/discussions?category=question");
      expect(init.method).toBe("GET");
      return {
        ok: true,
        status: 200,
        json: async () => mockList,
      };
    });

    const res = await listDiscussionThreads("course-123", { category: "question" });
    expect(res.data).toHaveLength(1);
    expect(res.data[0].title).toContain("Raft network partitions");
  });

  it("createDiscussionThread sends new topic with CSRF token", async () => {
    const mockThread = {
      data: {
        id: "thread-2",
        courseId: "course-123",
        authorUserId: "user-1",
        category: "debugging",
        status: "open",
        title: "Goroutine leak in connection pooling",
        content: "Trace output attached",
        replyCount: 0,
        reactionCounts: {},
        viewerReactions: [],
        createdAt: "2026-10-01T10:00:00Z",
        updatedAt: "2026-10-01T10:00:00Z",
      },
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/courses/course-123/discussions");
      expect(init.method).toBe("POST");
      const body = JSON.parse(init.body);
      expect(body.title).toBe("Goroutine leak in connection pooling");
      return {
        ok: true,
        status: 201,
        json: async () => mockThread,
      };
    });

    const res = await createDiscussionThread("course-123", {
      title: "Goroutine leak in connection pooling",
      content: "Trace output attached",
      category: "debugging",
    });
    expect(res.data.id).toBe("thread-2");
    expect(res.data.category).toBe("debugging");
  });

  it("getDiscussionThread retrieves detail and replies", async () => {
    const mockDetail = {
      data: {
        thread: {
          id: "thread-1",
          courseId: "course-123",
          authorUserId: "user-1",
          category: "question",
          status: "open",
          title: "How to handle Raft network partitions?",
          content: "Details...",
          replyCount: 1,
          reactionCounts: {},
          viewerReactions: [],
          createdAt: "2026-10-01T10:00:00Z",
          updatedAt: "2026-10-01T10:00:00Z",
        },
        replies: [
          {
            id: "reply-1",
            threadId: "thread-1",
            courseId: "course-123",
            authorUserId: "instructor-1",
            status: "open",
            content: "The leader discovers it cannot form a quorum...",
            reactionCounts: { helpful: 3 },
            viewerReactions: ["helpful"],
            createdAt: "2026-10-01T11:00:00Z",
            updatedAt: "2026-10-01T11:00:00Z",
          },
        ],
        repliesMeta: { limit: 50, offset: 0, total: 1 },
      },
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/discussions/thread-1");
      expect(init.method).toBe("GET");
      return {
        ok: true,
        status: 200,
        json: async () => mockDetail,
      };
    });

    const res = await getDiscussionThread("thread-1");
    expect(res.data.thread.id).toBe("thread-1");
    expect(res.data.replies).toHaveLength(1);
    expect(res.data.replies[0].content).toContain("leader discovers");
  });

  it("createDiscussionReply posts answer to thread", async () => {
    const mockReply = {
      data: {
        id: "reply-2",
        threadId: "thread-1",
        courseId: "course-123",
        authorUserId: "user-2",
        status: "open",
        content: "I also observed this behavior in lab 2.",
        reactionCounts: {},
        viewerReactions: [],
        createdAt: "2026-10-01T12:00:00Z",
        updatedAt: "2026-10-01T12:00:00Z",
      },
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/discussions/thread-1/replies");
      expect(init.method).toBe("POST");
      const body = JSON.parse(init.body);
      expect(body.content).toBe("I also observed this behavior in lab 2.");
      return {
        ok: true,
        status: 201,
        json: async () => mockReply,
      };
    });

    const res = await createDiscussionReply("thread-1", {
      content: "I also observed this behavior in lab 2.",
    });
    expect(res.data.id).toBe("reply-2");
  });

  it("setDiscussionReaction and removeDiscussionReaction call correct endpoints", async () => {
    const mockSuccess = {
      data: {
        active: true,
        changed: true,
        reaction: {
          id: "react-1",
          entityType: "thread",
          entityId: "thread-1",
          reactionType: "like",
          active: true,
          createdAt: "2026-10-01T12:00:00Z",
          updatedAt: "2026-10-01T12:00:00Z",
        },
      },
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/discussion-entities/thread/thread-1/reactions/like");
      expect(init.method).toBe("PUT");
      return {
        ok: true,
        status: 200,
        json: async () => mockSuccess,
      };
    });

    const res = await setDiscussionReaction("thread", "thread-1", "like");
    expect(res.data.active).toBe(true);
    expect(res.data.reaction.reactionType).toBe("like");

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/discussion-entities/thread/thread-1/reactions/like");
      expect(init.method).toBe("DELETE");
      return {
        ok: true,
        status: 200,
        json: async () => ({
          data: { active: false, changed: true },
        }),
      };
    });

    const delRes = await removeDiscussionReaction("thread", "thread-1", "like");
    expect(delRes.data.active).toBe(false);
  });

  it("resolveDiscussionThread posts resolve command with expectedUpdatedAt", async () => {
    const mockResolved = {
      data: {
        id: "thread-1",
        courseId: "course-123",
        authorUserId: "user-1",
        category: "question",
        status: "resolved",
        title: "How to handle Raft network partitions?",
        content: "Details...",
        replyCount: 1,
        reactionCounts: {},
        viewerReactions: [],
        createdAt: "2026-10-01T10:00:00Z",
        updatedAt: "2026-10-01T13:00:00Z",
        resolvedAt: "2026-10-01T13:00:00Z",
      },
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/discussions/thread-1/resolve");
      expect(init.method).toBe("POST");
      const body = JSON.parse(init.body);
      expect(body.expectedUpdatedAt).toBe("2026-10-01T10:00:00Z");
      return {
        ok: true,
        status: 200,
        json: async () => mockResolved,
      };
    });

    const res = await resolveDiscussionThread("thread-1", {
      expectedUpdatedAt: "2026-10-01T10:00:00Z",
    });
    expect(res.data.status).toBe("resolved");
    expect(res.data.resolvedAt).toBeDefined();
  });

  it("listNotifications queries notifications endpoint with pagination", async () => {
    const mockNotifs = {
      data: [
        {
          id: "notif-1",
          sourceEventId: "ev-1",
          actorUserId: "inst-1",
          category: "coursework",
          kind: "assignment_graded",
          courseId: "course-123",
          subject: { type: "assignment", id: "assign-1" },
          createdAt: "2026-10-01T14:00:00Z",
          readAt: null,
          expiresAt: "2026-11-01T00:00:00Z",
        },
      ],
      meta: { limit: 20, offset: 0, total: 1 },
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/notifications?limit=20&offset=0");
      expect(init.method).toBe("GET");
      return {
        ok: true,
        status: 200,
        json: async () => mockNotifs,
      };
    });

    const res = await listNotifications({ limit: 20, offset: 0 });
    expect(res.data).toHaveLength(1);
    expect(res.data[0].kind).toBe("assignment_graded");
  });

  it("getNotificationUnreadCount returns unread count", async () => {
    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/notifications/unread-count");
      expect(init.method).toBe("GET");
      return {
        ok: true,
        status: 200,
        json: async () => ({ data: { count: 3 } }),
      };
    });

    const res = await getNotificationUnreadCount();
    expect(res.data.count).toBe(3);
  });

  it("markNotificationRead and markAllNotificationsRead issue PUT requests", async () => {
    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/notifications/notif-1/read");
      expect(init.method).toBe("PUT");
      return {
        ok: true,
        status: 200,
        json: async () => ({
          data: {
            id: "notif-1",
            sourceEventId: "ev-1",
            actorUserId: "inst-1",
            category: "coursework",
            kind: "assignment_graded",
            courseId: "course-123",
            subject: { type: "assignment", id: "assign-1" },
            createdAt: "2026-10-01T14:00:00Z",
            readAt: "2026-10-01T14:30:00Z",
            expiresAt: "2026-11-01T00:00:00Z",
          },
        }),
      };
    });

    const singleRes = await markNotificationRead("notif-1");
    expect(singleRes.data.readAt).toBe("2026-10-01T14:30:00Z");

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/notifications/read-all");
      expect(init.method).toBe("PUT");
      return {
        ok: true,
        status: 200,
        json: async () => ({ data: { changedCount: 4 } }),
      };
    });

    const allRes = await markAllNotificationsRead();
    expect(allRes.data.changedCount).toBe(4);
  });

  it("createCurriculum issues POST to course curricula endpoint", async () => {
    const mockCurriculum = {
      data: {
        id: "cur-1",
        courseId: "course-1",
        versionNumber: 1,
        createdByUserId: "inst-1",
        status: "draft" as const,
        createdAt: "2026-10-01T00:00:00Z",
        updatedAt: "2026-10-01T00:00:00Z",
      },
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/courses/course-1/curricula");
      expect(init.method).toBe("POST");
      return {
        ok: true,
        status: 201,
        json: async () => mockCurriculum,
      };
    });

    const res = await createCurriculum("course-1");
    expect(res.data.id).toBe("cur-1");
    expect(res.data.status).toBe("draft");
  });

  it("submitCurriculum issues POST to curricula submit endpoint", async () => {
    const mockCurriculum = {
      data: {
        id: "cur-1",
        courseId: "course-1",
        versionNumber: 1,
        createdByUserId: "inst-1",
        status: "in_review" as const,
        createdAt: "2026-10-01T00:00:00Z",
        updatedAt: "2026-10-01T00:00:00Z",
      },
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/curricula/cur-1/submit");
      expect(init.method).toBe("POST");
      return {
        ok: true,
        status: 200,
        json: async () => mockCurriculum,
      };
    });

    const res = await submitCurriculum("cur-1");
    expect(res.data.status).toBe("in_review");
  });

  it("createClassSession schedules session against curriculum week", async () => {
    const mockSession = {
      data: {
        id: "sess-1",
        courseId: "course-1",
        curriculumWeekId: "week-1",
        title: "Live Concurrency Clinic",
        meetingUrl: "https://meet.kybernnexus.com/live-1",
        startsAt: "2026-10-10T18:00:00Z",
        endsAt: "2026-10-10T20:00:00Z",
        status: "scheduled" as const,
        rescheduleCount: 0,
        createdAt: "2026-10-01T00:00:00Z",
        updatedAt: "2026-10-01T00:00:00Z",
        recordings: [],
      },
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/courses/course-1/sessions");
      expect(init.method).toBe("POST");
      return {
        ok: true,
        status: 201,
        json: async () => mockSession,
      };
    });

    const res = await createClassSession("course-1", {
      curriculumWeekId: "week-1",
      title: "Live Concurrency Clinic",
      meetingUrl: "https://meet.kybernnexus.com/live-1",
      startsAt: "2026-10-10T18:00:00Z",
      endsAt: "2026-10-10T20:00:00Z",
    });
    expect(res.data.title).toBe("Live Concurrency Clinic");
  });

  it("listClassSessionAttendance retrieves attendance roster", async () => {
    const mockRoster = {
      data: [
        {
          attendance: {
            id: "att-1",
            sessionId: "sess-1",
            enrollmentId: "enr-1",
            courseId: "course-1",
            userId: "user-1",
            firstJoinedAt: "2026-10-10T17:58:00Z",
            lastJoinedAt: "2026-10-10T19:55:00Z",
          },
          learner: {
            userId: "user-1",
            enrollmentId: "enr-1",
            firstName: "Alice",
            lastName: "Dev",
          },
        },
      ],
      meta: { total: 1, limit: 20, offset: 0 },
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/sessions/sess-1/attendance");
      expect(init.method).toBe("GET");
      return {
        ok: true,
        status: 200,
        json: async () => mockRoster,
      };
    });

    const res = await listClassSessionAttendance("sess-1");
    expect(res.data).toHaveLength(1);
    expect(res.data[0].learner.firstName).toBe("Alice");
  });

  it("gradeAssignmentSubmission submits score and evaluation feedback", async () => {
    const mockGraded = {
      data: {
        submission: {
          id: "sub-1",
          assignmentId: "assign-1",
          enrollmentId: "enr-1",
          status: "passed" as const,
        },
        grade: {
          id: "gr-1",
          submissionId: "sub-1",
          score: 95,
          feedback: "Solid architecture and full test coverage.",
          gradedByUserId: "inst-1",
          gradedAt: "2026-10-02T10:00:00Z",
        },
      },
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/academy/assignment-submissions/sub-1/grades");
      expect(init.method).toBe("POST");
      return {
        ok: true,
        status: 201,
        json: async () => mockGraded,
      };
    });

    const res = await gradeAssignmentSubmission("sub-1", {
      expectedRevisionId: "rev-1",
      score: 95,
      feedback: "Solid architecture and full test coverage.",
    });
    expect(res.data.grade.score).toBe(95);
  });
});


