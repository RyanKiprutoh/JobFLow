import { calculateDepositCents, formatKES, formatShortDate } from "@/core/money";
import type { Customer, Job, Quote, WorkspaceSettings } from "@/core/types";

/**
 * Normalises Kenyan phone numbers into WhatsApp international digits (2547... / 2541...).
 * Also supports international numbers if the user entered a full country code.
 */
export function normalizeKenyanWhatsAppPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("254") && digits.length >= 12) return digits;
  if (digits.startsWith("0") && digits.length === 10) {
    return `254${digits.slice(1)}`;
  }
  if ((digits.startsWith("7") || digits.startsWith("1")) && digits.length === 9) {
    return `254${digits}`;
  }
  return digits;
}

export function formatMpesaInstructionLine(settings: WorkspaceSettings): string {
  if (settings.mpesaType === "none" || !settings.mpesaNumber.trim()) {
    return "";
  }
  if (settings.mpesaType === "till") {
    return `M-Pesa Buy Goods Till: ${settings.mpesaNumber}${
      settings.mpesaAccountName ? ` (${settings.mpesaAccountName})` : ""
    }`;
  }
  if (settings.mpesaType === "paybill") {
    return `M-Pesa Paybill: ${settings.mpesaNumber}${
      settings.mpesaAccountName ? ` | Account: ${settings.mpesaAccountName}` : ""
    }`;
  }
  return `M-Pesa Send Money: ${settings.mpesaNumber}${
    settings.mpesaAccountName ? ` (${settings.mpesaAccountName})` : ""
  }`;
}

export function buildQuoteWhatsAppMessage(params: {
  quote: Quote;
  customer: Customer;
  settings: WorkspaceSettings;
  shareUrl?: string;
}): string {
  const { quote, customer, settings, shareUrl } = params;
  const depositCents = calculateDepositCents(quote.totalCents, quote.depositPercent);
  const mpesaLine = formatMpesaInstructionLine(settings);

  const lines = [
    `Hello ${customer.name},`,
    ``,
    `Here is your quotation from *${settings.businessName || "our team"}*:`,
    `• Quote No: *${quote.quoteNumber}*`,
    `• Scope: ${quote.title}`,
    `• Total Amount: *${formatKES(quote.totalCents)}*${
      quote.vatPercent > 0 ? ` (incl. ${quote.vatPercent}% VAT)` : ""
    }`,
  ];

  if (quote.depositPercent > 0 && depositCents > 0) {
    lines.push(
      `• Deposit to start (${quote.depositPercent}%): *${formatKES(depositCents)}*`
    );
  }

  if (quote.validUntil) {
    lines.push(`• Valid until: ${formatShortDate(quote.validUntil)}`);
  }

  if (shareUrl) {
    lines.push(``, `View & approve online here:`, shareUrl);
  }

  if (mpesaLine) {
    lines.push(``, `*Payment Details:*`, mpesaLine);
  }

  lines.push(``, `Please let us know if you have any questions. Thank you!`);

  return lines.join("\n");
}

export function buildPaymentReminderMessage(params: {
  job: Job;
  customer: Customer;
  balanceCents: number;
  paidCents: number;
  settings: WorkspaceSettings;
}): string {
  const { job, customer, balanceCents, paidCents, settings } = params;
  const mpesaLine = formatMpesaInstructionLine(settings);

  const lines = [
    `Hello ${customer.name},`,
    ``,
    `Friendly reminder regarding *${job.title}* (${job.jobNumber}) from *${
      settings.businessName || "our team"
    }*.`,
    ``,
    `• Agreed Total: ${formatKES(job.agreedTotalCents)}`,
    `• Paid So Far: ${formatKES(paidCents)}`,
    `• Balance Due: *${formatKES(balanceCents)}*`,
  ];

  if (mpesaLine) {
    lines.push(``, `*M-Pesa Payment Details:*`, mpesaLine);
  }

  if (settings.bankDetails.trim()) {
    lines.push(settings.bankDetails.trim());
  }

  lines.push(``, `Kindly share the M-Pesa confirmation message once settled. Asante!`);

  return lines.join("\n");
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const normalized = normalizeKenyanWhatsAppPhone(phone);
  const encoded = encodeURIComponent(message);
  if (!normalized) {
    return `https://wa.me/?text=${encoded}`;
  }
  return `https://wa.me/${normalized}?text=${encoded}`;
}
