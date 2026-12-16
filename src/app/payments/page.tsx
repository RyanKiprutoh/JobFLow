"use client";

import React, { useState } from "react";
import { Check, Copy, MessageCircle, Plus, Wallet } from "lucide-react";
import { RecordPaymentDialog } from "@/components/record-payment-dialog";
import {
  formatPaymentMethodLabel,
  PaymentStatusBadge,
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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

export default function PaymentsPage() {
  const { state, isHydrated } = useWorkspace();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string | undefined>();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!isHydrated) {
    return <div className="h-64 animate-pulse rounded-xl bg-muted" />;
  }

  const jobLedger = state.jobs
    .filter((j) => j.status !== "cancelled")
    .map((job) => ({
      job,
      customer: state.customers.find((c) => c.id === job.customerId),
      summary: getJobPaymentSummary(job, state.payments),
    }))
    .sort((a, b) => b.summary.balanceCents - a.summary.balanceCents);

  const totalAgreedCents = jobLedger.reduce(
    (sum, item) => sum + item.summary.agreedTotalCents,
    0
  );
  const totalCollectedCents = state.payments.reduce(
    (sum, p) => sum + p.amountCents,
    0
  );
  const totalOutstandingCents = jobLedger.reduce(
    (sum, item) => sum + item.summary.balanceCents,
    0
  );

  async function handleCopyReminder(jobId: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(jobId);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard failures
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Payments &amp; Balances
          </h1>
          <p className="text-sm text-muted-foreground">
            See exactly who owes you money, send 1-tap WhatsApp reminders, and log
            M-Pesa receipts.
          </p>
        </div>
        <Button
          onClick={() => {
            setSelectedJobId(jobLedger[0]?.job.id);
            setModalOpen(true);
          }}
        >
          <Plus className="size-4" />
          Record Payment
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Agreed Jobs</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums">
              {formatKES(totalAgreedCents)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Collected So Far</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums text-emerald-700">
              {formatKES(totalCollectedCents)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Outstanding Balance</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums text-rose-700">
              {formatKES(totalOutstandingCents)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Balances by Job */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Who Owes Me Money?</CardTitle>
          <CardDescription>
            Sorted by highest unpaid balance first.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {jobLedger.length === 0 ? (
            <div className="rounded-lg border border-dashed py-10 text-center">
              <Wallet className="mx-auto size-8 text-muted-foreground/50" />
              <p className="mt-2 text-sm font-medium">No job balances yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Approved quotes and active jobs appear here automatically.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Job / Client</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Agreed</TableHead>
                    <TableHead className="text-right">Paid</TableHead>
                    <TableHead className="text-right">Balance Due</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {jobLedger.map(({ job, customer, summary }) => {
                    const reminderText = customer
                      ? buildPaymentReminderMessage({
                          job,
                          customer,
                          balanceCents: summary.balanceCents,
                          paidCents: summary.paidCents,
                          settings: state.settings,
                        })
                      : "";
                    const waUrl = customer
                      ? buildWhatsAppUrl(customer.phone, reminderText)
                      : "";

                    return (
                      <TableRow key={job.id}>
                        <TableCell>
                          <div className="font-medium">{job.title}</div>
                          <div className="text-xs text-muted-foreground">
                            <span className="font-mono">{job.jobNumber}</span> •{" "}
                            {customer?.name ?? "Unknown"}
                          </div>
                        </TableCell>
                        <TableCell>
                          <PaymentStatusBadge status={summary.status} />
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatKES(summary.agreedTotalCents)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-emerald-700">
                          {formatKES(summary.paidCents)}
                        </TableCell>
                        <TableCell className="text-right font-bold tabular-nums text-rose-700">
                          {summary.balanceCents > 0
                            ? formatKES(summary.balanceCents)
                            : "—"}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1.5">
                            {summary.balanceCents > 0 && customer && (
                              <>
                                <a
                                  href={waUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={cn(
                                    buttonVariants({ variant: "outline", size: "xs" }),
                                    "text-emerald-700"
                                  )}
                                >
                                  <MessageCircle className="size-3" />
                                  WhatsApp
                                </a>
                                <Button
                                  size="xs"
                                  variant="ghost"
                                  onClick={() =>
                                    handleCopyReminder(job.id, reminderText)
                                  }
                                  title="Copy reminder text"
                                >
                                  {copiedId === job.id ? (
                                    <Check className="size-3 text-emerald-600" />
                                  ) : (
                                    <Copy className="size-3" />
                                  )}
                                </Button>
                              </>
                            )}
                            {summary.balanceCents > 0 && (
                              <Button
                                size="xs"
                                onClick={() => {
                                  setSelectedJobId(job.id);
                                  setModalOpen(true);
                                }}
                              >
                                Record Pay
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recorded Payments Log */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Payment History</CardTitle>
          <CardDescription>
            Every M-Pesa, bank transfer, cash or card payment recorded.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {state.payments.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No payments recorded yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Client &amp; Job</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Reference / M-Pesa Code</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {state.payments.map((payment) => {
                    const job = state.jobs.find((j) => j.id === payment.jobId);
                    const customer = state.customers.find(
                      (c) => c.id === payment.customerId
                    );
                    return (
                      <TableRow key={payment.id}>
                        <TableCell className="text-xs">
                          {formatShortDate(payment.paymentDate)}
                        </TableCell>
                        <TableCell>
                          <div className="text-sm font-medium">
                            {customer?.name ?? "Client"}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {job ? `${job.jobNumber} — ${job.title}` : "Job"}
                          </div>
                        </TableCell>
                        <TableCell className="text-xs font-medium">
                          {formatPaymentMethodLabel(payment.method)}
                        </TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {payment.reference || "—"}
                        </TableCell>
                        <TableCell className="text-right font-semibold tabular-nums text-emerald-700">
                          {formatKES(payment.amountCents)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <RecordPaymentDialog
        open={modalOpen}
        onOpenChange={setModalOpen}
        defaultJobId={selectedJobId}
      />
    </div>
  );
}
