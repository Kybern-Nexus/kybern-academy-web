import { describe, it, expect, beforeEach } from "vitest";
import { getCsrfToken, setCsrfToken, clearCsrfToken } from "./csrf";

describe("In-memory CSRF Token Storage", () => {
  beforeEach(() => {
    clearCsrfToken();
  });

  it("stores and returns CSRF token in memory", () => {
    expect(getCsrfToken()).toBeNull();
    setCsrfToken("csrf-test-token-123");
    expect(getCsrfToken()).toBe("csrf-test-token-123");
  });

  it("clears CSRF token upon logout", () => {
    setCsrfToken("active-token");
    clearCsrfToken();
    expect(getCsrfToken()).toBeNull();
  });
});
