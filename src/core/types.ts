import { z } from "zod";

export type QuoteStatus = "draft" | "sent" | "approved" | "declined";
export type JobStatus = "scheduled" | "in_progress" | "completed" | "cancelled";
export type PaymentMethod = "mpesa" | "bank_transfer" | "cash" | "card" | "other";
export type MpesaType = "till" | "paybill" | "send_money" | "none";
export type CatalogueItemType = "service" | "product";

export interface WorkspaceSettings {
  businessName: string;
  tagline: string;
  phone: string;
  email: string;
  location: string;
  logoDataUrl: string | null;
  currencyCode: "KES";
  defaultVatPercent: number; // e.g. 0 or 16
  defaultDepositPercent: number; // e.g. 50
  quotePrefix: string; // e.g. "QT-"
  jobPrefix: string; // e.g. "JB-"
  nextQuoteNumber: number;
  nextJobNumber: number;
  defaultQuoteTerms: string;
  mpesaType: MpesaType;
  mpesaNumber: string; // Till, Paybill, or Phone number
  mpesaAccountName: string; // Account number (for Paybill) or Recipient Name
  bankDetails: string;
}

export interface Customer {
  id: string;
  name: string;
  company?: string;
  phone: string;
  email?: string;
  location?: string;
  notes?: string;
  createdAt: string;
}

export interface CatalogueItem {
  id: string;
  name: string;
  description?: string;
  type: CatalogueItemType;
  unit: string; // e.g. "item", "hour", "day", "sqm", "job"
  unitPriceCents: number; // exact integer minor units (1 KES = 100 cents)
  isActive: boolean;
  createdAt: string;
}

export interface QuoteLineItem {
  id: string;
  catalogueItemId?: string;
  description: string;
  unit: string;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
}

export interface Quote {
  id: string;
  quoteNumber: string;
  customerId: string;
  title: string;
  status: QuoteStatus;
  issueDate: string; // YYYY-MM-DD
  validUntil: string; // YYYY-MM-DD
  items: QuoteLineItem[];
  subtotalCents: number;
  discountCents: number;
  vatPercent: number;
  vatAmountCents: number;
  totalCents: number;
  depositPercent: number;
  notes?: string;
  terms?: string;
  approvedAt?: string;
  approvedByName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface JobNote {
  id: string;
  body: string;
  createdAt: string;
}

export interface Job {
  id: string;
  jobNumber: string;
  customerId: string;
  quoteId?: string;
  title: string;
  description?: string;
  location?: string;
  status: JobStatus;
  scheduledDate?: string; // YYYY-MM-DD
  agreedTotalCents: number;
  notes: JobNote[];
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  jobId: string;
  customerId: string;
  amountCents: number;
  paymentDate: string; // YYYY-MM-DD
  method: PaymentMethod;
  reference?: string; // e.g. M-Pesa transaction code
  notes?: string;
  createdAt: string;
}

export interface WorkspaceState {
  settings: WorkspaceSettings;
  customers: Customer[];
  catalogue: CatalogueItem[];
  quotes: Quote[];
  jobs: Job[];
  payments: Payment[];
}

// Validation schemas (Zod)
export const customerInputSchema = z.object({
  name: z.string().trim().min(2, "Customer name is required"),
  company: z.string().trim().optional(),
  phone: z.string().trim().min(7, "Phone number is required"),
  email: z.string().trim().email("Invalid email address").optional().or(z.literal("")),
  location: z.string().trim().optional(),
  notes: z.string().trim().optional(),
});

export const catalogueItemInputSchema = z.object({
  name: z.string().trim().min(2, "Item name is required"),
  description: z.string().trim().optional(),
  type: z.enum(["service", "product"]),
  unit: z.string().trim().min(1, "Unit is required"),
  unitPriceShillings: z.number().min(0, "Price cannot be negative"),
});

export const paymentInputSchema = z.object({
  jobId: z.string().min(1, "Select a job"),
  amountShillings: z.number().positive("Payment amount must be greater than 0"),
  paymentDate: z.string().min(1, "Payment date is required"),
  method: z.enum(["mpesa", "bank_transfer", "cash", "card", "other"]),
  reference: z.string().trim().optional(),
  notes: z.string().trim().optional(),
});

export const settingsInputSchema = z.object({
  businessName: z.string().trim().min(2, "Business name is required"),
  tagline: z.string().trim(),
  phone: z.string().trim(),
  email: z.string().trim().email("Invalid email").or(z.literal("")),
  location: z.string().trim(),
  defaultVatPercent: z.number().min(0).max(50),
  defaultDepositPercent: z.number().min(0).max(100),
  quotePrefix: z.string().trim().min(1).max(8),
  jobPrefix: z.string().trim().min(1).max(8),
  defaultQuoteTerms: z.string().trim(),
  mpesaType: z.enum(["till", "paybill", "send_money", "none"]),
  mpesaNumber: z.string().trim(),
  mpesaAccountName: z.string().trim(),
  bankDetails: z.string().trim(),
});
