"use client";

import React, { useState } from "react";
import { Package, Plus, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { formatKES } from "@/core/money";
import { useWorkspace } from "@/core/store";
import { catalogueItemInputSchema, type CatalogueItemType } from "@/core/types";

export default function CataloguePage() {
  const { state, isHydrated, addCatalogueItem, toggleCatalogueItemActive } =
    useWorkspace();
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<CatalogueItemType>("service");
  const [unit, setUnit] = useState("unit");
  const [priceShillings, setPriceShillings] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!isHydrated) {
    return <div className="h-64 animate-pulse rounded-xl bg-muted" />;
  }

  const filtered = state.catalogue.filter((item) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      item.name.toLowerCase().includes(q) ||
      (item.description?.toLowerCase().includes(q) ?? false)
    );
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = catalogueItemInputSchema.safeParse({
      name,
      description,
      type,
      unit,
      unitPriceShillings: Number(priceShillings),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check item details");
      return;
    }
    addCatalogueItem(parsed.data);
    setName("");
    setDescription("");
    setType("service");
    setUnit("unit");
    setPriceShillings("");
    setModalOpen(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Price List</h1>
          <p className="text-sm text-muted-foreground">
            Save common services and materials in KES so building quotes takes seconds.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="size-4" />
          Add Item
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search services or products..."
          className="pl-8"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {state.catalogue.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-14 text-center">
            <Package className="size-10 text-muted-foreground/50" />
            <h2 className="mt-3 text-base font-semibold">No price list items yet</h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Add your frequently quoted services, packages or materials once, then
              insert them into quotes with a single tap.
            </p>
            <Button className="mt-4" onClick={() => setModalOpen(true)}>
              <Plus className="size-4" />
              Add First Item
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
                    <TableHead>Item / Service</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Unit</TableHead>
                    <TableHead className="text-right">Unit Price</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((item) => (
                    <TableRow key={item.id} className={item.isActive ? "" : "opacity-60"}>
                      <TableCell>
                        <div className="font-medium">{item.name}</div>
                        {item.description && (
                          <div className="text-xs text-muted-foreground">
                            {item.description}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {item.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        per {item.unit}
                      </TableCell>
                      <TableCell className="text-right font-semibold tabular-nums">
                        {formatKES(item.unitPriceCents)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="xs"
                          variant="ghost"
                          onClick={() => toggleCatalogueItemActive(item.id)}
                        >
                          {item.isActive ? "Active" : "Archived"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Price List Item</DialogTitle>
            <DialogDescription>
              Changing a price here never alters previously saved quotes.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="cat-name">Item Name</Label>
              <Input
                id="cat-name"
                placeholder="e.g. Brand Design Package"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="cat-type">Type</Label>
                <select
                  id="cat-type"
                  value={type}
                  onChange={(e) => setType(e.target.value as CatalogueItemType)}
                  className="flex h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
                >
                  <option value="service">Service</option>
                  <option value="product">Product</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cat-unit">Unit</Label>
                <Input
                  id="cat-unit"
                  placeholder="job, hr, item"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cat-price">Price (KSh)</Label>
                <Input
                  id="cat-price"
                  type="number"
                  min="0"
                  step="any"
                  placeholder="15000"
                  value={priceShillings}
                  onChange={(e) => setPriceShillings(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cat-desc">Description (optional)</Label>
              <Textarea
                id="cat-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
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
              <Button type="submit">Add to Price List</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
