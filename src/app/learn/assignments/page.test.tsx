import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import LearnerAssignmentsPage from "./page";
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

describe("LearnerAssignmentsPage", () => {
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

  const mockAssignments: academyApi.Assignment[] = [
    {
      id: "asg-1",
      courseId: "course-123",
      curriculumVersionId: "cur-1",
      curriculumWeekId: "week-1",
      position: 1,
      title: "Raft Leader Election Implementation",
      instructions:
        "Implement RequestVote RPCs and heartbeat election timers in Go.",
      opensAt: "2026-10-01T00:00:00Z",
      dueAt: "2026-10-20T23:59:59Z",
      maximumScore: 100,
      passingScore: 70,
      repositoryRequired: true,
      filesAllowed: false,
      maximumFiles: 0,
      status: "open",
      canManage: false,
      createdAt: "2026-01-01",
      updatedAt: "2026-01-01",
    },
  ];

  it("renders assignments with due dates and requirements", async () => {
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
      data: { enrollments: [mockEnrollment] },
    });

    vi.spyOn(academyApi, "listCourseAssignments").mockResolvedValue({
      data: mockAssignments,
      meta: { limit: 50, offset: 0, total: 1 },
    });

    vi.spyOn(academyApi, "getMyAssignmentSubmission").mockResolvedValue({
      data: undefined as unknown as academyApi.AssignmentSubmission,
    });

    renderWithClient(<LearnerAssignmentsPage />);

    expect(
      await screen.findByRole("heading", { name: "Assignments." }),
    ).toBeInTheDocument();
    expect(
      await screen.findByText("Raft Leader Election Implementation"),
    ).toBeInTheDocument();
    expect(screen.getByText("Assignment #1")).toBeInTheDocument();
    expect(screen.getByText("Repo Required")).toBeInTheDocument();
  });

  it("opens assignment detail and submits assignment with repository url", async () => {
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
      data: { enrollments: [mockEnrollment] },
    });

    vi.spyOn(academyApi, "listCourseAssignments").mockResolvedValue({
      data: mockAssignments,
      meta: { limit: 50, offset: 0, total: 1 },
    });

    vi.spyOn(academyApi, "getMyAssignmentSubmission").mockResolvedValue({
      data: undefined as unknown as academyApi.AssignmentSubmission,
    });

    const submitSpy = vi
      .spyOn(academyApi, "submitAssignment")
      .mockResolvedValue({
        data: {
          id: "sub-1",
          assignmentId: "asg-1",
          status: "pending",
          currentRevisionId: "rev-1",
          currentGradeId: null,
          revisionCount: 1,
          submittedAt: "2026-10-10T12:00:00Z",
          updatedAt: "2026-10-10T12:00:00Z",
          revisions: [],
          grades: [],
        },
      });

    renderWithClient(<LearnerAssignmentsPage />);

    const submitBtn = await screen.findByRole("button", {
      name: /Submit Assignment/i,
    });
    fireEvent.click(submitBtn);

    // Dialog should open
    expect(
      await screen.findByRole("heading", { name: "Your submission" }),
    ).toBeInTheDocument();

    const repoInput = screen.getByLabelText(/Git Repository HTTPS URL/i);
    const notesInput = screen.getByLabelText(
      /Notes & Implementation Comments/i,
    );

    fireEvent.change(repoInput, {
      target: { value: "https://github.com/student/raft-election" },
    });
    fireEvent.change(notesInput, {
      target: {
        value: "Implemented leader election with randomized election timers",
      },
    });

    const dialogSubmitBtn = screen.getByRole("button", {
      name: /Submit Revision/i,
    });
    fireEvent.click(dialogSubmitBtn);

    await waitFor(() => {
      expect(submitSpy).toHaveBeenCalledWith("asg-1", {
        repositoryUrl: "https://github.com/student/raft-election",
        comment: "Implemented leader election with randomized election timers",
        files: [],
      });
    });

    expect(
      await screen.findByText("Assignment Submitted Successfully!"),
    ).toBeInTheDocument();
  });

  it("displays empty state when user has no course enrollments", async () => {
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
      data: { enrollments: [] },
    });

    renderWithClient(<LearnerAssignmentsPage />);

    expect(
      await screen.findByText("No Course Enrollments Found"),
    ).toBeInTheDocument();
  });
  it("submits uploaded documents and previews the persisted revision after submission", async () => {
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
      data: { enrollments: [mockEnrollment] },
    });
    vi.spyOn(academyApi, "listCourseAssignments").mockResolvedValue({
      data: [
        {
          ...mockAssignments[0],
          filesAllowed: true,
          maximumFiles: 2,
          repositoryRequired: false,
        },
      ],
      meta: { limit: 50, offset: 0, total: 1 },
    });
    const receipt = {
      objectKey: "assignments/u1/asg-1/synthetic",
      filename: "evidence.pdf",
      contentType: "application/pdf",
      sizeBytes: 8,
      sha256: "a".repeat(64),
    };
    const file = {
      id: "file-1",
      position: 1,
      filename: receipt.filename,
      contentType: receipt.contentType,
      sizeBytes: receipt.sizeBytes,
      sha256: receipt.sha256,
      createdAt: "2026-10-10T00:00:00Z",
    };
    const submission: academyApi.AssignmentSubmission = {
      id: "sub-1",
      assignmentId: "asg-1",
      status: "pending",
      currentRevisionId: "rev-1",
      currentGradeId: null,
      revisionCount: 1,
      submittedAt: "2026-10-10T00:00:00Z",
      updatedAt: "2026-10-10T00:00:00Z",
      revisions: [
        {
          id: "rev-1",
          revisionNumber: 1,
          repositoryUrl: "",
          comment: "",
          submittedAt: "2026-10-10T00:00:00Z",
          files: [file],
        },
      ],
      grades: [],
    };
    vi.spyOn(academyApi, "getMyAssignmentSubmission")
      .mockResolvedValueOnce({
        data: undefined as unknown as academyApi.AssignmentSubmission,
      })
      .mockResolvedValue({ data: submission });
    vi.spyOn(academyApi, "uploadAssignmentFile").mockResolvedValue({
      data: receipt,
    });
    const submit = vi
      .spyOn(academyApi, "submitAssignment")
      .mockResolvedValue({ data: submission });
    vi.spyOn(academyApi, "readAssignmentFile").mockResolvedValue(
      new Blob(["%PDF-1.7"], { type: "application/pdf" }),
    );
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: vi.fn(() => "blob:synthetic-submitted-document"),
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      value: vi.fn(),
    });
    renderWithClient(<LearnerAssignmentsPage />);
    fireEvent.click(
      await screen.findByRole("button", { name: /Submit Assignment/i }),
    );
    const input = await screen.findByLabelText("Choose supporting documents");
    fireEvent.change(input, {
      target: {
        files: [
          new File(["%PDF-1.7"], "evidence.pdf", { type: "application/pdf" }),
        ],
      },
    });
    await screen.findByText("Uploaded · ready to submit");
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: /Submit Revision/i }),
      ).toBeEnabled(),
    );
    fireEvent.click(screen.getByRole("button", { name: /Submit Revision/i }));
    await waitFor(() =>
      expect(submit).toHaveBeenCalledWith("asg-1", {
        repositoryUrl: "",
        comment: "",
        files: [receipt],
      }),
    );
    await screen.findByText("Assignment Submitted Successfully!");
    expect(await screen.findByText(/Submitted document/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Preview" }));
    expect(await screen.findByTitle("Preview of evidence.pdf")).toHaveAttribute(
      "src",
      "blob:synthetic-submitted-document",
    );
    expect(academyApi.readAssignmentFile).toHaveBeenCalledWith(
      "sub-1",
      "file-1",
      expect.any(AbortSignal),
    );
  });
});
