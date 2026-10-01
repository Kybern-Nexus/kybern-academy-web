import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  confirmApplicationAccess,
  logoutApplicationAccess,
  startOrResumeApplication,
  saveApplicationDraft,
  submitApplicationForPayment,
  initializeEnrollmentCheckout,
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
});
