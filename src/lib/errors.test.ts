import { describe, it, expect } from "vitest";
import {
  KybernApiError,
  parseErrorResponse,
  isAuthError,
  isForbiddenError,
  isConflictError,
  isRateLimitError,
} from "./errors";

describe("Kybern API Error Handling", () => {
  it("correctly identifies status error types", () => {
    const authError = new KybernApiError({
      status: 401,
      code: "AUTHENTICATION_REQUIRED",
      message: "Session expired",
    });
    expect(isAuthError(authError)).toBe(true);
    expect(isForbiddenError(authError)).toBe(false);

    const forbidden = new KybernApiError({
      status: 403,
      code: "FORBIDDEN",
      message: "Action not permitted",
    });
    expect(isForbiddenError(forbidden)).toBe(true);

    const conflict = new KybernApiError({
      status: 409,
      code: "CONFLICT",
      message: "Resource already exists",
    });
    expect(isConflictError(conflict)).toBe(true);

    const rateLimit = new KybernApiError({
      status: 429,
      code: "RATE_LIMIT_EXCEEDED",
      message: "Too many requests",
    });
    expect(isRateLimitError(rateLimit)).toBe(true);
  });

  it("parses standard Kybern V2 error envelope", async () => {
    const mockResponse = new Response(
      JSON.stringify({
        error: {
          code: "VALIDATION_FAILED",
          message: "Email is invalid",
          details: { field: "email" },
        },
      }),
      {
        status: 422,
        headers: { "Content-Type": "application/json", "X-Request-ID": "req-123" },
      }
    );

    const err = await parseErrorResponse(mockResponse);
    expect(err).toBeInstanceOf(KybernApiError);
    expect(err.status).toBe(422);
    expect(err.code).toBe("VALIDATION_FAILED");
    expect(err.message).toBe("Email is invalid");
    expect(err.requestId).toBe("req-123");
    expect(err.details).toEqual({ field: "email" });
  });

  it("handles non-JSON error response gracefully", async () => {
    const mockResponse = new Response("Bad Gateway", {
      status: 502,
      statusText: "Bad Gateway",
    });

    const err = await parseErrorResponse(mockResponse, "req-fallback");
    expect(err).toBeInstanceOf(KybernApiError);
    expect(err.status).toBe(502);
    expect(err.code).toBe("HTTP_502");
    expect(err.requestId).toBe("req-fallback");
  });
});
