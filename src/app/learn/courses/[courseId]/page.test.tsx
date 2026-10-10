import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import CourseWorkspacePage from "./page";
import * as authHook from "@/hooks/use-auth";
import * as academyApi from "@/lib/api/academy";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const mockReplace = vi.fn();

vi.mock("next/navigation", () => ({
  useParams: () => ({ courseId: "course-123" }),
  useSearchParams: () => new URLSearchParams("week=1"),
  useRouter: () => ({
    push: vi.fn(),
    replace: mockReplace,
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

describe("CourseWorkspacePage", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockReplace.mockReset();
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
      name: "Foundations of Consensus & Replication",
      description:
        "Master raft consensus, multi-region database topology, and gRPC.",
      tuitionAmountMinor: 100000000,
      currency: "NGN",
      installmentTerms: null,
      status: "published",
      publishedCurriculumVersionId: "cur-1",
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

  const mockCurriculum = {
    data: {
      version: {
        id: "cur-1",
        courseId: "course-123",
        status: "published" as const,
      },
      weeks: [
        {
          id: "week-1",
          position: 1,
          title: "Foundations of Consensus & Replication",
          summary: "State machine replication and two-phase commits.",
          materials: [
            {
              id: "mat-1",
              position: 1,
              kind: "repository" as const,
              title: "Consensus Starter Code",
              url: "https://github.com/kybern/consensus-starter",
              description: "Starter repo for week 1",
              createdAt: "2026-01-01",
              updatedAt: "2026-01-01",
            },
          ],
          createdAt: "2026-01-01",
          updatedAt: "2026-01-01",
        },
      ],
    },
  };

  const mockSessions = {
    data: [
      {
        id: "sess-1",
        courseId: "course-123",
        curriculumVersionId: "cur-1",
        curriculumWeekId: "week-1",
        title: "Live Lecture: Raft Leader Election",
        startsAt: "2026-10-15T18:00:00Z",
        endsAt: "2026-10-15T20:00:00Z",
        status: "live" as const,
        cancelledAt: null,
        cancellationReason: "",
        recordings: [],
        createdAt: "2026-01-01",
        updatedAt: "2026-01-01",
      },
    ],
    meta: { limit: 50, offset: 0, total: 1 },
  };

  it("renders course details and curriculum week titles", async () => {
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

    vi.spyOn(academyApi, "getPublishedCourseCurriculum").mockResolvedValue(
      mockCurriculum as unknown as academyApi.CurriculumContentSuccess,
    );

    vi.spyOn(academyApi, "listCourseClassSessions").mockResolvedValue(
      mockSessions as unknown as academyApi.ClassSessionListSuccess,
    );

    vi.spyOn(academyApi, "getMyAttendanceHistory").mockResolvedValue({
      data: [],
      meta: { limit: 50, offset: 0, total: 0 },
    });

    renderWithClient(<CourseWorkspacePage />);

    expect(
      await screen.findByRole("heading", {
        name: "Foundations of Consensus & Replication",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Foundations of Consensus & Replication"),
    ).toBeInTheDocument();
    expect(screen.getByText("Consensus Starter Code")).toBeInTheDocument();
  });

  it.each([
    ["live", "2026-10-15T19:00:00Z"],
    ["scheduled", "2026-10-15T17:45:00Z"],
  ] as const)(
    "allows joining a %s session during the API join window",
    async (status, at) => {
      vi.spyOn(Date, "now").mockReturnValue(Date.parse(at));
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
      vi.spyOn(academyApi, "getPublishedCourseCurriculum").mockResolvedValue(
        mockCurriculum as unknown as academyApi.CurriculumContentSuccess,
      );
      vi.spyOn(academyApi, "listCourseClassSessions").mockResolvedValue({
        ...mockSessions,
        data: mockSessions.data.map((s) => ({ ...s, status })),
      } as academyApi.ClassSessionListSuccess);
      vi.spyOn(academyApi, "getMyAttendanceHistory").mockResolvedValue({
        data: [],
        meta: { limit: 50, offset: 0, total: 0 },
      });

      const joinSpy = vi
        .spyOn(academyApi, "joinClassSession")
        .mockResolvedValue({
          data: {
            meetingUrl: "https://meet.kybern.edu/room-abc",
            recorded: true,
            attendance: {
              id: "att-1",
              sessionId: "sess-1",
              enrollmentId: "enr-1",
              courseId: "course-123",
              userId: "u1",
              firstJoinedAt: "2026-10-15T18:02:00Z",
              lastJoinedAt: "2026-10-15T18:02:00Z",
            },
          },
        });

      // Mock window.open
      const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);

      renderWithClient(<CourseWorkspacePage />);

      // Switch to Sessions tab
      const sessionsTab = await screen.findByRole("button", {
        name: /Class Sessions & Recordings/i,
      });
      fireEvent.click(sessionsTab);

      // Verify session is listed
      expect(
        await screen.findByText("Live Lecture: Raft Leader Election"),
      ).toBeInTheDocument();

      const joinBtn = screen.getByRole("button", {
        name: /Join Live Classroom/i,
      });
      fireEvent.click(joinBtn);

      await waitFor(() => {
        expect(joinSpy).toHaveBeenCalledWith("sess-1");
        expect(openSpy).toHaveBeenCalledWith(
          "https://meet.kybern.edu/room-abc",
          "_blank",
          "noopener,noreferrer",
        );
      });
    },
  );

  it("displays enrollment required notice when user is not enrolled in course", async () => {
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

    // Return empty enrollments
    vi.spyOn(academyApi, "listMyEnrollments").mockResolvedValue({
      data: { enrollments: [] },
    });
    vi.spyOn(academyApi, "getPublishedCourseCurriculum").mockResolvedValue(
      mockCurriculum as unknown as academyApi.CurriculumContentSuccess,
    );
    vi.spyOn(academyApi, "listCourseClassSessions").mockResolvedValue({
      data: [],
      meta: { limit: 50, offset: 0, total: 0 },
    });
    vi.spyOn(academyApi, "getMyAttendanceHistory").mockResolvedValue({
      data: [],
      meta: { limit: 50, offset: 0, total: 0 },
    });

    renderWithClient(<CourseWorkspacePage />);

    expect(
      await screen.findByText("Course Enrollment Required"),
    ).toBeInTheDocument();
  });
});
