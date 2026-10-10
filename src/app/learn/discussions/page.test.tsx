import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import LearnerDiscussionsPage from "./page";
import * as authHook from "@/hooks/use-auth";
import * as academyApi from "@/lib/api/academy";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
  }),
}));

function renderWithClient(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  );
}

describe("LearnerDiscussionsPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  const mockEnrollment: academyApi.LearnerEnrollment = {
    id: "enr-1",
    applicationId: "app-1",
    cohortId: "cohort-1",
    courseId: "course-123",
    status: "active",
    paymentLocked: false,
    createdAt: "2026-01-01",
    updatedAt: "2026-01-01",
    course: {
      id: "course-123",
      cohortId: "cohort-1",
      leadInstructorAssignmentId: "inst-1",
      code: "DIST-SYS-101",
      name: "Distributed Systems Engineering",
      description:
        "Master raft consensus, multi-region database topology, and gRPC.",
      tuitionAmountMinor: 100000000,
      currency: "NGN",
      installmentTerms: null,
      status: "published",
      createdAt: "2026-01-01",
      updatedAt: "2026-01-01",
    },
    cohort: {
      id: "cohort-1",
      name: "Cohort Alpha 2026",
      code: "KYB-2026-A",
      description: "Cohort alpha description",
      applicationsOpenAt: "2026-01-01T00:00:00Z",
      applicationsCloseAt: "2026-02-01T00:00:00Z",
      startsAt: "2026-03-01T00:00:00Z",
      endsAt: "2026-06-01T00:00:00Z",
      capacity: 30,
      status: "accepting_applications",
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-01-01T00:00:00Z",
    },
  };

  const mockThreads: academyApi.DiscussionThread[] = [
    {
      id: "thread-1",
      courseId: "course-123",
      authorUserId: "user-1",
      category: "question",
      status: "open",
      currentRevisionId: "rev-1",
      revisionCount: 1,
      replyCount: 1,
      title: "How to handle Raft network partitions?",
      content:
        "Does the leader step down immediately upon missing heartbeat replies?",
      reactionCounts: { like: 3 },
      viewerReactions: ["like"],
      createdAt: "2026-10-01T10:00:00Z",
      updatedAt: "2026-10-01T10:00:00Z",
    },
    {
      id: "thread-2",
      courseId: "course-123",
      authorUserId: "user-2",
      category: "debugging",
      status: "resolved",
      currentRevisionId: "rev-2",
      revisionCount: 1,
      replyCount: 0,
      title: "Goroutine leak in connection pooling",
      content: "Found goroutine accumulating on idle timeouts.",
      reactionCounts: {},
      viewerReactions: [],
      createdAt: "2026-10-01T11:00:00Z",
      updatedAt: "2026-10-01T11:00:00Z",
      resolvedAt: "2026-10-01T12:00:00Z",
    },
  ];

  it("renders discussion thread list with categories and status badges", async () => {
    vi.spyOn(authHook, "useAuth").mockReturnValue({
      user: {
        id: "u1",
        email: "student@example.test",
        status: "active",
        createdAt: "2026-01-01",
        updatedAt: "2026-01-01",
      },
      sessionId: "s1",
      isLoading: false,
      isAuthenticated: true,
      sessionError: null,
      mustChangePassword: false,
      changeFirstLoginPassword: vi.fn(),
      login: vi.fn(),
      logout: vi.fn(),
      refetchUser: vi.fn(),
    });

    vi.spyOn(academyApi, "listMyEnrollments").mockResolvedValue({
      data: {
        enrollments: [mockEnrollment],
      },
    } as unknown as academyApi.LearnerEnrollmentListSuccess);

    vi.spyOn(academyApi, "listDiscussionThreads").mockResolvedValue({
      data: mockThreads,
      meta: { limit: 20, offset: 0, total: 2 },
    } as unknown as academyApi.DiscussionThreadListSuccess);

    renderWithClient(<LearnerDiscussionsPage />);

    expect(
      await screen.findByRole("heading", { name: "Threads" }),
    ).toBeInTheDocument();

    expect(
      await screen.findByText("How to handle Raft network partitions?"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Goroutine leak in connection pooling"),
    ).toBeInTheDocument();
    expect(screen.getByText("OPEN")).toBeInTheDocument();
    expect(screen.getByText("RESOLVED")).toBeInTheDocument();
    await waitFor(() =>
      expect(
        screen.getByText("Resolved together").parentElement,
      ).toHaveTextContent("1"),
    );
    fireEvent.change(screen.getByDisplayValue("All Statuses"), {
      target: { value: "resolved" },
    });
    await waitFor(() =>
      expect(
        screen.queryByText("How to handle Raft network partitions?"),
      ).not.toBeInTheDocument(),
    );
    expect(
      await screen.findByText("Goroutine leak in connection pooling"),
    ).toBeInTheDocument();
  });

  it("opens new topic modal and submits new discussion thread", async () => {
    vi.spyOn(authHook, "useAuth").mockReturnValue({
      user: {
        id: "u1",
        email: "student@example.test",
        status: "active",
        createdAt: "2026-01-01",
        updatedAt: "2026-01-01",
      },
      sessionId: "s1",
      isLoading: false,
      isAuthenticated: true,
      sessionError: null,
      mustChangePassword: false,
      changeFirstLoginPassword: vi.fn(),
      login: vi.fn(),
      logout: vi.fn(),
      refetchUser: vi.fn(),
    });

    vi.spyOn(academyApi, "listMyEnrollments").mockResolvedValue({
      data: {
        enrollments: [mockEnrollment],
      },
    } as unknown as academyApi.LearnerEnrollmentListSuccess);

    vi.spyOn(academyApi, "listDiscussionThreads").mockResolvedValue({
      data: mockThreads,
      meta: { limit: 20, offset: 0, total: 2 },
    } as unknown as academyApi.DiscussionThreadListSuccess);

    const createMock = vi
      .spyOn(academyApi, "createDiscussionThread")
      .mockResolvedValue({
        data: {
          id: "thread-3",
          courseId: "course-123",
          authorUserId: "u1",
          category: "question",
          status: "open",
          currentRevisionId: "rev-3",
          revisionCount: 1,
          replyCount: 0,
          title: "Database Read Replica Consistency",
          content:
            "How does Postgres replication lag affect write-after-read consistency?",
          reactionCounts: {},
          viewerReactions: [],
          createdAt: "2026-10-01T14:00:00Z",
          updatedAt: "2026-10-01T14:00:00Z",
        },
      } as unknown as academyApi.DiscussionThreadSuccess);

    renderWithClient(<LearnerDiscussionsPage />);

    const newTopicBtn = await screen.findByRole("button", {
      name: /Start a thread/i,
    });
    fireEvent.click(newTopicBtn);

    expect(
      await screen.findByText("Start a New Discussion Topic"),
    ).toBeInTheDocument();

    const titleInput = screen.getByLabelText(/Topic Title/i);
    const contentInput = screen.getByLabelText(/Details & Observations/i);

    fireEvent.change(titleInput, {
      target: { value: "Database Read Replica Consistency" },
    });
    fireEvent.change(contentInput, {
      target: {
        value:
          "How does Postgres replication lag affect write-after-read consistency?",
      },
    });

    const submitBtn = screen.getByRole("button", { name: /Publish Topic/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(createMock).toHaveBeenCalledWith("course-123", {
        title: "Database Read Replica Consistency",
        content:
          "How does Postgres replication lag affect write-after-read consistency?",
        category: "question",
      });
    });
  });

  it("selects thread, displays replies stream, and submits reply", async () => {
    vi.spyOn(authHook, "useAuth").mockReturnValue({
      user: {
        id: "u1",
        email: "student@example.test",
        status: "active",
        createdAt: "2026-01-01",
        updatedAt: "2026-01-01",
      },
      sessionId: "s1",
      isLoading: false,
      isAuthenticated: true,
      sessionError: null,
      mustChangePassword: false,
      changeFirstLoginPassword: vi.fn(),
      login: vi.fn(),
      logout: vi.fn(),
      refetchUser: vi.fn(),
    });

    vi.spyOn(academyApi, "listMyEnrollments").mockResolvedValue({
      data: {
        enrollments: [mockEnrollment],
      },
    } as unknown as academyApi.LearnerEnrollmentListSuccess);

    vi.spyOn(academyApi, "listDiscussionThreads").mockResolvedValue({
      data: mockThreads,
      meta: { limit: 20, offset: 0, total: 2 },
    } as unknown as academyApi.DiscussionThreadListSuccess);

    vi.spyOn(academyApi, "getDiscussionThread").mockResolvedValue({
      data: {
        thread: mockThreads[0],
        replies: [
          {
            id: "reply-1",
            threadId: "thread-1",
            courseId: "course-123",
            authorUserId: "inst-1",
            status: "open",
            currentRevisionId: "rev-r1",
            revisionCount: 1,
            content:
              "The leader steps down if election timeout elapses without quorum.",
            reactionCounts: { like: 2 },
            viewerReactions: ["like"],
            endorsement: {
              endorsedByUserId: "inst-1",
              createdAt: "2026-10-01T11:00:00Z",
            },
            createdAt: "2026-10-01T10:30:00Z",
            updatedAt: "2026-10-01T10:30:00Z",
          },
        ],
        repliesMeta: { limit: 50, offset: 0, total: 1 },
      },
    } as unknown as academyApi.DiscussionDetailSuccess);

    const replyMock = vi
      .spyOn(academyApi, "createDiscussionReply")
      .mockResolvedValue({
        data: {
          id: "reply-2",
          threadId: "thread-1",
          courseId: "course-123",
          authorUserId: "u1",
          status: "open",
          currentRevisionId: "rev-r2",
          revisionCount: 1,
          content: "Thanks for clarifying this detail!",
          reactionCounts: {},
          viewerReactions: [],
          createdAt: "2026-10-01T12:00:00Z",
          updatedAt: "2026-10-01T12:00:00Z",
        },
      } as unknown as academyApi.DiscussionReplySuccess);

    renderWithClient(<LearnerDiscussionsPage />);

    const threadItem = await screen.findByText(
      "How to handle Raft network partitions?",
    );
    fireEvent.click(threadItem);

    // Detail view displays replies and endorsement
    expect(await screen.findByText("Instructor Endorsed")).toBeInTheDocument();
    expect(
      screen.getByText(
        "The leader steps down if election timeout elapses without quorum.",
      ),
    ).toBeInTheDocument();

    // Reply form
    const textarea = screen.getByPlaceholderText(
      /Share code hints, architectural rationale/i,
    );
    fireEvent.change(textarea, {
      target: { value: "Thanks for clarifying this detail!" },
    });

    const replyBtn = screen.getByRole("button", { name: "Reply" });
    fireEvent.click(replyBtn);

    await waitFor(() => {
      expect(replyMock).toHaveBeenCalledWith("thread-1", {
        content: "Thanks for clarifying this detail!",
      });
    });
  });
});
