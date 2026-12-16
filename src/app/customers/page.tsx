"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MapPin, Phone, Plus, Search, Users } from "lucide-react";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { formatKES, getJobPaymentSummary } from "@/core/money";
import { useWorkspace } from "@/core/store";
import { customerInputSchema } from "@/core/types";

export default function CustomersPage() {
  const { state, isHydrated, addCustomer } = useWorkspace();
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!isHydrated) {
    return <div className="h-64 animate-pulse rounded-xl bg-muted" />;
  }

  const filtered = state.customers.filter((c) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      (c.company?.toLowerCase().includes(q) ?? false) ||
      c.phone.toLowerCase().includes(q) ||
      (c.location?.toLowerCase().includes(q) ?? false)
    );
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = customerInputSchema.safeParse({
      name,
      company,
      phone,
      email,
      location,
      notes,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check customer fields");
      return;
    }
    addCustomer(parsed.data);
    setName("");
    setCompany("");
    setPhone("");
    setEmail("");
    setLocation("");
    setNotes("");
    setModalOpen(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Customers</h1>
          <p className="text-sm text-muted-foreground">
            Your client directory with linked quotes, active jobs and unpaid balances.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="size-4" />
          Add Customer
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search name, company, phone..."
          className="pl-8"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {state.customers.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-14 text-center">
            <Users className="size-10 text-muted-foreground/50" />
            <h2 className="mt-3 text-base font-semibold">No customers added yet</h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Save customer WhatsApp numbers and locations once so creating new quotes
              takes seconds.
            </p>
            <Button className="mt-4" onClick={() => setModalOpen(true)}>
              <Plus className="size-4" />
              Add First Customer
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead className="text-right">Quotes</TableHead>
                    <TableHead className="text-right">Balance Owed</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((customer) => {
                    const quoteCount = state.quotes.filter(
                      (q) => q.customerId === customer.id
                    ).length;
                    const owedCents = state.jobs
                      .filter(
                        (j) =>
                          j.customerId === customer.id && j.status !== "cancelled"
                      )
                      .reduce(
                        (sum, j) =>
                          sum + getJobPaymentSummary(j, state.payments).balanceCents,
                        0
                      );

                    return (
                      <TableRow key={customer.id}>
                        <TableCell>
                          <div className="font-medium">{customer.name}</div>
                          {customer.company && (
                            <div className="text-xs text-muted-foreground">
                              {customer.company}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5 text-xs">
                            <Phone className="size-3 text-muted-foreground" />
                            <span>{customer.phone}</span>
                          </div>
                          {customer.location && (
                            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                              <MapPin className="size-3" />
                              <span>{customer.location}</span>
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {quoteCount}
                        </TableCell>
                        <TableCell className="text-right font-semibold tabular-nums">
                          <span
                            className={
                              owedCents > 0 ? "text-rose-700" : "text-muted-foreground"
                            }
                          >
                            {owedCents > 0 ? formatKES(owedCents) : "—"}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <Link
                            href="/quotes/new"
                            className={buttonVariants({
                              variant: "outline",
                              size: "xs",
                            })}
                          >
                            New Quote
                          </Link>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Customer</DialogTitle>
            <DialogDescription>
              Store client contact details for fast WhatsApp quoting and follow-ups.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="c-name">Full Name</Label>
              <Input
                id="c-name"
                placeholder="e.g. Wanjiku Mwangi"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="c-phone">Phone / WhatsApp</Label>
                <Input
                  id="c-phone"
                  placeholder="0712 345 678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-company">Company (optional)</Label>
                <Input
                  id="c-company"
                  placeholder="Business name"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="c-email">Email (optional)</Label>
                <Input
                  id="c-email"
                  type="email"
                  placeholder="client@company.co.ke"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-location">Location (optional)</Label>
                <Input
                  id="c-location"
                  placeholder="e.g. Kilimani, Nairobi"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="c-notes">Notes (optional)</Label>
              <Textarea
                id="c-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
            {error && (
              <p className="rounded-md bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {error}
              </p>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Save Customer</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
