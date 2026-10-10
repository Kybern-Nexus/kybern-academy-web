import { afterEach, describe, expect, it, vi } from "vitest";
import { dateTimeLocal } from "./date-time";

afterEach(() => vi.restoreAllMocks());

describe("datetime-local formatting", () => {
  it("preserves the local clock for Lagos and timezones west of UTC", () => {
    vi.spyOn(Date.prototype, "getTimezoneOffset").mockReturnValue(-60);
    expect(dateTimeLocal("2026-10-04T20:30:00Z")).toBe("2026-10-04T21:30");
    vi.spyOn(Date.prototype, "getTimezoneOffset").mockReturnValue(300);
    expect(dateTimeLocal("2026-10-04T20:30:00Z")).toBe("2026-10-04T15:30");
  });
});
