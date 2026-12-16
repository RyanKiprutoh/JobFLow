"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Phone,
  Play,
  Plus,
  Search,
  Send,
  Wallet,
} from "lucide-react";
import { RecordPaymentDialog } from "@/components/record-payment-dialog";
import { JobStatusBadge, PaymentStatusBadge } from "@/components/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  formatKES,
  formatShortDate,
  getJobPaymentSummary,
  shillingsToCents,
  todayIsoDate,
} from "@/core/money";
import { useWorkspace } from "@/core/store";
import type { JobStatus } from "@/core/types";
import { buildPaymentReminderMessage, buildWhatsAppUrl } from "@/core/whatsapp";
import { cn } from "@/lib/utils";

export default function JobsPage() {
  const { state, isHydrated, createJob, updateJobStatus, addJobNote } =
    useWorkspace();
  const [tab, setTab] = useState<"all" | JobStatus>("all");
  const [search, setSearch] = useState("");
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  // Payment modal
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentModalJobId, setPaymentModalJobId] = useState<string | undefined>();

  // Create standalone job modal
  const [newJobOpen, setNewJobOpen] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [scheduledDate, setScheduledDate] = useState(todayIsoDate());
  const [agreedShillings, setAgreedShillings] = useState("");
  const [description, setDescription] = useState("");
  const [jobError, setJobError] = useState<string | null>(null);

  if (!isHydrated) {
    return <div className="h-64 animate-pulse rounded-xl bg-muted" />;
  }

  const filteredJobs = state.jobs.filter((job) => {
    if (tab !== "all" && job.status !== tab) return false;
    if (!search.trim()) return true;
    const customer = state.customers.find((c) => c.id === job.customerId);
    const q = search.toLowerCase();
    return (
      job.jobNumber.toLowerCase().includes(q) ||
      job.title.toLowerCase().includes(q) ||
      (job.location?.toLowerCase().includes(q) ?? false) ||
      (customer?.name.toLowerCase().includes(q) ?? false)
    );
  });

  function handleAddNote(jobId: string) {
    const body = noteDrafts[jobId]?.trim();
    if (!body) return;
    addJobNote(jobId, body);
    setNoteDrafts((prev) => ({ ...prev, [jobId]: "" }));
  }

  function handleCreateJob(e: React.FormEvent) {
    e.preventDefault();
    setJobError(null);
    const resolvedCust = customerId || state.customers[0]?.id || "";
    if (!resolvedCust) {
      setJobError("Add a customer first in Customers or create a Quote.");
      return;
    }
    if (!title.trim()) {
      setJobError("Enter a job title.");
      return;
    }
    createJob({
      customerId: resolvedCust,
      title,
      description,
      location,
      scheduledDate,
      agreedTotalCents: shillingsToCents(Number(agreedShillings) || 0),
    });
    setTitle("");
    setDescription("");
    setLocation("");
    setAgreedShillings("");
    setNewJobOpen(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Active Jobs</h1>
          <p className="text-sm text-muted-foreground">
            Track approved work from scheduled to completed, log progress notes, and
            collect balances.
          </p>
        </div>
        <Button onClick={() => setNewJobOpen(true)}>
          <Plus className="size-4" />
          New Job
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          value={tab}
          onValueChange={(value) => setTab(value as "all" | JobStatus)}
        >
          <TabsList>
            <TabsTrigger value="all">All ({state.jobs.length})</TabsTrigger>
            <TabsTrigger value="scheduled">Scheduled</TabsTrigger>
            <TabsTrigger value="in_progress">In Progress</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search job, client or site..."
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Job Cards */}
      {state.jobs.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-14 text-center">
            <Briefcase className="size-10 text-muted-foreground/50" />
            <h2 className="mt-3 text-base font-semibold">No jobs scheduled yet</h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Approve a quotation to create a job automatically, or add a standalone
              job directly.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Link href="/quotes/new" className={buttonVariants({ variant: "default" })}>
                Create a Quote
              </Link>
              <Button variant="outline" onClick={() => setNewJobOpen(true)}>
                <Plus className="size-4" />
                Add Job Directly
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : filteredJobs.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            No jobs match this filter.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredJobs.map((job) => {
            const customer = state.customers.find((c) => c.id === job.customerId);
            const summary = getJobPaymentSummary(job, state.payments);
            const reminderUrl =
              customer && summary.balanceCents > 0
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
              <Card key={job.id}>
                <CardContent className="space-y-4 p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-muted-foreground">
                          {job.jobNumber}
                        </span>
                        <JobStatusBadge status={job.status} />
                        <PaymentStatusBadge status={summary.status} />
                      </div>
                      <h2 className="text-base font-semibold">{job.title}</h2>
                      {job.description && (
                        <p className="text-xs text-muted-foreground">
                          {job.description}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-muted-foreground">
                        <span className="font-medium text-foreground">
                          {customer?.name ?? "Unknown client"}
                          {customer?.company ? ` (${customer.company})` : ""}
                        </span>
                        {customer?.phone && (
                          <a
                            href={`tel:${customer.phone}`}
                            className="inline-flex items-center gap-1 hover:text-primary"
                          >
                            <Phone className="size-3" />
                            {customer.phone}
                          </a>
                        )}
                        {job.scheduledDate && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="size-3" />
                            {formatShortDate(job.scheduledDate)}
                          </span>
                        )}
                        {job.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="size-3" />
                            {job.location}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-start gap-2 sm:items-end">
                      <div className="text-left sm:text-right">
                        <p className="text-sm font-bold tabular-nums">
                          {formatKES(summary.agreedTotalCents)}
                        </p>
                        <p className="text-xs tabular-nums text-muted-foreground">
                          Paid {formatKES(summary.paidCents)} •{" "}
                          <span
                            className={
                              summary.balanceCents > 0
                                ? "font-semibold text-rose-700"
                                : "font-semibold text-emerald-700"
                            }
                          >
                            {summary.balanceCents > 0
                              ? `Bal ${formatKES(summary.balanceCents)}`
                              : "Settled"}
                          </span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {job.status === "scheduled" && (
                          <Button
                            size="xs"
                            variant="outline"
                            onClick={() => updateJobStatus(job.id, "in_progress")}
                          >
                            <Play className="size-3" />
                            Start Job
                          </Button>
                        )}
                        {(job.status === "scheduled" ||
                          job.status === "in_progress") && (
                          <Button
                            size="xs"
                            variant="outline"
                            className="border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                            onClick={() => updateJobStatus(job.id, "completed")}
                          >
                            <CheckCircle2 className="size-3" />
                            Mark Done
                          </Button>
                        )}
                        {summary.balanceCents > 0 && (
                          <>
                            <Button
                              size="xs"
                              onClick={() => {
                                setPaymentModalJobId(job.id);
                                setPaymentModalOpen(true);
                              }}
                            >
                              <Wallet className="size-3" />
                              Record Pay
                            </Button>
                            {reminderUrl && (
                              <a
                                href={reminderUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={cn(
                                  buttonVariants({ variant: "outline", size: "xs" }),
                                  "text-emerald-700 hover:text-emerald-800"
                                )}
                              >
                                <MessageCircle className="size-3" />
                                Remind
                              </a>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Notes Section */}
                  <div className="space-y-2 border-t pt-3">
                    {job.notes.length > 0 && (
                      <div className="space-y-1.5">
                        {job.notes.slice(0, 3).map((note) => (
                          <div
                            key={note.id}
                            className="flex items-baseline justify-between gap-3 rounded-md bg-muted/50 px-3 py-1.5 text-xs"
                          >
                            <span className="text-foreground">{note.body}</span>
                            <span className="shrink-0 text-[11px] text-muted-foreground">
                              {formatShortDate(note.createdAt)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleAddNote(job.id);
                      }}
                      className="flex gap-2"
                    >
                      <Input
                        placeholder="Add progress update or site note..."
                        className="h-8 text-xs"
                        value={noteDrafts[job.id] ?? ""}
                        onChange={(e) =>
                          setNoteDrafts((prev) => ({
                            ...prev,
                            [job.id]: e.target.value,
                          }))
                        }
                      />
                      <Button type="submit" size="sm" variant="secondary">
                        <Send className="size-3" />
                        Log
                      </Button>
                    </form>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Standalone Job Dialog */}
      <Dialog open={newJobOpen} onOpenChange={setNewJobOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create Job</DialogTitle>
            <DialogDescription>
              Log a job directly without a prior quote.
            </DialogDescription>
          </DialogHeader>
          {state.customers.length === 0 ? (
            <div className="space-y-3 py-4 text-center text-sm text-muted-foreground">
              <p>Add a customer first before creating a standalone job.</p>
              <Link
                href="/customers"
                className={buttonVariants({ variant: "default", size: "sm" })}
              >
                Go to Customers
              </Link>
            </div>
          ) : (
            <form onSubmit={handleCreateJob} className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="nj-cust">Customer</Label>
                <select
                  id="nj-cust"
                  value={customerId || state.customers[0]?.id || ""}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  {state.customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.phone})
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="nj-title">Job Title</Label>
                <Input
                  id="nj-title"
                  placeholder="e.g. Reception Wall Branding"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="nj-total">Agreed Price (KSh)</Label>
                  <Input
                    id="nj-total"
                    type="number"
                    min="0"
                    placeholder="e.g. 25000"
                    value={agreedShillings}
                    onChange={(e) => setAgreedShillings(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="nj-date">Scheduled Date</Label>
                  <Input
                    id="nj-date"
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="nj-loc">Site / Delivery Location</Label>
                <Input
                  id="nj-loc"
                  placeholder="e.g. Kilimani, Nairobi"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="nj-desc">Scope Notes (optional)</Label>
                <Textarea
                  id="nj-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              {jobError && (
                <p className="rounded-md bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {jobError}
                </p>
              )}
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setNewJobOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Create Job</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <RecordPaymentDialog
        open={paymentModalOpen}
        onOpenChange={setPaymentModalOpen}
        defaultJobId={paymentModalJobId}
      />
    </div>
  );
}
