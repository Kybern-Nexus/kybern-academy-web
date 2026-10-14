import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import PaymentPage from "./page";
import {
  getApplicationProgress,
  initializeEnrollmentCheckout,
  renewApplicationReservation,
  checkApplicationPayment,
  resolveApplicationPaymentReturn,
} from "@/lib/api/academy";
import type { components } from "@/lib/api/schema";
import { KybernApiError } from "@/lib/errors";
const navigation = vi.hoisted(() => ({
  query: "applicationId=application-1&courseId=course-1",
}));
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(navigation.query),
}));
vi.mock("@/lib/api/academy", () => ({
  getApplicationProgress: vi.fn(),
  initializeEnrollmentCheckout: vi.fn(),
  renewApplicationReservation: vi.fn(),
  checkApplicationPayment: vi.fn(),
  resolveApplicationPaymentReturn: vi.fn(),
}));
function fixture(
  nextAction: components["schemas"]["ApplicationProgress"]["nextAction"] = "payment_required",
): components["schemas"]["ApplicationProgressSuccess"] {
  const at = new Date().toISOString();
  return {
    data: {
      application: {
        id: "application-1",
        cohortId: "cohort-1",
        courseId: "course-1",
        paymentPlan: "full",
        status:
          nextAction === "enrolled" || nextAction === "access_provisioning"
            ? "seat_confirmed"
            : "payment_pending",
        startedAt: at,
        updatedAt: at,
      },
      profile: {
        firstName: "",
        lastName: "",
        phone: "",
        currentRole: "",
        learningGoal: "",
        experienceLevel: "",
        hasLaptop: true,
        updatedAt: at,
      },
      reservation: {
        id: "hold-1",
        status:
          nextAction === "enrolled" || nextAction === "access_provisioning"
            ? "confirmed"
            : "held",
        reservedAt: at,
        expiresAt: new Date(Date.now() + 1800000).toISOString(),
      },
      ...(nextAction === "enrolled" || nextAction === "access_provisioning"
        ? {
            enrollment: {
              id: "enrollment-1",
              status:
                nextAction === "enrolled"
                  ? ("active" as const)
                  : ("pending" as const),
              paymentLocked: false,
              createdAt: at,
              updatedAt: at,
            },
          }
        : {}),
      ...(nextAction === "enrolled"
        ? { accountNextStep: "sign_in" as const }
        : {}),
      missingFields: [],
      nextAction,
    },
  };
}
function mount() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  render(
    <QueryClientProvider client={client}>
      <PaymentPage />
    </QueryClientProvider>,
  );
}
beforeEach(() => {
  vi.resetAllMocks();
  sessionStorage.clear();
  navigation.query = "applicationId=application-1&courseId=course-1";
  vi.mocked(checkApplicationPayment).mockResolvedValue({
    data: {
      status: "not_confirmed",
      applicationId: "application-1",
      courseId: "course-1",
    },
  });
  vi.mocked(resolveApplicationPaymentReturn).mockResolvedValue({
    data: { applicationId: "application-1", courseId: "course-1" },
  });
  vi.mocked(getApplicationProgress).mockResolvedValue(fixture());
  vi.mocked(initializeEnrollmentCheckout).mockResolvedValue({
    data: {
      paymentId: "payment-1",
      transactionId: "transaction-1",
      amountMinor: 15000000,
      currency: "NGN",
      authorizationUrl: "https://checkout.paystack.com/example",
      provider: "paystack",
    },
  });
});
afterEach(cleanup);
describe("paid admission states", () => {
  it("requires a submitted application and held seat before checkout", async () => {
    const draft = fixture("continue_to_payment");
    draft.data.application.status = "draft";
    delete draft.data.reservation;
    vi.mocked(getApplicationProgress).mockResolvedValue(draft);
    mount();
    expect(
      await screen.findByRole("heading", { name: "Review your application" }),
    ).toBeInTheDocument();
    expect(initializeEnrollmentCheckout).not.toHaveBeenCalled();
  });
  it("uses server pricing without offering a fabricated full-payment option", async () => {
    mount();
    expect(
      (await screen.findAllByText("Amount due now")).length,
    ).toBeGreaterThan(0);
    await waitFor(() =>
      expect(initializeEnrollmentCheckout).toHaveBeenCalledWith(
        "application-1",
      ),
    );
    expect(screen.queryByText("Pay full tuition")).not.toBeInTheDocument();
  });
  it("does not treat a provider return as payment success or initialize another checkout", async () => {
    navigation.query += "&reference=unverified-return";
    mount();
    expect(
      await screen.findByRole("heading", { name: "Checking your payment" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("You’re officially enrolled"),
    ).not.toBeInTheDocument();
    expect(initializeEnrollmentCheckout).not.toHaveBeenCalled();
    expect(
      screen.queryByRole("button", { name: /Payment received/ }),
    ).not.toBeInTheDocument();
  });
  it("keeps a confirmed reservation with pending enrollment in provisioning", async () => {
    vi.mocked(getApplicationProgress).mockResolvedValue(
      fixture("access_provisioning"),
    );
    mount();
    expect(
      await screen.findByRole("heading", { name: /preparing learner access/ }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("You’re officially enrolled"),
    ).not.toBeInTheDocument();
    expect(initializeEnrollmentCheckout).not.toHaveBeenCalled();
  });
  it("opens fresh sign-in only when the enrollment is active", async () => {
    vi.mocked(getApplicationProgress).mockResolvedValue(fixture("enrolled"));
    mount();
    expect(
      await screen.findByRole("heading", {
        name: "Welcome to your cohort.",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Sign in to learner workspace/ }),
    ).toHaveAttribute("href", "/login?redirect=%2Flearn");
    expect(initializeEnrollmentCheckout).not.toHaveBeenCalled();
  });
  it("shows expired access and never initializes checkout for another application", async () => {
    vi.mocked(getApplicationProgress).mockRejectedValueOnce(
      new KybernApiError({
        status: 401,
        code: "AUTHENTICATION_REQUIRED",
        message: "Authentication required",
      }),
    );
    mount();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /session expired/,
    );
    expect(initializeEnrollmentCheckout).not.toHaveBeenCalled();
    cleanup();
    vi.mocked(getApplicationProgress).mockResolvedValue({
      data: {
        ...fixture().data,
        application: {
          ...fixture().data.application,
          id: "another-application",
        },
      },
    });
    mount();
    expect(
      await screen.findByRole("heading", {
        name: "Resume your saved application",
      }),
    ).toBeInTheDocument();
    expect(initializeEnrollmentCheckout).not.toHaveBeenCalled();
  });
  it("renews only through the API and surfaces unavailable capacity", async () => {
    vi.mocked(getApplicationProgress).mockResolvedValue(
      fixture("renew_payment_window"),
    );
    vi.mocked(renewApplicationReservation).mockRejectedValueOnce(
      new Error("Course full"),
    );
    mount();
    fireEvent.click(
      await screen.findByRole("button", {
        name: /Already paid\? Check payment/,
      }),
    );
    const renewButton = await screen.findByRole("button", {
      name: /Check availability and renew reservation/,
    });
    await waitFor(() => expect(renewButton).toBeEnabled());
    fireEvent.click(
      await screen.findByRole("button", {
        name: /Check availability and renew reservation/,
      }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /course may no longer accept applications/,
    );
    expect(renewApplicationReservation).toHaveBeenCalledWith("application-1");
    expect(initializeEnrollmentCheckout).not.toHaveBeenCalled();
  });
});
