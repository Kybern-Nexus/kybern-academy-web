import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getCsrfToken, setCsrfToken, clearCsrfToken } from "@/lib/auth/csrf";
import { logout } from "./auth";

const fetchMock = vi.fn();
const csrfResponse = () =>
  Response.json({ data: { csrfToken: "synthetic-session-csrf" } });
const response = (code: string) =>
  Response.json({ error: { code, message: "Denied" } }, { status: 403 });
const success = () => new Response(null, { status: 204 });

beforeEach(() => {
  clearCsrfToken();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  clearCsrfToken();
  vi.unstubAllGlobals();
});

describe("Academy browser sign-out", () => {
  it("recovers the CSRF token before signing out from a new or reloaded tab", async () => {
    fetchMock
      .mockResolvedValueOnce(csrfResponse())
      .mockResolvedValueOnce(success());
    await logout();
    expect(fetchMock.mock.calls.map(([url]) => new URL(url).pathname)).toEqual([
      "/v1/auth/csrf",
      "/v1/auth/logout",
    ]);
    expect(fetchMock.mock.calls[1][1]).toMatchObject({
      method: "POST",
      credentials: "include",
      headers: { "X-CSRF-Token": "synthetic-session-csrf" },
    });
    expect(getCsrfToken()).toBeNull();
  });

  it("recovers and retries once after an explicit stale CSRF rejection", async () => {
    setCsrfToken("synthetic-old-token");
    fetchMock
      .mockResolvedValueOnce(response("CSRF_VALIDATION_FAILED"))
      .mockResolvedValueOnce(csrfResponse())
      .mockResolvedValueOnce(response("CSRF_VALIDATION_FAILED"));
    await expect(logout()).rejects.toMatchObject({
      code: "CSRF_VALIDATION_FAILED",
    });
    expect(fetchMock.mock.calls.map(([url]) => new URL(url).pathname)).toEqual([
      "/v1/auth/logout",
      "/v1/auth/csrf",
      "/v1/auth/logout",
    ]);
    expect(fetchMock.mock.calls[2][1].headers["X-CSRF-Token"]).toBe(
      "synthetic-session-csrf",
    );
  });

  it("does not retry an unrelated 403", async () => {
    setCsrfToken("synthetic-token");
    fetchMock.mockResolvedValueOnce(response("ORIGIN_DENIED"));
    await expect(logout()).rejects.toMatchObject({ code: "ORIGIN_DENIED" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
