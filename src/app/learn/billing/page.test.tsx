import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import LearnerBillingPage from "./page";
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

describe("LearnerBillingPage", () => {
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

  const mockBilling: academyApi.EnrollmentBilling = {
    paymentId: "pay-1",
    status: "partially_paid",
    amountDueMinor: 100000000, // NGN 1,000,000
    allocatedAmountMinor: 50000000, // NGN 500,000
    remainingAmountMinor: 50000000, // NGN 500,000
    currency: "NGN",
    paymentLocked: false,
    paidAt: null,
    installmentPlan: {
      id: "plan-1",
      status: "active",
      initialAmountMinor: 50000000,
      count: 2,
      intervalDays: 30,
      graceDays: 5,
      activatedAt: "2026-01-01T00:00:00Z",
      completedAt: null,
      installments: [
        {
          id: "inst-1",
          sequence: 1,
          amountDueMinor: 50000000,
          cumulativeDueMinor: 50000000,
          status: "paid",
          dueAt: "2026-01-01T00:00:00Z",
          paidAt: "2026-01-01T12:00:00Z",
          overdueAt: null,
        },
        {
          id: "inst-2",
          sequence: 2,
          amountDueMinor: 50000000,
          cumulativeDueMinor: 100000000,
          status: "due",
          dueAt: "2026-02-01T00:00:00Z",
          paidAt: null,
          overdueAt: null,
        },
      ],
    },
    receipts: [
      {
        id: "rcp-1",
        number: "RCP-2026-0001",
        amountMinor: 50000000,
        currency: "NGN",
        issuedAt: "2026-01-01T12:00:00Z",
      },
    ],
  };

  it("renders billing KPIs, installment schedule, and receipts", async () => {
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

    vi.spyOn(academyApi, "getEnrollmentBilling").mockResolvedValue({
      data: mockBilling,
    } as unknown as academyApi.EnrollmentBillingSuccess);

    renderWithClient(<LearnerBillingPage />);

    expect(await screen.findByText("Total tuition")).toBeInTheDocument();
    expect(screen.getByText("Paid so far")).toBeInTheDocument();
    expect(screen.getByText("Remaining")).toBeInTheDocument();
    expect(screen.getByText("PARTIALLY PAID")).toBeInTheDocument();

    // Check installment schedule
    expect(screen.getByText("Your payment plan")).toBeInTheDocument();
    expect(screen.getByText("Part 1")).toBeInTheDocument();
    expect(screen.getByText("Part 2")).toBeInTheDocument();
    expect(screen.getByText("PAID")).toBeInTheDocument();
    expect(screen.getByText("DUE NOW")).toBeInTheDocument();

    // Check receipts
    expect(screen.getByText("RCP-2026-0001")).toBeInTheDocument();
    expect(screen.getByText("SETTLED")).toBeInTheDocument();
  });

  it("opens receipt preview dialog when clicking View / Print Receipt", async () => {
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

    vi.spyOn(academyApi, "getEnrollmentBilling").mockResolvedValue({
      data: mockBilling,
    } as unknown as academyApi.EnrollmentBillingSuccess);

    renderWithClient(<LearnerBillingPage />);

    const viewReceiptBtn = await screen.findByRole("button", {
      name: /View \/ Print Receipt/i,
    });
    fireEvent.click(viewReceiptBtn);

    expect(
      await screen.findByText("Official Tuition Receipt"),
    ).toBeInTheDocument();
    expect(screen.getByText("student@example.test")).toBeInTheDocument();
    expect(
      screen.getByText("Distributed Systems Engineering"),
    ).toBeInTheDocument();
  });

  it("triggers installment checkout mutation when clicking Pay Next Installment", async () => {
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

    vi.spyOn(academyApi, "getEnrollmentBilling").mockResolvedValue({
      data: mockBilling,
    } as unknown as academyApi.EnrollmentBillingSuccess);

    const checkoutMock = vi
      .spyOn(academyApi, "initializeInstallmentCheckout")
      .mockResolvedValue({
        data: {
          authorizationUrl: "https://checkout.paystack.com/inst-test-123",
          reference: "ref-123",
          amountMinor: 50000000,
          currency: "NGN",
        },
      } as unknown as academyApi.CheckoutSuccess);

    renderWithClient(<LearnerBillingPage />);

    const payBtn = await screen.findByRole("button", {
      name: /Pay Next Installment/i,
    });
    fireEvent.click(payBtn);

    await waitFor(() => {
      expect(checkoutMock).toHaveBeenCalledWith("enr-1");
    });
  });

  it("shows payment lock warning when billing is locked", async () => {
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

    vi.spyOn(academyApi, "getEnrollmentBilling").mockResolvedValue({
      data: {
        ...mockBilling,
        paymentLocked: true,
      },
    } as unknown as academyApi.EnrollmentBillingSuccess);

    renderWithClient(<LearnerBillingPage />);

    expect(
      await screen.findByText("Payment Locked for Verification"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Pay Next Installment/i }),
    ).toBeDisabled();
  });
});
