"use client";

import React, { useState } from "react";
import { Check, Download, RotateCcw, Smartphone, Sparkles, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useWorkspace } from "@/core/store";
import {
  settingsInputSchema,
  type MpesaType,
  type WorkspaceSettings,
} from "@/core/types";

function SettingsForm({
  settings,
  onUpdate,
}: {
  settings: WorkspaceSettings;
  onUpdate: (partial: Partial<WorkspaceSettings>) => void;
}) {
  const [businessName, setBusinessName] = useState(settings.businessName);
  const [tagline, setTagline] = useState(settings.tagline);
  const [phone, setPhone] = useState(settings.phone);
  const [email, setEmail] = useState(settings.email);
  const [location, setLocation] = useState(settings.location);
  const [defaultVatPercent, setDefaultVatPercent] = useState(
    settings.defaultVatPercent
  );
  const [defaultDepositPercent, setDefaultDepositPercent] = useState(
    settings.defaultDepositPercent
  );
  const [quotePrefix, setQuotePrefix] = useState(settings.quotePrefix);
  const [defaultQuoteTerms, setDefaultQuoteTerms] = useState(
    settings.defaultQuoteTerms
  );
  const [mpesaType, setMpesaType] = useState<MpesaType>(settings.mpesaType);
  const [mpesaNumber, setMpesaNumber] = useState(settings.mpesaNumber);
  const [mpesaAccountName, setMpesaAccountName] = useState(
    settings.mpesaAccountName
  );
  const [bankDetails, setBankDetails] = useState(settings.bankDetails);
  const [savedToast, setSavedToast] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = settingsInputSchema.safeParse({
      businessName,
      tagline,
      phone,
      email,
      location,
      defaultVatPercent: Number(defaultVatPercent) || 0,
      defaultDepositPercent: Number(defaultDepositPercent) || 0,
      quotePrefix,
      jobPrefix: settings.jobPrefix,
      defaultQuoteTerms,
      mpesaType,
      mpesaNumber,
      mpesaAccountName,
      bankDetails,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check settings fields");
      return;
    }
    onUpdate(parsed.data);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  }

  function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 512 * 1024) {
      setError("Please upload a logo smaller than 500 KB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onUpdate({ logoDataUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Business Branding</CardTitle>
          <CardDescription>
            Appears on your workspace header, branded PDF quotes and client approval
            links.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-4">
            {settings.logoDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={settings.logoDataUrl}
                alt="Business logo"
                className="size-14 rounded-xl border object-cover"
              />
            ) : (
              <div className="flex size-14 items-center justify-center rounded-xl border border-dashed bg-muted text-xs font-medium text-muted-foreground">
                Logo
              </div>
            )}
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Label
                  htmlFor="logo-upload"
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-xs font-medium hover:bg-muted"
                >
                  <Upload className="size-3.5" />
                  Upload Logo
                </Label>
                <input
                  id="logo-upload"
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  className="hidden"
                  onChange={handleLogoUpload}
                />
                {settings.logoDataUrl && (
                  <Button
                    type="button"
                    size="xs"
                    variant="ghost"
                    onClick={() => onUpdate({ logoDataUrl: null })}
                  >
                    Remove
                  </Button>
                )}
              </div>
              <p className="text-[11px] text-muted-foreground">
                PNG, JPG or SVG up to 500 KB.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="s-name">Business Name</Label>
              <Input
                id="s-name"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="s-phone">Business Phone / WhatsApp</Label>
              <Input
                id="s-phone"
                placeholder="0712 345 678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="s-tagline">Short Tagline</Label>
            <Input
              id="s-tagline"
              placeholder="What your business delivers"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="s-email">Email</Label>
              <Input
                id="s-email"
                type="email"
                placeholder="hello@business.co.ke"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="s-location">Location / City</Label>
              <Input
                id="s-location"
                placeholder="Nairobi, Kenya"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Smartphone className="size-4 text-primary" />
            M-Pesa &amp; Bank Payment Instructions
          </CardTitle>
          <CardDescription>
            Automatically included on every PDF quote and WhatsApp payment reminder.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="s-mpesa-type">M-Pesa Option</Label>
              <select
                id="s-mpesa-type"
                value={mpesaType}
                onChange={(e) => setMpesaType(e.target.value as MpesaType)}
                className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
              >
                <option value="till">Buy Goods Till</option>
                <option value="paybill">Paybill Number</option>
                <option value="send_money">Send Money (Phone)</option>
                <option value="none">Hide M-Pesa</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="s-mpesa-num">
                {mpesaType === "paybill"
                  ? "Paybill Number"
                  : mpesaType === "till"
                    ? "Till Number"
                    : "M-Pesa Phone"}
              </Label>
              <Input
                id="s-mpesa-num"
                placeholder={mpesaType === "paybill" ? "e.g. 522533" : "e.g. 849201"}
                value={mpesaNumber}
                onChange={(e) => setMpesaNumber(e.target.value)}
                disabled={mpesaType === "none"}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="s-mpesa-acc">
                {mpesaType === "paybill" ? "Account Number" : "Registered Name"}
              </Label>
              <Input
                id="s-mpesa-acc"
                placeholder={
                  mpesaType === "paybill" ? "e.g. YOUR-BIZ" : "Business Name"
                }
                value={mpesaAccountName}
                onChange={(e) => setMpesaAccountName(e.target.value)}
                disabled={mpesaType === "none"}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="s-bank">Bank Transfer Details (optional)</Label>
            <Input
              id="s-bank"
              placeholder="e.g. Equity Bank — Westlands | Acc: 0123456789"
              value={bankDetails}
              onChange={(e) => setBankDetails(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">KES Quoting &amp; Tax Defaults</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="space-y-1.5">
              <Label>Currency</Label>
              <Input value="KES (KSh)" disabled />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="s-vat">Default VAT (%)</Label>
              <Input
                id="s-vat"
                type="number"
                min="0"
                max="50"
                value={defaultVatPercent}
                onChange={(e) => setDefaultVatPercent(Number(e.target.value) || 0)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="s-dep">Default Deposit (%)</Label>
              <Input
                id="s-dep"
                type="number"
                min="0"
                max="100"
                value={defaultDepositPercent}
                onChange={(e) =>
                  setDefaultDepositPercent(Number(e.target.value) || 0)
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="s-qpre">Quote Prefix</Label>
              <Input
                id="s-qpre"
                value={quotePrefix}
                onChange={(e) => setQuotePrefix(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="s-terms">Default Quotation Terms</Label>
            <Textarea
              id="s-terms"
              rows={3}
              value={defaultQuoteTerms}
              onChange={(e) => setDefaultQuoteTerms(e.target.value)}
            />
          </div>

          {error && (
            <p className="rounded-md bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </p>
          )}

          <div className="flex items-center gap-3">
            <Button type="submit">Save Settings</Button>
            {savedToast && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                <Check className="size-4" />
                Settings saved
              </span>
            )}
          </div>
        </CardContent>
      </Card>
    </form>
  );
}

export default function SettingsPage() {
  const { state, isHydrated, updateSettings, loadDemoData, resetWorkspace } =
    useWorkspace();

  if (!isHydrated) {
    return <div className="h-64 animate-pulse rounded-xl bg-muted" />;
  }

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `jobflow-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Workspace Settings</h1>
        <p className="text-sm text-muted-foreground">
          Configure your business identity, M-Pesa payment details and KES quote
          defaults.
        </p>
      </div>

      <SettingsForm
        key={`${state.settings.businessName}-${state.settings.mpesaNumber}-${state.settings.defaultVatPercent}`}
        settings={state.settings}
        onUpdate={updateSettings}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Demo Mode &amp; Local Data</CardTitle>
          <CardDescription>
            Load a sample Kenyan business for live client pitches, export a backup, or
            reset to a clean workspace.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2.5">
            <Button type="button" variant="secondary" onClick={loadDemoData}>
              <Sparkles className="size-4" />
              Load Sample Kenyan Business
            </Button>
            <Button type="button" variant="outline" onClick={handleExportJson}>
              <Download className="size-4" />
              Export Backup (JSON)
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                if (
                  window.confirm(
                    "Clear all customers, quotes, jobs and payments from this browser?"
                  )
                ) {
                  resetWorkspace();
                }
              }}
            >
              <RotateCcw className="size-4" />
              Reset Workspace
            </Button>
          </div>

          <Separator />

          <div className="text-xs leading-relaxed text-muted-foreground">
            <strong className="text-foreground">Next integration step:</strong>{" "}
            Connect Supabase Auth + PostgreSQL Row Level Security (RLS) so each client
            business gets a secure cloud login, multi-device sync, and real public
            WhatsApp approval links.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
