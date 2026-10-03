import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  login,
  getCurrentUser,
  logout,
  confirmPasswordSetup,
  requestPasswordReset,
  confirmPasswordReset,
} from "./auth";
import { getCsrfToken, setCsrfToken, clearCsrfToken } from "@/lib/auth/csrf";

describe("Auth API Client Functions", () => {
  beforeEach(() => {
    clearCsrfToken();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    clearCsrfToken();
  });

  it("login sends credentials, stores CSRF token, and returns LoginData", async () => {
    const mockResponse = {
      data: {
        user: {
          id: "u0000000-0000-0000-0000-000000000001",
          email: "student@example.test",
          status: "active",
          createdAt: "2026-10-01T12:00:00Z",
          updatedAt: "2026-10-01T12:00:00Z",
        },
        csrfToken: "csrf_token_login_test",
        sessionExpiresAt: "2026-10-02T12:00:00Z",
        mustChangePassword: false,
      },
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/auth/login");
      expect(init.method).toBe("POST");
      expect(JSON.parse(init.body)).toEqual({
        email: "student@example.test",
        password: "SuperSecretPassword123!",
      });
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify(mockResponse),
        json: async () => mockResponse,
      };
    });

    const res = await login({
      email: "student@example.test",
      password: "SuperSecretPassword123!",
    });

    expect(res).toEqual(mockResponse.data);
    expect(getCsrfToken()).toBe("csrf_token_login_test");
  });

  it("getCurrentUser retrieves authenticated session data", async () => {
    const mockResponse = {
      data: {
        user: {
          id: "u0000000-0000-0000-0000-000000000001",
          email: "student@example.test",
          status: "active",
          createdAt: "2026-10-01T12:00:00Z",
          updatedAt: "2026-10-01T12:00:00Z",
        },
        sessionId: "s0000000-0000-0000-0000-000000000001",
      },
    };

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/auth/me");
      expect(init.method).toBe("GET");
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify(mockResponse),
        json: async () => mockResponse,
      };
    });

    const res = await getCurrentUser();
    expect(res).toEqual(mockResponse.data);
  });

  it("logout sends POST to /v1/auth/logout with CSRF token and clears local token", async () => {
    setCsrfToken("active_csrf_token_99");

    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/auth/logout");
      expect(init.method).toBe("POST");
      expect(init.headers["X-CSRF-Token"]).toBe("active_csrf_token_99");
      return {
        ok: true,
        status: 204,
      };
    });

    await logout();
    expect(getCsrfToken()).toBeNull();
  });

  it("confirmPasswordSetup submits token and newPassword", async () => {
    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/auth/password-setup/confirm");
      expect(init.method).toBe("POST");
      expect(JSON.parse(init.body)).toEqual({
        token: "opaque_token_string_43_characters_long___",
        newPassword: "BrandNewSecurePassword123!",
      });
      return {
        ok: true,
        status: 204,
      };
    });

    await confirmPasswordSetup({
      token: "opaque_token_string_43_characters_long___",
      newPassword: "BrandNewSecurePassword123!",
    });
  });

  it("requestPasswordReset submits email for recovery", async () => {
    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/auth/password-reset/request");
      expect(init.method).toBe("POST");
      expect(JSON.parse(init.body)).toEqual({
        email: "forgot@example.test",
      });
      return {
        ok: true,
        status: 202,
        text: async () => JSON.stringify({ data: { accepted: true } }),
        json: async () => ({ data: { accepted: true } }),
      };
    });

    await requestPasswordReset("forgot@example.test");
  });

  it("confirmPasswordReset submits token and new password", async () => {
    global.fetch = vi.fn().mockImplementation(async (url, init) => {
      expect(url).toContain("/v1/auth/password-reset/confirm");
      expect(init.method).toBe("POST");
      expect(JSON.parse(init.body)).toEqual({
        token: "reset_token_string_43_characters_long____",
        newPassword: "NewResetSecurePassword123!",
      });
      return {
        ok: true,
        status: 204,
      };
    });

    await confirmPasswordReset({
      token: "reset_token_string_43_characters_long____",
      newPassword: "NewResetSecurePassword123!",
    });
  });
});
