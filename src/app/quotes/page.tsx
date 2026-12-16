"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  MessageCircle,
  Plus,
  Search,
} from "lucide-react";
import { QuoteStatusBadge } from "@/components/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatKES, formatShortDate } from "@/core/money";
import { useWorkspace } from "@/core/store";
import type { QuoteStatus } from "@/core/types";
import { buildQuoteWhatsAppMessage, buildWhatsAppUrl } from "@/core/whatsapp";
import { cn } from "@/lib/utils";

export default function QuotesPage() {
  const router = useRouter();
  const { state, isHydrated, approveQuoteAndCreateJob, updateQuoteStatus } =
    useWorkspace();
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"all" | QuoteStatus>("all");

  if (!isHydrated) {
    return <div className="h-64 animate-pulse rounded-xl bg-muted" />;
  }

  const filteredQuotes = state.quotes.filter((quote) => {
    if (tab !== "all" && quote.status !== tab) return false;
    if (!search.trim()) return true;
    const customer = state.customers.find((c) => c.id === quote.customerId);
    const q = search.toLowerCase();
    return (
      quote.quoteNumber.toLowerCase().includes(q) ||
      quote.title.toLowerCase().includes(q) ||
      (customer?.name.toLowerCase().includes(q) ?? false) ||
      (customer?.company?.toLowerCase().includes(q) ?? false)
    );
  });

  function handleApprove(quoteId: string) {
    approveQuoteAndCreateJob(quoteId);
    router.push("/jobs");
  }

  function handleSendWhatsApp(quoteId: string) {
    const quote = state.quotes.find((q) => q.id === quoteId);
    if (!quote) return;
    const customer = state.customers.find((c) => c.id === quote.customerId);
    if (!customer) return;

    if (quote.status === "draft") {
      updateQuoteStatus(quote.id, "sent");
    }

    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/q/${quote.id}`
        : undefined;
    const message = buildQuoteWhatsAppMessage({
      quote,
      customer,
      settings: state.settings,
      shareUrl,
    });
    window.open(buildWhatsAppUrl(customer.phone, message), "_blank", "noopener,noreferrer");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Quotes</h1>
          <p className="text-sm text-muted-foreground">
            Create branded KES quotes in 60 seconds, share on WhatsApp, and convert
            approved quotes into active jobs.
          </p>
        </div>
        <Link href="/quotes/new" className={buttonVariants({ variant: "default" })}>
          <Plus className="size-4" />
          New Quote
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          value={tab}
          onValueChange={(value) => setTab(value as "all" | QuoteStatus)}
        >
          <TabsList>
            <TabsTrigger value="all">All ({state.quotes.length})</TabsTrigger>
            <TabsTrigger value="draft">Draft</TabsTrigger>
            <TabsTrigger value="sent">Sent</TabsTrigger>
            <TabsTrigger value="approved">Approved</TabsTrigger>
            <TabsTrigger value="declined">Declined</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search quote or customer..."
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* List */}
      {state.quotes.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-14 text-center">
            <FileText className="size-10 text-muted-foreground/50" />
            <h2 className="mt-3 text-base font-semibold">No quotes created yet</h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Build your first Kenyan Shillings quotation with automatic VAT, deposit
              terms, M-Pesa instructions and a clean PDF layout.
            </p>
            <Link
              href="/quotes/new"
              className={cn(buttonVariants({ variant: "default" }), "mt-4")}
            >
              <Plus className="size-4" />
              Create First Quote
            </Link>
          </CardContent>
        </Card>
      ) : filteredQuotes.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            No quotes match your current filter.{" "}
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setTab("all");
              }}
              className="font-medium text-primary underline"
            >
              Reset filters
            </button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredQuotes.map((quote) => {
            const customer = state.customers.find((c) => c.id === quote.customerId);
            const linkedJob = state.jobs.find((j) => j.quoteId === quote.id);

            return (
              <Card key={quote.id} className="transition-shadow hover:shadow-xs">
                <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/quotes/${quote.id}`}
                        className="font-mono text-xs font-semibold text-primary hover:underline"
                      >
                        {quote.quoteNumber}
                      </Link>
                      <QuoteStatusBadge status={quote.status} />
                      {linkedJob && (
                        <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                          Job {linkedJob.jobNumber}
                        </span>
                      )}
                    </div>
                    <Link
                      href={`/quotes/${quote.id}`}
                      className="block truncate text-base font-semibold hover:text-primary"
                    >
                      {quote.title}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {customer?.name ?? "Unknown client"}
                      {customer?.company ? ` (${customer.company})` : ""} • Issued{" "}
                      {formatShortDate(quote.issueDate)}
                      {quote.validUntil ? ` • Valid until ${formatShortDate(quote.validUntil)}` : ""}
                    </p>
                  </div>

                  <div className="flex flex-col items-start gap-2.5 sm:items-end">
                    <div className="text-left sm:text-right">
                      <p className="text-lg font-bold tabular-nums">
                        {formatKES(quote.totalCents)}
                      </p>
                      {quote.vatPercent > 0 && (
                        <p className="text-[11px] text-muted-foreground">
                          Incl. {quote.vatPercent}% VAT
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <Link
                        href={`/quotes/${quote.id}`}
                        className={buttonVariants({ variant: "outline", size: "xs" })}
                      >
                        Open / PDF
                      </Link>
                      <Button
                        size="xs"
                        variant="outline"
                        className="text-emerald-700 hover:text-emerald-800"
                        onClick={() => handleSendWhatsApp(quote.id)}
                      >
                        <MessageCircle className="size-3" />
                        WhatsApp
                      </Button>
                      <Link
                        href={`/q/${quote.id}`}
                        className={buttonVariants({ variant: "ghost", size: "xs" })}
                        title="Open client approval page"
                      >
                        <ExternalLink className="size-3" />
                        Client Link
                      </Link>
                      {quote.status !== "approved" && (
                        <Button
                          size="xs"
                          variant="default"
                          onClick={() => handleApprove(quote.id)}
                        >
                          <CheckCircle2 className="size-3" />
                          Approve → Job
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
