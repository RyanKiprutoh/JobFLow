import type { Job, Payment, QuoteLineItem } from "@/core/types";

/**
 * Exact integer minor-unit (cents) arithmetic for Kenyan Shillings (KES).
 * 1 KES = 100 cents. Never rely on floating-point addition for stored totals.
 */

export function shillingsToCents(shillings: number): number {
  if (!Number.isFinite(shillings)) return 0;
  return Math.round(shillings * 100);
}

export function centsToShillings(cents: number): number {
  if (!Number.isFinite(cents)) return 0;
  return cents / 100;
}

export function formatKES(
  cents: number,
  options?: { showCents?: boolean; compact?: boolean }
): string {
  const value = centsToShillings(cents);
  const hasRemainder = Math.abs(cents % 100) > 0;
  const showCents = options?.showCents ?? hasRemainder;

  if (options?.compact && Math.abs(value) >= 1_000_000) {
    return `KSh ${(value / 1_000_000).toFixed(1)}M`;
  }

  const formatted = new Intl.NumberFormat("en-KE", {
    minimumFractionDigits: showCents ? 2 : 0,
    maximumFractionDigits: showCents ? 2 : 0,
  }).format(value);

  return `KSh ${formatted}`;
}

export function calculateLineTotalCents(quantity: number, unitPriceCents: number): number {
  if (!Number.isFinite(quantity) || !Number.isFinite(unitPriceCents)) return 0;
  return Math.round(quantity * unitPriceCents);
}

export function calculateQuoteTotals(
  items: Pick<QuoteLineItem, "quantity" | "unitPriceCents">[],
  discountCents: number,
  vatPercent: number
): {
  subtotalCents: number;
  discountCents: number;
  taxableCents: number;
  vatAmountCents: number;
  totalCents: number;
} {
  const subtotalCents = items.reduce(
    (sum, item) => sum + calculateLineTotalCents(item.quantity, item.unitPriceCents),
    0
  );
  const safeDiscount = Math.max(0, Math.min(Math.round(discountCents), subtotalCents));
  const taxableCents = Math.max(0, subtotalCents - safeDiscount);
  const safeVatPercent = Math.max(0, vatPercent);
  const vatAmountCents = Math.round((taxableCents * safeVatPercent) / 100);
  const totalCents = taxableCents + vatAmountCents;

  return {
    subtotalCents,
    discountCents: safeDiscount,
    taxableCents,
    vatAmountCents,
    totalCents,
  };
}

export function calculateDepositCents(totalCents: number, depositPercent: number): number {
  const safePercent = Math.max(0, Math.min(100, depositPercent));
  return Math.round((totalCents * safePercent) / 100);
}

export type PaymentSummaryStatus = "unpaid" | "deposit_paid" | "paid" | "overpaid";

export function getJobPaymentSummary(
  job: Pick<Job, "id" | "agreedTotalCents">,
  payments: Payment[]
): {
  agreedTotalCents: number;
  paidCents: number;
  balanceCents: number;
  status: PaymentSummaryStatus;
} {
  const paidCents = payments
    .filter((p) => p.jobId === job.id)
    .reduce((sum, p) => sum + p.amountCents, 0);

  const balanceCents = Math.max(0, job.agreedTotalCents - paidCents);

  let status: PaymentSummaryStatus = "unpaid";
  if (job.agreedTotalCents > 0 && paidCents > job.agreedTotalCents) {
    status = "overpaid";
  } else if (job.agreedTotalCents > 0 && paidCents >= job.agreedTotalCents) {
    status = "paid";
  } else if (paidCents > 0) {
    status = "deposit_paid";
  }

  return {
    agreedTotalCents: job.agreedTotalCents,
    paidCents,
    balanceCents,
    status,
  };
}

export function formatShortDate(isoDate?: string): string {
  if (!isoDate) return "—";
  const parsed = new Date(isoDate.length === 10 ? `${isoDate}T00:00:00` : isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export function todayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDaysIsoDate(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
