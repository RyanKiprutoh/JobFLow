"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Trash2, UserPlus } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  addDaysIsoDate,
  calculateDepositCents,
  calculateLineTotalCents,
  calculateQuoteTotals,
  centsToShillings,
  formatKES,
  shillingsToCents,
  todayIsoDate,
} from "@/core/money";
import { useWorkspace } from "@/core/store";
import { customerInputSchema } from "@/core/types";

interface DraftLine {
  key: string;
  catalogueItemId?: string;
  description: string;
  unit: string;
  quantity: string;
  unitPriceShillings: string;
}

function makeEmptyLine(index: number): DraftLine {
  return {
    key: `line-${index}`,
    description: "",
    unit: "unit",
    quantity: "1",
    unitPriceShillings: "",
  };
}

export default function NewQuotePage() {
  const router = useRouter();
  const { state, createQuote, addCustomer } = useWorkspace();
  const nextLineKeyRef = useRef(2);

  const [customerId, setCustomerId] = useState(state.customers[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [issueDate, setIssueDate] = useState(todayIsoDate());
  const [validUntil, setValidUntil] = useState(addDaysIsoDate(14));
  const [lines, setLines] = useState<DraftLine[]>(() => [makeEmptyLine(1)]);
  const [discountShillings, setDiscountShillings] = useState("0");
  const [vatPercent, setVatPercent] = useState<number>(
    state.settings.defaultVatPercent
  );
  const [depositPercent, setDepositPercent] = useState<number>(
    state.settings.defaultDepositPercent
  );
  const [notes, setNotes] = useState("");
  const [terms, setTerms] = useState(state.settings.defaultQuoteTerms);
  const [error, setError] = useState<string | null>(null);

  // Quick-add customer modal state
  const [custModalOpen, setCustModalOpen] = useState(false);
  const [custName, setCustName] = useState("");
  const [custCompany, setCustCompany] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [custLocation, setCustLocation] = useState("");
  const [custError, setCustError] = useState<string | null>(null);

  const activeCatalogue = state.catalogue.filter((item) => item.isActive);

  const parsedLines = lines.map((l) => ({
    ...l,
    qtyNum: Number(l.quantity) || 0,
    priceCents: shillingsToCents(Number(l.unitPriceShillings) || 0),
  }));

  const totals = calculateQuoteTotals(
    parsedLines.map((l) => ({
      quantity: l.qtyNum,
      unitPriceCents: l.priceCents,
    })),
    shillingsToCents(Number(discountShillings) || 0),
    vatPercent
  );
  const depositCents = calculateDepositCents(totals.totalCents, depositPercent);

  function updateLine(key: string, field: keyof DraftLine, value: string) {
    setLines((prev) =>
      prev.map((line) => (line.key === key ? { ...line, [field]: value } : line))
    );
  }

  function removeLine(key: string) {
    setLines((prev) => (prev.length > 1 ? prev.filter((l) => l.key !== key) : prev));
  }

  function addFromCatalogue(catId: string) {
    const item = state.catalogue.find((c) => c.id === catId);
    if (!item) return;

    const newLine: DraftLine = {
      key: `line-${nextLineKeyRef.current++}`,
      catalogueItemId: item.id,
      description: item.name,
      unit: item.unit,
      quantity: "1",
      unitPriceShillings: String(centsToShillings(item.unitPriceCents)),
    };

    setLines((prev) => {
      // Replace the initial empty placeholder row if untouched
      if (
        prev.length === 1 &&
        !prev[0].description.trim() &&
        !prev[0].unitPriceShillings.trim()
      ) {
        return [newLine];
      }
      return [...prev, newLine];
    });
  }

  function handleQuickAddCustomer(e: React.FormEvent) {
    e.preventDefault();
    setCustError(null);
    const parsed = customerInputSchema.safeParse({
      name: custName,
      company: custCompany,
      phone: custPhone,
      location: custLocation,
    });
    if (!parsed.success) {
      setCustError(parsed.error.issues[0]?.message ?? "Check customer fields");
      return;
    }
    const created = addCustomer(parsed.data);
    setCustomerId(created.id);
    setCustName("");
    setCustCompany("");
    setCustPhone("");
    setCustLocation("");
    setCustModalOpen(false);
  }

  function handleSaveQuote(status: "draft" | "sent") {
    setError(null);
    const resolvedCustomerId = customerId || state.customers[0]?.id || "";
    if (!resolvedCustomerId) {
      setError("Please select or add a customer first.");
      return;
    }
    if (!title.trim()) {
      setError("Please enter a short quote title or scope summary.");
      return;
    }

    const validItems = parsedLines.filter(
      (l) => l.description.trim().length > 0 && l.qtyNum > 0
    );
    if (validItems.length === 0) {
      setError("Add at least one line item with a description and quantity.");
      return;
    }

    const quote = createQuote({
      customerId: resolvedCustomerId,
      title,
      issueDate,
      validUntil,
      items: validItems.map((item) => ({
        catalogueItemId: item.catalogueItemId,
        description: item.description,
        unit: item.unit,
        quantity: item.qtyNum,
        unitPriceCents: item.priceCents,
      })),
      discountCents: shillingsToCents(Number(discountShillings) || 0),
      vatPercent,
      depositPercent,
      notes,
      terms,
      status,
    });

    router.push(`/quotes/${quote.id}`);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/quotes"
          className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
          aria-label="Back to quotes"
        >
          <ArrowLeft className="size-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">New Quotation</h1>
          <p className="text-sm text-muted-foreground">
            Build a branded KES quote ready to share on WhatsApp or save as PDF.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
        {/* Left: Quote Form */}
        <div className="space-y-6 lg:col-span-2">
          {/* Customer & Scope */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">1. Customer &amp; Scope</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="q-customer">Customer</Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    className="text-primary"
                    onClick={() => setCustModalOpen(true)}
                  >
                    <UserPlus className="size-3.5" />
                    Quick Add Customer
                  </Button>
                </div>

                {state.customers.length === 0 ? (
                  <div className="flex items-center justify-between rounded-lg border border-dashed p-3 text-sm">
                    <span className="text-muted-foreground">
                      No customers saved yet.
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => setCustModalOpen(true)}
                    >
                      <UserPlus className="size-3.5" />
                      Add Customer
                    </Button>
                  </div>
                ) : (
                  <select
                    id="q-customer"
                    value={customerId || state.customers[0]?.id || ""}
                    onChange={(e) => setCustomerId(e.target.value)}
                    className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    {state.customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                        {c.company ? ` — ${c.company}` : ""} ({c.phone})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="q-title">Quote Title / Work Summary</Label>
                <Input
                  id="q-title"
                  placeholder="e.g. Shopfront Signage & Branding Package"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="q-issue">Issue Date</Label>
                  <Input
                    id="q-issue"
                    type="date"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="q-valid">Valid Until</Label>
                  <Input
                    id="q-valid"
                    type="date"
                    value={validUntil}
                    onChange={(e) => setValidUntil(e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Line Items */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">2. Line Items (KSh)</CardTitle>
              <CardDescription>
                Pick from your reusable Price List or type any custom item below.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {activeCatalogue.length > 0 && (
                <div className="space-y-1.5 rounded-lg bg-muted/50 p-3">
                  <p className="text-xs font-medium text-muted-foreground">
                    Quick-add from Price List:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {activeCatalogue.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => addFromCatalogue(item.id)}
                        className="inline-flex items-center gap-1 rounded-md border bg-background px-2.5 py-1 text-xs font-medium transition-colors hover:border-primary hover:text-primary"
                      >
                        <Plus className="size-3" />
                        <span>{item.name}</span>
                        <span className="tabular-nums text-muted-foreground">
                          ({formatKES(item.unitPriceCents)})
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {lines.map((line, idx) => {
                  const rowTotal = calculateLineTotalCents(
                    Number(line.quantity) || 0,
                    shillingsToCents(Number(line.unitPriceShillings) || 0)
                  );
                  return (
                    <div
                      key={line.key}
                      className="space-y-2.5 rounded-lg border p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-muted-foreground">
                          Item #{idx + 1}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => removeLine(line.key)}
                          disabled={lines.length === 1}
                          aria-label="Remove item"
                        >
                          <Trash2 className="size-3.5 text-muted-foreground" />
                        </Button>
                      </div>

                      <Input
                        placeholder="Item or service description"
                        value={line.description}
                        onChange={(e) =>
                          updateLine(line.key, "description", e.target.value)
                        }
                      />

                      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                        <div>
                          <Label className="text-[11px] text-muted-foreground">
                            Qty
                          </Label>
                          <Input
                            type="number"
                            min="0.1"
                            step="any"
                            value={line.quantity}
                            onChange={(e) =>
                              updateLine(line.key, "quantity", e.target.value)
                            }
                          />
                        </div>
                        <div>
                          <Label className="text-[11px] text-muted-foreground">
                            Unit
                          </Label>
                          <Input
                            placeholder="unit"
                            value={line.unit}
                            onChange={(e) =>
                              updateLine(line.key, "unit", e.target.value)
                            }
                          />
                        </div>
                        <div>
                          <Label className="text-[11px] text-muted-foreground">
                            Price (KSh)
                          </Label>
                          <Input
                            type="number"
                            min="0"
                            step="any"
                            placeholder="0"
                            value={line.unitPriceShillings}
                            onChange={(e) =>
                              updateLine(
                                line.key,
                                "unitPriceShillings",
                                e.target.value
                              )
                            }
                          />
                        </div>
                        <div className="col-span-3 flex items-end justify-between border-t pt-2 sm:col-span-1 sm:flex-col sm:justify-end sm:border-t-0 sm:pt-0 sm:text-right">
                          <span className="text-[11px] text-muted-foreground">
                            Line Total
                          </span>
                          <span className="text-sm font-semibold tabular-nums">
                            {formatKES(rowTotal)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setLines((prev) => [
                    ...prev,
                    makeEmptyLine(nextLineKeyRef.current++),
                  ])
                }
              >
                <Plus className="size-3.5" />
                Add Another Line Item
              </Button>
            </CardContent>
          </Card>

          {/* Notes & Terms */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">3. Notes &amp; Terms</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="q-notes">Client Notes (optional)</Label>
                <Textarea
                  id="q-notes"
                  rows={2}
                  placeholder="e.g. Delivery within 5 working days of deposit"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="q-terms">Terms &amp; Conditions</Label>
                <Textarea
                  id="q-terms"
                  rows={3}
                  value={terms}
                  onChange={(e) => setTerms(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Sticky Summary & Tax Controls */}
        <div className="space-y-4 lg:sticky lg:top-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Totals &amp; VAT (KES)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Quick VAT Toggle */}
              <div className="space-y-1.5">
                <Label className="text-xs">VAT Rate</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={vatPercent === 0 ? "default" : "outline"}
                    onClick={() => setVatPercent(0)}
                  >
                    No VAT (0%)
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={vatPercent === 16 ? "default" : "outline"}
                    onClick={() => setVatPercent(16)}
                  >
                    Kenya VAT (16%)
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="q-discount" className="text-xs">
                    Discount (KSh)
                  </Label>
                  <Input
                    id="q-discount"
                    type="number"
                    min="0"
                    step="any"
                    value={discountShillings}
                    onChange={(e) => setDiscountShillings(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="q-deposit" className="text-xs">
                    Deposit (%)
                  </Label>
                  <Input
                    id="q-deposit"
                    type="number"
                    min="0"
                    max="100"
                    value={depositPercent}
                    onChange={(e) => setDepositPercent(Number(e.target.value) || 0)}
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="tabular-nums font-medium text-foreground">
                    {formatKES(totals.subtotalCents)}
                  </span>
                </div>
                {totals.discountCents > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount</span>
                    <span className="tabular-nums">
                      − {formatKES(totals.discountCents)}
                    </span>
                  </div>
                )}
                {vatPercent > 0 && (
                  <div className="flex justify-between text-muted-foreground">
                    <span>VAT ({vatPercent}%)</span>
                    <span className="tabular-nums font-medium text-foreground">
                      {formatKES(totals.vatAmountCents)}
                    </span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between text-base font-bold">
                  <span>Grand Total</span>
                  <span className="tabular-nums text-lg text-primary">
                    {formatKES(totals.totalCents)}
                  </span>
                </div>
                {depositPercent > 0 && depositCents > 0 && (
                  <div className="flex justify-between rounded-md bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-800">
                    <span>Deposit ({depositPercent}%)</span>
                    <span className="tabular-nums">{formatKES(depositCents)}</span>
                  </div>
                )}
              </div>

              {error && (
                <p className="rounded-md bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {error}
                </p>
              )}

              <div className="space-y-2 pt-1">
                <Button
                  type="button"
                  size="lg"
                  className="w-full"
                  onClick={() => handleSaveQuote("sent")}
                >
                  Save &amp; Ready to Send
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => handleSaveQuote("draft")}
                >
                  Save as Draft
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Inline Quick-Add Customer Dialog */}
      <Dialog open={custModalOpen} onOpenChange={setCustModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Quick Add Customer</DialogTitle>
            <DialogDescription>
              Add a new client and select them immediately for this quote.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleQuickAddCustomer} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="qc-name">Full Name</Label>
              <Input
                id="qc-name"
                placeholder="e.g. Grace Njeri"
                value={custName}
                onChange={(e) => setCustName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="qc-phone">WhatsApp / Phone Number</Label>
              <Input
                id="qc-phone"
                placeholder="e.g. 0712 345 678"
                value={custPhone}
                onChange={(e) => setCustPhone(e.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="qc-company">Company (optional)</Label>
                <Input
                  id="qc-company"
                  placeholder="Business name"
                  value={custCompany}
                  onChange={(e) => setCustCompany(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="qc-location">Location (optional)</Label>
                <Input
                  id="qc-location"
                  placeholder="e.g. Westlands, Nairobi"
                  value={custLocation}
                  onChange={(e) => setCustLocation(e.target.value)}
                />
              </div>
            </div>
            {custError && (
              <p className="rounded-md bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {custError}
              </p>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCustModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Add &amp; Select</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
