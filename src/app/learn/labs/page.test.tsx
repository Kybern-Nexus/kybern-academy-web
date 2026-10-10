import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { CourseLabs as LearnerLabsPage } from "@/components/academy/course-labs";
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

describe("LearnerLabsPage", () => {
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

  const mockLabs: academyApi.BreakItLab[] = [
    {
      id: "lab-1",
      courseId: "course-123",
      title: "Consensus Split-Brain Under Partition",
      scenario:
        "Node isolated by iptables continues serving dirty reads to client queries.",
      brokenArtifact: "func HandleVote(req VoteRequest) {\n  return true\n}",
      officialSolution:
        "func HandleVote(req VoteRequest) {\n  if req.Term < currentTerm { return false }\n  return true\n}",
      opensAt: "2026-10-01T00:00:00Z",
      closesAt: "2026-10-30T23:59:59Z",
      status: "published",
      phase: "open",
      createdByUserId: "inst-1",
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-01-01T00:00:00Z",
    },
  ];

  it("renders Break-It Labs challenges and incident details", async () => {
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

    vi.spyOn(academyApi, "listCourseLabs").mockResolvedValue({
      data: mockLabs,
      meta: { limit: 50, offset: 0, total: 1 },
    });

    vi.spyOn(academyApi, "getMyLabSubmission").mockResolvedValue({
      data: undefined as unknown as academyApi.LabSubmission,
    });

    renderWithClient(<LearnerLabsPage />);

    expect(
      await screen.findByRole("heading", { name: "Break-It Labs." }),
    ).toBeInTheDocument();
    expect(
      await screen.findByText("Consensus Split-Brain Under Partition"),
    ).toBeInTheDocument();
    expect(screen.getAllByText("open")[0]).toBeInTheDocument();
  });

  it("submits solution patch for an active incident challenge", async () => {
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

    vi.spyOn(academyApi, "listCourseLabs").mockResolvedValue({
      data: mockLabs,
      meta: { limit: 50, offset: 0, total: 1 },
    });

    vi.spyOn(academyApi, "getMyLabSubmission").mockResolvedValue({
      data: undefined as unknown as academyApi.LabSubmission,
    });

    const submitSpy = vi.spyOn(academyApi, "submitLabFix").mockResolvedValue({
      data: {
        id: "sub-1",
        labId: "lab-1",
        status: "pending",
        currentRevisionId: "rev-1",
        revisionCount: 1,
        revisions: [],
        reviews: [],
        submittedAt: "2026-10-10T12:00:00Z",
        updatedAt: "2026-10-10T12:00:00Z",
      },
    });

    renderWithClient(<LearnerLabsPage />);

    const submitBtn = await screen.findByRole("button", {
      name: /Inspect failure/i,
    });
    fireEvent.click(submitBtn);

    expect(
      await screen.findByRole("heading", { name: "Submit a repair" }),
    ).toBeInTheDocument();

    const patchInput = screen.getByLabelText(/Your proposed fix/i);
    fireEvent.change(patchInput, {
      target: {
        value: "if req.Term < currentTerm { return false }\nreturn true",
      },
    });

    const dialogSubmitBtn = screen.getByRole("button", {
      name: /Submit fix for review/i,
    });
    fireEvent.click(dialogSubmitBtn);

    await waitFor(() => {
      expect(submitSpy).toHaveBeenCalledWith("lab-1", {
        proposedFix: "if req.Term < currentTerm { return false }\nreturn true",
      });
    });

    expect(
      await screen.findByText("Patch queued for review"),
    ).toBeInTheDocument();
  });

  it("displays empty state when learner has no active course enrollments", async () => {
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

    renderWithClient(<LearnerLabsPage />);

    expect(
      await screen.findByText("No course enrollments yet"),
    ).toBeInTheDocument();
  });
});
