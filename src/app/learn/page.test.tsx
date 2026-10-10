import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import LearnerDashboardPage from "./page";
import * as authHook from "@/hooks/use-auth";
import * as academyApi from "@/lib/api/academy";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const mockReplace = vi.fn();

vi.mock("next/navigation", () => ({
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

describe("LearnerDashboardPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockReplace.mockReset();
  });

  it("redirects unauthenticated user to /login?redirect=/learn", () => {
    vi.spyOn(authHook, "useAuth").mockReturnValue({
      user: null,
      sessionId: null,
      isLoading: false,
      isAuthenticated: false,
      sessionError: null,
      mustChangePassword: false,
      changeFirstLoginPassword: vi.fn(),
      login: vi.fn(),
      logout: vi.fn(),
      refetchUser: vi.fn(),
    });

    renderWithClient(<LearnerDashboardPage />);
    expect(mockReplace).toHaveBeenCalledWith("/login?redirect=/learn");
  });

  it("renders enrolled courses for authenticated learner", async () => {
    vi.spyOn(authHook, "useAuth").mockReturnValue({
      user: {
        id: "u1",
        email: "alice@example.test",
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
        enrollments: [
          {
            id: "e1",
            applicationId: "app1",
            cohortId: "coh1",
            courseId: "crs1",
            status: "active",
            paymentLocked: true,
            createdAt: "2026-10-01T12:00:00Z",
            updatedAt: "2026-10-01T12:00:00Z",
            course: {
              id: "crs1",
              cohortId: "coh1",
              leadInstructorAssignmentId: "ins1",
              name: "Advanced Distributed Systems",
              code: "SYS-401",
              description: "Distributed consensus, fault tolerance, and Raft.",
              tuitionAmountMinor: 150000,
              currency: "NGN",
              installmentTerms: null,
              status: "published",
              createdAt: "2026-01-01T00:00:00Z",
              updatedAt: "2026-01-01T00:00:00Z",
            },
            cohort: {
              id: "coh1",
              code: "2026-FALL",
              name: "Fall 2026",
              description: "Rigorous 12-week capstone",
              status: "active",
              capacity: 40,
              startsAt: "2026-10-15T00:00:00Z",
              endsAt: "2027-01-15T00:00:00Z",
              applicationsOpenAt: "2026-08-01T00:00:00Z",
              applicationsCloseAt: "2026-10-01T00:00:00Z",
              createdAt: "2026-01-01T00:00:00Z",
              updatedAt: "2026-01-01T00:00:00Z",
            },
          },
        ],
      },
    });

    renderWithClient(<LearnerDashboardPage />);

    expect(
      await screen.findByRole("heading", {
        name: /Advanced Distributed Systems/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("SYS-401")).toBeInTheDocument();
    expect(screen.getAllByText(/Fall 2026/)[0]).toBeInTheDocument();
    expect(screen.getByText(/Active Enrollment/i)).toBeInTheDocument();
  });

  it("renders empty state when learner has zero enrollments", async () => {
    vi.spyOn(authHook, "useAuth").mockReturnValue({
      user: {
        id: "u1",
        email: "alice@example.test",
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
        enrollments: [],
      },
    });

    renderWithClient(<LearnerDashboardPage />);

    expect(
      await screen.findByText(/No course enrollments yet/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Explore Open Cohorts/i)).toBeInTheDocument();
  });
});
