import { format, parseISO } from "date-fns";
import type { components } from "@/lib/api/schema";

export type InstallmentTerms = components["schemas"]["InstallmentTerms"];

/**
 * Format minor currency units into human-readable locale strings.
 * Defaults to Nigerian Naira (NGN) per Kybern Academy contract.
 */
export function formatCurrency(
  amountMinor: number,
  currency: string = "NGN"
): string {
  const majorUnits = amountMinor / 100;
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: majorUnits % 1 === 0 ? 0 : 2,
  }).format(majorUnits);
}

/**
 * Format an ISO 8601 timestamp with clear date and optional time.
 */
export function formatDate(
  isoString: string,
  pattern: string = "MMMM d, yyyy"
): string {
  try {
    const date = parseISO(isoString);
    return format(date, pattern);
  } catch {
    return isoString;
  }
}

/**
 * Format installment schedule into human-friendly explanation.
 */
export function formatInstallmentTerms(
  terms: InstallmentTerms | null | undefined
): string | null {
  if (!terms) return null;
  const initial = formatCurrency(terms.initialAmountMinor);
  const remainingCount = terms.count - 1;
  if (remainingCount <= 0) return `${initial} single payment`;
  return `${initial} deposit, then ${remainingCount} installment${remainingCount > 1 ? "s" : ""} every ${terms.intervalDays} days (${terms.graceDays} days grace)`;
}
