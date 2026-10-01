import { describe, it, expect } from "vitest";
import { formatCurrency, formatDate, formatInstallmentTerms } from "./format";

describe("Format Utilities", () => {
  it("formats NGN minor currency amounts correctly", () => {
    expect(formatCurrency(75000000)).toContain("750,000");
    expect(formatCurrency(25000000)).toContain("250,000");
  });

  it("formats dates gracefully", () => {
    expect(formatDate("2026-11-09T09:00:00Z")).toBe("November 9, 2026");
  });

  it("formats installment terms into human explanation", () => {
    const terms = {
      count: 3,
      graceDays: 7,
      initialAmountMinor: 25000000,
      intervalDays: 30,
    };
    const formatted = formatInstallmentTerms(terms);
    expect(formatted).toContain("deposit");
    expect(formatted).toContain("2 installments every 30 days");
  });
});
