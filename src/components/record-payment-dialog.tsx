"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  centsToShillings,
  formatKES,
  getJobPaymentSummary,
  todayIsoDate,
} from "@/core/money";
import { useWorkspace } from "@/core/store";
import { paymentInputSchema, type PaymentMethod } from "@/core/types";

interface RecordPaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultJobId?: string;
}

function RecordPaymentForm({
  defaultJobId,
  onClose,
}: {
  defaultJobId?: string;
  onClose: () => void;
}) {
  const { state, recordPayment } = useWorkspace();

  const initialJobId = defaultJobId || state.jobs[0]?.id || "";
  const initialJob = state.jobs.find((j) => j.id === initialJobId);
  const initialBalanceCents = initialJob
    ? getJobPaymentSummary(initialJob, state.payments).balanceCents
    : 0;

  const [jobId, setJobId] = useState(initialJobId);
  const [amount, setAmount] = useState(
    initialBalanceCents > 0 ? String(centsToShillings(initialBalanceCents)) : ""
  );
  const [method, setMethod] = useState<PaymentMethod>("mpesa");
  const [paymentDate, setPaymentDate] = useState(todayIsoDate());
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  const selectedJob = state.jobs.find((j) => j.id === jobId);
  const selectedSummary = selectedJob
    ? getJobPaymentSummary(selectedJob, state.payments)
    : null;

  function handleJobChange(newJobId: string) {
    setJobId(newJobId);
    const job = state.jobs.find((j) => j.id === newJobId);
    if (job) {
      const summary = getJobPaymentSummary(job, state.payments);
      if (summary.balanceCents > 0) {
        setAmount(String(centsToShillings(summary.balanceCents)));
      }
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = paymentInputSchema.safeParse({
      jobId,
      amountShillings: Number(amount),
      paymentDate,
      method,
      reference,
      notes,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check payment details");
      return;
    }

    recordPayment(parsed.data);
    onClose();
  }

  if (state.jobs.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
        No active jobs found yet. Approve a quote or create a job first before
        recording a payment.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="pay-job">Job</Label>
        <select
          id="pay-job"
          value={jobId}
          onChange={(e) => handleJobChange(e.target.value)}
          className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {state.jobs.map((job) => {
            const customer = state.customers.find((c) => c.id === job.customerId);
            const summary = getJobPaymentSummary(job, state.payments);
            return (
              <option key={job.id} value={job.id}>
                {job.jobNumber} — {job.title} ({customer?.name ?? "Client"} • Bal:{" "}
                {formatKES(summary.balanceCents)})
              </option>
            );
          })}
        </select>
        {selectedSummary && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-muted/60 px-3 py-2 text-xs">
            <span>
              Agreed:{" "}
              <strong className="tabular-nums">
                {formatKES(selectedSummary.agreedTotalCents)}
              </strong>
            </span>
            <span>
              Paid:{" "}
              <strong className="tabular-nums text-emerald-700">
                {formatKES(selectedSummary.paidCents)}
              </strong>
            </span>
            <span>
              Balance:{" "}
              <strong className="tabular-nums text-rose-700">
                {formatKES(selectedSummary.balanceCents)}
              </strong>
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="pay-amount">Amount (KSh)</Label>
          <Input
            id="pay-amount"
            type="number"
            min="1"
            step="any"
            placeholder="e.g. 25000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="pay-date">Date</Label>
          <Input
            id="pay-date"
            type="date"
            value={paymentDate}
            onChange={(e) => setPaymentDate(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="pay-method">Method</Label>
          <select
            id="pay-method"
            value={method}
            onChange={(e) => setMethod(e.target.value as PaymentMethod)}
            className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="mpesa">M-Pesa</option>
            <option value="bank_transfer">Bank Transfer</option>
            <option value="cash">Cash</option>
            <option value="card">Card</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="pay-ref">
            {method === "mpesa" ? "M-Pesa Code" : "Reference"}
          </Label>
          <Input
            id="pay-ref"
            placeholder={method === "mpesa" ? "e.g. SLK8492ABC" : "Ref no."}
            value={reference}
            onChange={(e) => setReference(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="pay-notes">Notes (optional)</Label>
        <Textarea
          id="pay-notes"
          rows={2}
          placeholder="e.g. 50% deposit via Till Number"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      {error && (
        <p className="rounded-md bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
          {error}
        </p>
      )}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Save Payment</Button>
      </DialogFooter>
    </form>
  );
}

export function RecordPaymentDialog({
  open,
  onOpenChange,
  defaultJobId,
}: RecordPaymentDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Record Payment</DialogTitle>
          <DialogDescription>
            Log an M-Pesa deposit, partial payment or final balance in KES.
          </DialogDescription>
        </DialogHeader>
        {open && (
          <RecordPaymentForm
            key={defaultJobId ?? "default"}
            defaultJobId={defaultJobId}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
