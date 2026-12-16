"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Clock,
  FileText,
  MessageCircle,
  Plus,
  Sparkles,
  Wallet,
} from "lucide-react";
import { RecordPaymentDialog } from "@/components/record-payment-dialog";
import {
  JobStatusBadge,
  PaymentStatusBadge,
  QuoteStatusBadge,
} from "@/components/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  formatKES,
  formatShortDate,
  getJobPaymentSummary,
} from "@/core/money";
import { useWorkspace } from "@/core/store";
import {
  buildPaymentReminderMessage,
  buildWhatsAppUrl,
} from "@/core/whatsapp";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const { state, isHydrated, loadDemoData } = useWorkspace();
  const [paymentModalJobId, setPaymentModalJobId] = useState<string | undefined>();
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);

  if (!isHydrated) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-56 animate-pulse rounded-md bg-muted" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  const isWorkspaceEmpty =
    state.customers.length === 0 &&
    state.quotes.length === 0 &&
    state.jobs.length === 0;

  const jobsWithBalances = state.jobs
    .filter((j) => j.status !== "cancelled")
    .map((job) => ({
      job,
      customer: state.customers.find((c) => c.id === job.customerId),
      summary: getJobPaymentSummary(job, state.payments),
    }));

  const unpaidJobs = jobsWithBalances
    .filter((entry) => entry.summary.balanceCents > 0)
    .sort((a, b) => b.summary.balanceCents - a.summary.balanceCents);

  const totalOutstandingCents = unpaidJobs.reduce(
    (sum, entry) => sum + entry.summary.balanceCents,
    0
  );

  const totalCollectedCents = state.payments.reduce(
    (sum, p) => sum + p.amountCents,
    0
  );

  const pendingQuotes = state.quotes.filter(
    (q) => q.status === "sent" || q.status === "draft"
  );
  const pendingQuotesValueCents = pendingQuotes.reduce(
    (sum, q) => sum + q.totalCents,
    0
  );

  const activeJobs = jobsWithBalances.filter(
    (entry) =>
      entry.job.status === "scheduled" || entry.job.status === "in_progress"
  );

  function openPaymentModal(jobId?: string) {
    setPaymentModalJobId(jobId);
    setPaymentModalOpen(true);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Overview</h1>
          <p className="text-sm text-muted-foreground">
            Track quotes, active jobs and unpaid KES balances in one place.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {state.jobs.length > 0 && (
            <Button
              variant="outline"
              onClick={() => openPaymentModal(unpaidJobs[0]?.job.id)}
            >
              <Wallet className="size-4" />
              Record Payment
            </Button>
          )}
          <Link href="/quotes/new" className={buttonVariants({ variant: "default" })}>
            <Plus className="size-4" />
            Create Quote
          </Link>
        </div>
      </div>

      {/* Empty Workspace Onboarding Banner */}
      {isWorkspaceEmpty && (
        <Card className="border-primary/25 bg-accent/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Sparkles className="size-5 text-primary" />
              Welcome to your JobFlow workspace
            </CardTitle>
            <CardDescription className="text-foreground/80">
              Start by setting your business name &amp; M-Pesa details, creating your
              first quote in Kenyan Shillings, or loading a sample Kenyan business
              workspace to preview the full flow immediately.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2.5">
            <Link href="/quotes/new" className={buttonVariants({ variant: "default" })}>
              <Plus className="size-4" />
              Create First Quote
            </Link>
            <Link href="/settings" className={buttonVariants({ variant: "outline" })}>
              Set Business &amp; M-Pesa Details
            </Link>
            <Button variant="secondary" onClick={loadDemoData}>
              <Sparkles className="size-4" />
              Load Sample Kenyan Business
            </Button>
          </CardContent>
        </Card>
      )}

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="font-medium">Unpaid Balances</CardDescription>
            <Wallet className="size-4 text-rose-600" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums text-rose-700">
              {formatKES(totalOutstandingCents)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Across {unpaidJobs.length} job{unpaidJobs.length === 1 ? "" : "s"} owed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="font-medium">Total Collected</CardDescription>
            <CheckCircle2 className="size-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums text-emerald-700">
              {formatKES(totalCollectedCents)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {state.payments.length} recorded payment
              {state.payments.length === 1 ? "" : "s"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="font-medium">Open Quotes</CardDescription>
            <Clock className="size-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums">
              {formatKES(pendingQuotesValueCents)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {pendingQuotes.length} draft or awaiting approval
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="font-medium">Active Jobs</CardDescription>
            <Briefcase className="size-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums">{activeJobs.length}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {state.jobs.filter((j) => j.status === "completed").length} completed
              overall
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Two-Column Operational Panels */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Who Owes Me Money? */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base">Who Owes Me Money?</CardTitle>
              <CardDescription>
                Jobs with outstanding balances ready for follow-up.
              </CardDescription>
            </div>
            <Link
              href="/payments"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              View all <ArrowRight className="size-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {unpaidJobs.length === 0 ? (
              <div className="rounded-lg border border-dashed p-6 text-center">
                <Wallet className="mx-auto size-8 text-muted-foreground/60" />
                <p className="mt-2 text-sm font-medium">No unpaid balances</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Approved jobs with deposits or remaining balances will show up here
                  with 1-tap WhatsApp reminders.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {unpaidJobs.slice(0, 5).map(({ job, customer, summary }) => {
                  const reminderUrl = customer
                    ? buildWhatsAppUrl(
                        customer.phone,
                        buildPaymentReminderMessage({
                          job,
                          customer,
                          balanceCents: summary.balanceCents,
                          paidCents: summary.paidCents,
                          settings: state.settings,
                        })
                      )
                    : null;

                  return (
                    <div
                      key={job.id}
                      className="flex flex-col gap-3 rounded-lg border p-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs text-muted-foreground">
                            {job.jobNumber}
                          </span>
                          <PaymentStatusBadge status={summary.status} />
                        </div>
                        <p className="truncate text-sm font-semibold">{job.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {customer?.name ?? "Unknown client"}
                          {customer?.company ? ` • ${customer.company}` : ""}
                        </p>
                      </div>

                      <div className="flex flex-col items-start gap-2 sm:items-end">
                        <div className="text-left sm:text-right">
                          <p className="text-sm font-bold tabular-nums text-rose-700">
                            {formatKES(summary.balanceCents)}
                          </p>
                          <p className="text-[11px] tabular-nums text-muted-foreground">
                            Paid {formatKES(summary.paidCents)} of{" "}
                            {formatKES(summary.agreedTotalCents)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {reminderUrl && (
                            <a
                              href={reminderUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={cn(
                                buttonVariants({ variant: "outline", size: "xs" }),
                                "gap-1 text-emerald-700 hover:text-emerald-800"
                              )}
                            >
                              <MessageCircle className="size-3" />
                              Remind
                            </a>
                          )}
                          <Button
                            size="xs"
                            variant="default"
                            onClick={() => openPaymentModal(job.id)}
                          >
                            Record Pay
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Quotes & Active Work */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base">Recent Quotes</CardTitle>
                <CardDescription>
                  Send via WhatsApp or convert approved quotes into active jobs.
                </CardDescription>
              </div>
              <Link
                href="/quotes"
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                All quotes <ArrowRight className="size-3.5" />
              </Link>
            </CardHeader>
            <CardContent>
              {state.quotes.length === 0 ? (
                <div className="rounded-lg border border-dashed p-6 text-center">
                  <FileText className="mx-auto size-8 text-muted-foreground/60" />
                  <p className="mt-2 text-sm font-medium">No quotes yet</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Create a branded KES quotation in 60 seconds and share it on
                    WhatsApp.
                  </p>
                  <Link
                    href="/quotes/new"
                    className={cn(buttonVariants({ size: "sm" }), "mt-3")}
                  >
                    <Plus className="size-3.5" />
                    New Quote
                  </Link>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {state.quotes.slice(0, 4).map((quote) => {
                    const customer = state.customers.find(
                      (c) => c.id === quote.customerId
                    );
                    return (
                      <Link
                        key={quote.id}
                        href={`/quotes/${quote.id}`}
                        className="flex items-center justify-between gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/40"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs text-muted-foreground">
                              {quote.quoteNumber}
                            </span>
                            <QuoteStatusBadge status={quote.status} />
                          </div>
                          <p className="mt-1 truncate text-sm font-medium">
                            {quote.title}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {customer?.name ?? "Client"} • Issued{" "}
                            {formatShortDate(quote.issueDate)}
                          </p>
                        </div>
                        <p className="shrink-0 text-sm font-semibold tabular-nums">
                          {formatKES(quote.totalCents)}
                        </p>
                      </Link>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base">Active Jobs</CardTitle>
                <CardDescription>
                  Scheduled and in-progress work currently underway.
                </CardDescription>
              </div>
              <Link
                href="/jobs"
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                All jobs <ArrowRight className="size-3.5" />
              </Link>
            </CardHeader>
            <CardContent>
              {activeJobs.length === 0 ? (
                <div className="rounded-lg border border-dashed p-5 text-center text-xs text-muted-foreground">
                  No scheduled or in-progress jobs right now.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {activeJobs.slice(0, 3).map(({ job, customer }) => (
                    <Link
                      key={job.id}
                      href="/jobs"
                      className="flex items-center justify-between gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/40"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-muted-foreground">
                            {job.jobNumber}
                          </span>
                          <JobStatusBadge status={job.status} />
                        </div>
                        <p className="mt-1 truncate text-sm font-medium">
                          {job.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {customer?.name ?? "Client"} •{" "}
                          {formatShortDate(job.scheduledDate)}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs font-medium text-primary">
                        Manage →
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <RecordPaymentDialog
        open={paymentModalOpen}
        onOpenChange={setPaymentModalOpen}
        defaultJobId={paymentModalJobId}
      />
    </div>
  );
}
