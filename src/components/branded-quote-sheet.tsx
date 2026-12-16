import React from "react";
import { CheckCircle2, Smartphone } from "lucide-react";
import { QuoteStatusBadge } from "@/components/status-badge";
import { Separator } from "@/components/ui/separator";
import {
  calculateDepositCents,
  formatKES,
  formatShortDate,
} from "@/core/money";
import type { Customer, Quote, WorkspaceSettings } from "@/core/types";
import { formatMpesaInstructionLine } from "@/core/whatsapp";

interface BrandedQuoteSheetProps {
  quote: Quote;
  customer?: Customer;
  settings: WorkspaceSettings;
}

export function BrandedQuoteSheet({
  quote,
  customer,
  settings,
}: BrandedQuoteSheetProps) {
  const depositCents = calculateDepositCents(quote.totalCents, quote.depositPercent);
  const mpesaInstruction = formatMpesaInstructionLine(settings);
  const initials = (settings.businessName || "JF")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  return (
    <div className="print-sheet mx-auto max-w-4xl rounded-xl border bg-white p-6 shadow-xs sm:p-10">
      {/* Header: Business Brand + Quotation Meta */}
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
        <div className="flex items-start gap-4">
          {settings.logoDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={settings.logoDataUrl}
              alt={settings.businessName}
              className="size-14 rounded-xl border object-cover"
            />
          ) : (
            <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground">
              {initials || "JF"}
            </div>
          )}
          <div className="space-y-1">
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              {settings.businessName || "My Business"}
            </h2>
            {settings.tagline && (
              <p className="text-xs text-slate-500">{settings.tagline}</p>
            )}
            <div className="flex flex-wrap gap-x-3 gap-y-0.5 pt-1 text-xs text-slate-600">
              {settings.phone && <span>{settings.phone}</span>}
              {settings.email && <span>{settings.email}</span>}
              {settings.location && <span>{settings.location}</span>}
            </div>
          </div>
        </div>

        <div className="space-y-1.5 text-left sm:text-right">
          <div className="flex items-center gap-2 sm:justify-end">
            <span className="text-xs font-semibold tracking-widest text-slate-400 uppercase">
              Quotation
            </span>
            <span className="no-print">
              <QuoteStatusBadge status={quote.status} />
            </span>
          </div>
          <p className="font-mono text-2xl font-bold text-slate-900">
            {quote.quoteNumber}
          </p>
          <div className="space-y-0.5 text-xs text-slate-600">
            <p>
              Issued: <strong className="text-slate-800">{formatShortDate(quote.issueDate)}</strong>
            </p>
            {quote.validUntil && (
              <p>
                Valid until:{" "}
                <strong className="text-slate-800">{formatShortDate(quote.validUntil)}</strong>
              </p>
            )}
          </div>
        </div>
      </div>

      <Separator className="my-6" />

      {/* Prepared For & Scope */}
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Prepared For
          </p>
          <p className="text-base font-semibold text-slate-900">
            {customer?.name ?? "Customer"}
          </p>
          {customer?.company && (
            <p className="text-sm font-medium text-slate-700">{customer.company}</p>
          )}
          <div className="space-y-0.5 text-xs text-slate-600">
            {customer?.phone && <p>{customer.phone}</p>}
            {customer?.email && <p>{customer.email}</p>}
            {customer?.location && <p>{customer.location}</p>}
          </div>
        </div>

        <div className="space-y-1 sm:text-right">
          <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Project / Scope
          </p>
          <p className="text-base font-semibold text-slate-900">{quote.title}</p>
          <p className="text-xs text-slate-500">Currency: Kenyan Shillings (KES)</p>
        </div>
      </div>

      {/* Line Items Table */}
      <div className="mt-8 overflow-x-auto rounded-lg border">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b bg-slate-50 text-xs font-semibold text-slate-600">
              <th className="px-4 py-3">Description</th>
              <th className="px-3 py-3 text-right">Qty</th>
              <th className="px-3 py-3">Unit</th>
              <th className="px-4 py-3 text-right">Unit Price</th>
              <th className="px-4 py-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {quote.items.map((item) => (
              <tr key={item.id}>
                <td className="px-4 py-3 font-medium text-slate-900">
                  {item.description}
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-slate-700">
                  {item.quantity}
                </td>
                <td className="px-3 py-3 text-slate-500">{item.unit}</td>
                <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                  {formatKES(item.unitPriceCents)}
                </td>
                <td className="px-4 py-3 text-right font-semibold tabular-nums text-slate-900">
                  {formatKES(item.lineTotalCents)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals + M-Pesa Payment Box */}
      <div className="mt-6 grid gap-6 sm:grid-cols-2 sm:items-start">
        <div className="space-y-3">
          {(mpesaInstruction || settings.bankDetails.trim()) && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-emerald-800 uppercase">
                <Smartphone className="size-3.5" />
                How to Pay (Kenya)
              </p>
              {mpesaInstruction && (
                <p className="mt-1.5 text-sm font-semibold text-slate-900">
                  {mpesaInstruction}
                </p>
              )}
              {settings.bankDetails.trim() && (
                <p className="mt-1 whitespace-pre-line text-xs text-slate-700">
                  {settings.bankDetails.trim()}
                </p>
              )}
            </div>
          )}

          {quote.notes && (
            <div className="space-y-1">
              <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                Notes
              </p>
              <p className="whitespace-pre-line text-xs leading-relaxed text-slate-600">
                {quote.notes}
              </p>
            </div>
          )}
        </div>

        <div className="rounded-lg border bg-slate-50/70 p-4">
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="tabular-nums font-medium text-slate-900">
                {formatKES(quote.subtotalCents)}
              </span>
            </div>

            {quote.discountCents > 0 && (
              <div className="flex items-center justify-between text-emerald-700">
                <span>Discount</span>
                <span className="tabular-nums font-medium">
                  − {formatKES(quote.discountCents)}
                </span>
              </div>
            )}

            {quote.vatPercent > 0 && (
              <div className="flex items-center justify-between text-slate-600">
                <span>VAT ({quote.vatPercent}%)</span>
                <span className="tabular-nums font-medium text-slate-900">
                  {formatKES(quote.vatAmountCents)}
                </span>
              </div>
            )}

            <Separator />

            <div className="flex items-center justify-between pt-1 text-base font-bold text-slate-900">
              <span>Total Amount</span>
              <span className="tabular-nums text-lg">{formatKES(quote.totalCents)}</span>
            </div>

            {quote.depositPercent > 0 && depositCents > 0 && (
              <div className="mt-2 flex items-center justify-between rounded-md bg-emerald-100/80 px-3 py-2 text-xs font-semibold text-emerald-900">
                <span>Deposit to start ({quote.depositPercent}%)</span>
                <span className="tabular-nums">{formatKES(depositCents)}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Terms */}
      {quote.terms && (
        <div className="mt-6 border-t pt-4">
          <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Terms &amp; Conditions
          </p>
          <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-600">
            {quote.terms}
          </p>
        </div>
      )}

      {/* Approval Stamp */}
      {quote.status === "approved" && (
        <div className="mt-6 flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-900">
          <CheckCircle2 className="size-5 shrink-0 text-emerald-600" />
          <div className="text-xs">
            <p className="font-semibold">Quotation Approved</p>
            <p className="text-emerald-800/90">
              {quote.approvedByName ? `Confirmed by ${quote.approvedByName}` : "Confirmed"}
              {quote.approvedAt ? ` on ${formatShortDate(quote.approvedAt)}` : ""}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
