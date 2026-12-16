"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Printer, XCircle } from "lucide-react";
import { BrandedQuoteSheet } from "@/components/branded-quote-sheet";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { calculateDepositCents, formatKES } from "@/core/money";
import { useWorkspace } from "@/core/store";
import { formatMpesaInstructionLine } from "@/core/whatsapp";

/**
 * Clean client-facing quote view & 1-tap approval screen.
 * Designed for customers opening the link straight from WhatsApp on their phone.
 */
export default function PublicClientQuotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { state, isHydrated, approveQuoteAndCreateJob, updateQuoteStatus } =
    useWorkspace();
  const [approverName, setApproverName] = useState("");
  const [justApproved, setJustApproved] = useState(false);

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <div className="h-96 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  const quote = state.quotes.find((q) => q.id === id);

  if (!quote) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <Card>
          <CardContent className="space-y-3 py-10 text-center">
            <h1 className="text-lg font-bold">Quotation not available here</h1>
            <p className="text-sm text-muted-foreground">
              In Local Workspace Mode, quotes are stored in this browser only. Once
              Supabase cloud sync is connected, customers can open and approve this link
              from any phone worldwide.
            </p>
            <Link href="/quotes" className={buttonVariants({ variant: "default" })}>
              Back to Workspace
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const customer = state.customers.find((c) => c.id === quote.customerId);
  const depositCents = calculateDepositCents(quote.totalCents, quote.depositPercent);
  const mpesaInstruction = formatMpesaInstructionLine(state.settings);

  function handleClientApprove(e: React.FormEvent) {
    e.preventDefault();
    if (!quote) return;
    approveQuoteAndCreateJob(quote.id, approverName.trim() || customer?.name);
    setJustApproved(true);
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-6 sm:py-10">
      {/* Top Client Action Banner */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white px-4 py-3 shadow-xs">
        <div className="text-xs text-muted-foreground">
          Client Quote Preview •{" "}
          <strong className="text-foreground">{state.settings.businessName}</strong>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="size-4" />
            Save PDF
          </Button>
          <Link
            href={`/quotes/${quote.id}`}
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            Back to Workspace
          </Link>
        </div>
      </div>

      {/* Confirmation or Approval Controls */}
      {quote.status === "approved" || justApproved ? (
        <Card className="no-print border-emerald-200 bg-emerald-50">
          <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-emerald-600" />
              <div>
                <h2 className="text-base font-bold text-emerald-950">
                  Quote Approved — Active Job Created!
                </h2>
                <p className="mt-0.5 text-sm text-emerald-900">
                  Thank you{quote.approvedByName ? `, ${quote.approvedByName}` : ""}.
                  {depositCents > 0
                    ? ` To begin work, please settle the deposit of ${formatKES(depositCents)}.`
                    : " Our team will reach out shortly to confirm the schedule."}
                </p>
                {mpesaInstruction && (
                  <p className="mt-1.5 text-xs font-semibold text-emerald-950">
                    {mpesaInstruction}
                  </p>
                )}
              </div>
            </div>
            <Link
              href="/jobs"
              className={buttonVariants({ variant: "default", size: "sm" })}
            >
              View Active Job →
            </Link>
          </CardContent>
        </Card>
      ) : quote.status === "declined" ? (
        <Card className="no-print border-rose-200 bg-rose-50">
          <CardContent className="flex items-center gap-3 p-4 text-sm text-rose-900">
            <XCircle className="size-5 shrink-0 text-rose-600" />
            <span>
              This quotation has been marked as declined. Contact{" "}
              <strong>{state.settings.businessName}</strong> if you would like a revised
              quote.
            </span>
          </CardContent>
        </Card>
      ) : (
        <Card className="no-print border-primary/30 bg-white shadow-xs">
          <CardContent className="p-5">
            <form
              onSubmit={handleClientApprove}
              className="flex flex-col gap-4 sm:flex-row sm:items-end"
            >
              <div className="flex-1 space-y-1.5">
                <Label htmlFor="approver-name">
                  Ready to proceed? Enter your name to confirm approval
                </Label>
                <Input
                  id="approver-name"
                  placeholder={customer?.name || "Your full name"}
                  value={approverName}
                  onChange={(e) => setApproverName(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" size="lg">
                  <CheckCircle2 className="size-4" />
                  Approve Quote ({formatKES(quote.totalCents)})
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={() => updateQuoteStatus(quote.id, "declined")}
                >
                  Decline
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Branded Quote Document */}
      <BrandedQuoteSheet
        quote={quote}
        customer={customer}
        settings={state.settings}
      />
    </div>
  );
}
