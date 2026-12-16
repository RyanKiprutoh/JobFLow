import { Badge } from "@/components/ui/badge";
import type { PaymentSummaryStatus } from "@/core/money";
import type { JobStatus, PaymentMethod, QuoteStatus } from "@/core/types";

export function QuoteStatusBadge({ status }: { status: QuoteStatus }) {
  const styles: Record<QuoteStatus, { label: string; className: string }> = {
    draft: {
      label: "Draft",
      className: "bg-slate-100 text-slate-700 border-slate-200",
    },
    sent: {
      label: "Sent",
      className: "bg-blue-50 text-blue-700 border-blue-200",
    },
    approved: {
      label: "Approved",
      className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    declined: {
      label: "Declined",
      className: "bg-rose-50 text-rose-700 border-rose-200",
    },
  };
  const cfg = styles[status];
  return (
    <Badge variant="outline" className={cfg.className}>
      {cfg.label}
    </Badge>
  );
}

export function JobStatusBadge({ status }: { status: JobStatus }) {
  const styles: Record<JobStatus, { label: string; className: string }> = {
    scheduled: {
      label: "Scheduled",
      className: "bg-amber-50 text-amber-800 border-amber-200",
    },
    in_progress: {
      label: "In Progress",
      className: "bg-blue-50 text-blue-700 border-blue-200",
    },
    completed: {
      label: "Completed",
      className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    cancelled: {
      label: "Cancelled",
      className: "bg-slate-100 text-slate-600 border-slate-200",
    },
  };
  const cfg = styles[status];
  return (
    <Badge variant="outline" className={cfg.className}>
      {cfg.label}
    </Badge>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentSummaryStatus }) {
  const styles: Record<PaymentSummaryStatus, { label: string; className: string }> = {
    unpaid: {
      label: "Unpaid",
      className: "bg-rose-50 text-rose-700 border-rose-200",
    },
    deposit_paid: {
      label: "Deposit Paid",
      className: "bg-amber-50 text-amber-800 border-amber-200",
    },
    paid: {
      label: "Paid",
      className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    overpaid: {
      label: "Overpaid",
      className: "bg-purple-50 text-purple-700 border-purple-200",
    },
  };
  const cfg = styles[status];
  return (
    <Badge variant="outline" className={cfg.className}>
      {cfg.label}
    </Badge>
  );
}

export function formatPaymentMethodLabel(method: PaymentMethod): string {
  switch (method) {
    case "mpesa":
      return "M-Pesa";
    case "bank_transfer":
      return "Bank Transfer";
    case "cash":
      return "Cash";
    case "card":
      return "Card";
    default:
      return "Other";
  }
}
