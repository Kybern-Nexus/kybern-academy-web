import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ConfirmPage from "./page";
import { resetHashTokenSnapshotForTesting } from "@/lib/auth/application-link";
import * as academyApi from "@/lib/api/academy";
import * as csrfModule from "@/lib/auth/csrf";
import { KybernApiError } from "@/lib/errors";

const mockReplace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: mockReplace,
    push: vi.fn(),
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

describe("ConfirmPage (/apply/confirm)", () => {
  const originalLocation = window.location;

  beforeEach(() => {
    vi.clearAllMocks();
    csrfModule.clearCsrfToken();
    resetHashTokenSnapshotForTesting();

    Object.defineProperty(window, "location", {
      writable: true,
      value: {
        ...originalLocation,
        pathname: "/apply/confirm",
        search: "",
        hash: "",
        href: "http://localhost:3000/apply/confirm",
      },
    });

    window.history.replaceState = vi.fn();
  });

  afterEach(() => {
    Object.defineProperty(window, "location", {
      writable: true,
      value: originalLocation,
    });
    csrfModule.clearCsrfToken();
    resetHashTokenSnapshotForTesting();
  });

  it("parses hash-token, immediately purges fragment from URL history, stores CSRF token, and redirects to /apply/application", async () => {
    const rawToken = "valid_magic_token_xyz123";
    window.location.hash = `#token=${rawToken}`;

    const apiSpy = vi
      .spyOn(academyApi, "confirmApplicationAccess")
      .mockResolvedValueOnce({
        data: {
          csrfToken: "csrf_token_confirmed_777",
          sessionExpiresAt: "2026-10-02T12:00:00Z",
        },
      });

    renderWithClient(<ConfirmPage />);

    // Hash must be removed immediately before/during initial processing
    expect(window.history.replaceState).toHaveBeenCalledWith(
      null,
      "",
      "/apply/confirm",
    );

    // Must call API with parsed token
    expect(apiSpy).toHaveBeenCalledWith(rawToken);

    // On success: CSRF token is stored in memory and router redirects to /apply/application
    await waitFor(() => {
      expect(csrfModule.getCsrfToken()).toBe("csrf_token_confirmed_777");
      expect(mockReplace).toHaveBeenCalledWith("/apply/application");
    });
  });

  it("preserves cohort and course search parameters upon redirecting to /apply/application", async () => {
    const rawToken = "token_with_params";
    window.location.search = "?cohortId=cohort-123&courseId=course-456";
    window.location.hash = `#token=${rawToken}`;

    vi.spyOn(academyApi, "confirmApplicationAccess").mockResolvedValueOnce({
      data: {
        csrfToken: "csrf_token_preserves_query",
        sessionExpiresAt: "2026-10-02T12:00:00Z",
      },
    });

    renderWithClient(<ConfirmPage />);

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith(
        "/apply/application?cohortId=cohort-123&courseId=course-456",
      );
    });
  });

  it("shows invalid-link state without making an API call when token is missing", async () => {
    window.location.hash = "";

    const apiSpy = vi.spyOn(academyApi, "confirmApplicationAccess");

    renderWithClient(<ConfirmPage />);

    expect(apiSpy).not.toHaveBeenCalled();

    await waitFor(() => {
      expect(
        screen.getByText("This access link is invalid or has expired"),
      ).toBeInTheDocument();
      expect(screen.getByText("Invalid Link")).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /request new access link/i }),
      ).toBeInTheDocument();
    });
  });

  it("shows invalid-link state without making an API call when token is malformed/empty in hash", async () => {
    window.location.hash = "#token=";

    const apiSpy = vi.spyOn(academyApi, "confirmApplicationAccess");

    renderWithClient(<ConfirmPage />);

    expect(apiSpy).not.toHaveBeenCalled();

    await waitFor(() => {
      expect(
        screen.getByText("This access link is invalid or has expired"),
      ).toBeInTheDocument();
    });
  });

  it("does not read token from query parameters when hash is empty", async () => {
    window.location.search = "?token=should_be_ignored";
    window.location.hash = "";

    const apiSpy = vi.spyOn(academyApi, "confirmApplicationAccess");

    renderWithClient(<ConfirmPage />);

    expect(apiSpy).not.toHaveBeenCalled();

    await waitFor(() => {
      expect(
        screen.getByText("This access link is invalid or has expired"),
      ).toBeInTheDocument();
    });
  });

  it("shows invalid-link state when API rejects token with 400 invalid request", async () => {
    const rawToken = "expired_token_123";
    window.location.hash = `#token=${rawToken}`;

    vi.spyOn(academyApi, "confirmApplicationAccess").mockRejectedValueOnce(
      new KybernApiError({
        status: 400,
        code: "INVALID_TOKEN",
        message: "Token is invalid or expired.",
      }),
    );

    renderWithClient(<ConfirmPage />);

    await waitFor(() => {
      expect(
        screen.getByText("This access link is invalid or has expired"),
      ).toBeInTheDocument();
      expect(screen.getByText("Invalid Link")).toBeInTheDocument();
    });

    // Never leak raw token into DOM
    expect(screen.queryByText(rawToken)).not.toBeInTheDocument();
  });

  it("shows retryable service error state when API returns 503 unavailable", async () => {
    const rawToken = "valid_token_retry";
    window.location.hash = `#token=${rawToken}`;

    vi.spyOn(academyApi, "confirmApplicationAccess").mockRejectedValueOnce(
      new KybernApiError({
        status: 503,
        code: "SERVICE_UNAVAILABLE",
        message: "Database unavailable",
      }),
    );

    renderWithClient(<ConfirmPage />);

    await waitFor(() => {
      expect(
        screen.getByText("We couldn’t verify your access link right now"),
      ).toBeInTheDocument();
      expect(screen.getByText("Service Error")).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /retry verification/i }),
      ).toBeInTheDocument();
    });

    // Sensitive detail from server is not exposed to the user
    expect(screen.queryByText("Database unavailable")).not.toBeInTheDocument();
    expect(screen.queryByText(rawToken)).not.toBeInTheDocument();
  });
});
