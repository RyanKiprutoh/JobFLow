"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  MessageCircle,
  Printer,
  XCircle,
} from "lucide-react";
import { BrandedQuoteSheet } from "@/components/branded-quote-sheet";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useWorkspace } from "@/core/store";
import { buildQuoteWhatsAppMessage, buildWhatsAppUrl } from "@/core/whatsapp";

export default function QuoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { state, isHydrated, updateQuoteStatus, approveQuoteAndCreateJob } =
    useWorkspace();
  const [copied, setCopied] = useState(false);

  if (!isHydrated) {
    return <div className="h-96 animate-pulse rounded-xl bg-muted" />;
  }

  const quote = state.quotes.find((q) => q.id === id);

  if (!quote) {
    return (
      <Card>
        <CardContent className="space-y-3 py-12 text-center">
          <p className="text-base font-semibold">Quote not found</p>
          <p className="text-sm text-muted-foreground">
            This quotation may have been cleared from local browser storage.
          </p>
          <Link href="/quotes" className={buttonVariants({ variant: "default" })}>
            Back to Quotes
          </Link>
        </CardContent>
      </Card>
    );
  }

  const customer = state.customers.find((c) => c.id === quote.customerId);
  const linkedJob = state.jobs.find((j) => j.quoteId === quote.id);
  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/q/${quote.id}`
      : `/q/${quote.id}`;

  function handleSendWhatsApp() {
    if (!quote || !customer) return;
    if (quote.status === "draft") {
      updateQuoteStatus(quote.id, "sent");
    }
    const msg = buildQuoteWhatsAppMessage({
      quote,
      customer,
      settings: state.settings,
      shareUrl,
    });
    window.open(buildWhatsAppUrl(customer.phone, msg), "_blank", "noopener,noreferrer");
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in some non-HTTPS contexts
    }
  }

  function handleApprove() {
    if (!quote) return;
    approveQuoteAndCreateJob(quote.id, customer?.name);
    router.push("/jobs");
  }

  return (
    <div className="space-y-5">
      {/* Action Bar (hidden when printing to PDF) */}
      <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <Link
            href="/quotes"
            className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
            aria-label="Back to quotes"
          >
            <ArrowLeft className="size-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold tracking-tight">
              {quote.quoteNumber} — {quote.title}
            </h1>
            <p className="text-xs text-muted-foreground">
              Print or save as PDF, send via WhatsApp, or preview the client approval link.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="size-4" />
            Print / Save PDF
          </Button>
          {customer && (
            <Button
              variant="outline"
              size="sm"
              className="border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:bg-emerald-100"
              onClick={handleSendWhatsApp}
            >
              <MessageCircle className="size-4" />
              Send on WhatsApp
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={handleCopyLink}>
            {copied ? <Check className="size-4 text-emerald-600" /> : <Copy className="size-4" />}
            {copied ? "Link Copied" : "Copy Client Link"}
          </Button>
          <Link
            href={`/q/${quote.id}`}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <ExternalLink className="size-4" />
            Preview Client View
          </Link>

          {quote.status !== "approved" ? (
            <Button size="sm" onClick={handleApprove}>
              <CheckCircle2 className="size-4" />
              Approve &amp; Create Job
            </Button>
          ) : (
            linkedJob && (
              <Link href="/jobs" className={buttonVariants({ variant: "default", size: "sm" })}>
                View Job {linkedJob.jobNumber}
              </Link>
            )
          )}

          {quote.status !== "declined" && quote.status !== "approved" && (
            <Button
              variant="ghost"
              size="sm"
              className="text-rose-700 hover:bg-rose-50 hover:text-rose-800"
              onClick={() => updateQuoteStatus(quote.id, "declined")}
            >
              <XCircle className="size-4" />
              Decline
            </Button>
          )}
        </div>
      </div>

      {/* Printable Branded Quote Sheet */}
      <BrandedQuoteSheet
        quote={quote}
        customer={customer}
        settings={state.settings}
      />
    </div>
  );
}
