"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react";
import {
  createDemoWorkspaceState,
  DEFAULT_WORKSPACE_SETTINGS,
  EMPTY_WORKSPACE_STATE,
} from "@/core/demo-data";
import {
  calculateLineTotalCents,
  calculateQuoteTotals,
  shillingsToCents,
  todayIsoDate,
} from "@/core/money";
import type {
  CatalogueItem,
  CatalogueItemType,
  Customer,
  Job,
  JobStatus,
  Payment,
  PaymentMethod,
  Quote,
  QuoteLineItem,
  QuoteStatus,
  WorkspaceSettings,
  WorkspaceState,
} from "@/core/types";

const STORAGE_KEY = "jobflow_workspace_v1";

function generateId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function formatSeqNumber(prefix: string, num: number): string {
  return `${prefix}${String(num).padStart(4, "0")}`;
}

function normalizeParsedState(parsed: Partial<WorkspaceState>): WorkspaceState {
  return {
    settings: { ...DEFAULT_WORKSPACE_SETTINGS, ...(parsed.settings ?? {}) },
    customers: Array.isArray(parsed.customers) ? parsed.customers : [],
    catalogue: Array.isArray(parsed.catalogue) ? parsed.catalogue : [],
    quotes: Array.isArray(parsed.quotes) ? parsed.quotes : [],
    jobs: Array.isArray(parsed.jobs) ? parsed.jobs : [],
    payments: Array.isArray(parsed.payments) ? parsed.payments : [],
  };
}

// External browser store compatible with React 19 useSyncExternalStore & SSR.
// Starts with EMPTY_WORKSPACE_STATE until hydrateFromStorage() runs post-hydration,
// guaranteeing 100% identical server and initial client HTML (zero hydration mismatch).
let cachedState: WorkspaceState = EMPTY_WORKSPACE_STATE;
let hasHydrated = false;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function hydrateFromStorage() {
  if (hasHydrated || typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      cachedState = normalizeParsedState(JSON.parse(raw) as Partial<WorkspaceState>);
    } else {
      cachedState = EMPTY_WORKSPACE_STATE;
    }
  } catch {
    cachedState = EMPTY_WORKSPACE_STATE;
  }
  hasHydrated = true;
  notifyListeners();
}

function readClientSnapshot(): WorkspaceState {
  return cachedState;
}

function readHydratedSnapshot(): boolean {
  return hasHydrated;
}

function writeClientState(updater: (prev: WorkspaceState) => WorkspaceState): WorkspaceState {
  if (!hasHydrated) {
    hydrateFromStorage();
  }
  const next = updater(cachedState);
  cachedState = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors safely
  }
  notifyListeners();
  return next;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      hasHydrated = false;
      hydrateFromStorage();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

export interface CreateQuotePayload {
  customerId: string;
  title: string;
  issueDate: string;
  validUntil: string;
  items: {
    catalogueItemId?: string;
    description: string;
    unit: string;
    quantity: number;
    unitPriceCents: number;
  }[];
  discountCents: number;
  vatPercent: number;
  depositPercent: number;
  notes?: string;
  terms?: string;
  status?: QuoteStatus;
}

export interface CreateJobPayload {
  customerId: string;
  quoteId?: string;
  title: string;
  description?: string;
  location?: string;
  scheduledDate?: string;
  agreedTotalCents: number;
}

interface WorkspaceContextValue {
  state: WorkspaceState;
  isHydrated: boolean;
  updateSettings: (partial: Partial<WorkspaceSettings>) => void;
  addCustomer: (input: {
    name: string;
    company?: string;
    phone: string;
    email?: string;
    location?: string;
    notes?: string;
  }) => Customer;
  updateCustomer: (
    id: string,
    input: Partial<Omit<Customer, "id" | "createdAt">>
  ) => void;
  addCatalogueItem: (input: {
    name: string;
    description?: string;
    type: CatalogueItemType;
    unit: string;
    unitPriceShillings: number;
  }) => CatalogueItem;
  updateCatalogueItem: (
    id: string,
    input: Partial<Omit<CatalogueItem, "id" | "createdAt">>
  ) => void;
  toggleCatalogueItemActive: (id: string) => void;
  createQuote: (payload: CreateQuotePayload) => Quote;
  updateQuoteStatus: (id: string, status: QuoteStatus, approvedByName?: string) => void;
  approveQuoteAndCreateJob: (
    quoteId: string,
    approvedByName?: string
  ) => { quote: Quote; job: Job } | null;
  createJob: (payload: CreateJobPayload) => Job;
  updateJobStatus: (jobId: string, status: JobStatus) => void;
  updateJobSchedule: (jobId: string, scheduledDate: string, location?: string) => void;
  addJobNote: (jobId: string, body: string) => void;
  recordPayment: (input: {
    jobId: string;
    amountShillings: number;
    paymentDate: string;
    method: PaymentMethod;
    reference?: string;
    notes?: string;
  }) => Payment | null;
  loadDemoData: () => void;
  resetWorkspace: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

/**
 * Local workspace persistence provider.
 * Cleanly isolated so we can swap localStorage for Supabase Auth + PostgreSQL RLS
 * in the next milestone without rewriting UI screens.
 */
export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(
    subscribe,
    readClientSnapshot,
    () => EMPTY_WORKSPACE_STATE
  );
  const isHydrated = useSyncExternalStore(
    subscribe,
    readHydratedSnapshot,
    () => false
  );

  useEffect(() => {
    hydrateFromStorage();
  }, []);

  const updateSettings = useCallback((partial: Partial<WorkspaceSettings>) => {
    writeClientState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...partial },
    }));
  }, []);

  const addCustomer = useCallback(
    (input: {
      name: string;
      company?: string;
      phone: string;
      email?: string;
      location?: string;
      notes?: string;
    }): Customer => {
      const customer: Customer = {
        id: generateId("cust"),
        name: input.name.trim(),
        company: input.company?.trim() || undefined,
        phone: input.phone.trim(),
        email: input.email?.trim() || undefined,
        location: input.location?.trim() || undefined,
        notes: input.notes?.trim() || undefined,
        createdAt: new Date().toISOString(),
      };
      writeClientState((prev) => ({
        ...prev,
        customers: [customer, ...prev.customers],
      }));
      return customer;
    },
    []
  );

  const updateCustomer = useCallback(
    (id: string, input: Partial<Omit<Customer, "id" | "createdAt">>) => {
      writeClientState((prev) => ({
        ...prev,
        customers: prev.customers.map((c) => (c.id === id ? { ...c, ...input } : c)),
      }));
    },
    []
  );

  const addCatalogueItem = useCallback(
    (input: {
      name: string;
      description?: string;
      type: CatalogueItemType;
      unit: string;
      unitPriceShillings: number;
    }): CatalogueItem => {
      const item: CatalogueItem = {
        id: generateId("cat"),
        name: input.name.trim(),
        description: input.description?.trim() || undefined,
        type: input.type,
        unit: input.unit.trim() || "unit",
        unitPriceCents: shillingsToCents(input.unitPriceShillings),
        isActive: true,
        createdAt: new Date().toISOString(),
      };
      writeClientState((prev) => ({
        ...prev,
        catalogue: [item, ...prev.catalogue],
      }));
      return item;
    },
    []
  );

  const updateCatalogueItem = useCallback(
    (id: string, input: Partial<Omit<CatalogueItem, "id" | "createdAt">>) => {
      writeClientState((prev) => ({
        ...prev,
        catalogue: prev.catalogue.map((item) =>
          item.id === id ? { ...item, ...input } : item
        ),
      }));
    },
    []
  );

  const toggleCatalogueItemActive = useCallback((id: string) => {
    writeClientState((prev) => ({
      ...prev,
      catalogue: prev.catalogue.map((item) =>
        item.id === id ? { ...item, isActive: !item.isActive } : item
      ),
    }));
  }, []);

  const createQuote = useCallback((payload: CreateQuotePayload): Quote => {
    const now = new Date().toISOString();
    const current = readClientSnapshot();
    const lineItems: QuoteLineItem[] = payload.items.map((item) => ({
      id: generateId("qli"),
      catalogueItemId: item.catalogueItemId,
      description: item.description.trim(),
      unit: item.unit.trim() || "unit",
      quantity: item.quantity,
      unitPriceCents: item.unitPriceCents,
      lineTotalCents: calculateLineTotalCents(item.quantity, item.unitPriceCents),
    }));

    const totals = calculateQuoteTotals(
      lineItems,
      payload.discountCents,
      payload.vatPercent
    );

    const quoteNumber = formatSeqNumber(
      current.settings.quotePrefix || "QT-",
      current.settings.nextQuoteNumber
    );

    const newQuote: Quote = {
      id: generateId("qt"),
      quoteNumber,
      customerId: payload.customerId,
      title: payload.title.trim(),
      status: payload.status ?? "draft",
      issueDate: payload.issueDate || todayIsoDate(),
      validUntil: payload.validUntil,
      items: lineItems,
      subtotalCents: totals.subtotalCents,
      discountCents: totals.discountCents,
      vatPercent: payload.vatPercent,
      vatAmountCents: totals.vatAmountCents,
      totalCents: totals.totalCents,
      depositPercent: payload.depositPercent,
      notes: payload.notes?.trim() || undefined,
      terms: payload.terms?.trim() || undefined,
      createdAt: now,
      updatedAt: now,
    };

    writeClientState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        nextQuoteNumber: prev.settings.nextQuoteNumber + 1,
      },
      quotes: [newQuote, ...prev.quotes],
    }));

    return newQuote;
  }, []);

  const updateQuoteStatus = useCallback(
    (id: string, status: QuoteStatus, approvedByName?: string) => {
      const now = new Date().toISOString();
      writeClientState((prev) => ({
        ...prev,
        quotes: prev.quotes.map((q) =>
          q.id === id
            ? {
                ...q,
                status,
                approvedAt: status === "approved" ? now : q.approvedAt,
                approvedByName:
                  status === "approved" && approvedByName
                    ? approvedByName
                    : q.approvedByName,
                updatedAt: now,
              }
            : q
        ),
      }));
    },
    []
  );

  const approveQuoteAndCreateJob = useCallback(
    (quoteId: string, approvedByName?: string): { quote: Quote; job: Job } | null => {
      const current = readClientSnapshot();
      const existingQuote = current.quotes.find((q) => q.id === quoteId);
      if (!existingQuote) return null;

      const existingJob = current.jobs.find((j) => j.quoteId === quoteId);
      const now = new Date().toISOString();
      const updatedQuote: Quote = {
        ...existingQuote,
        status: "approved",
        approvedAt: existingQuote.approvedAt ?? now,
        approvedByName: approvedByName?.trim() || existingQuote.approvedByName,
        updatedAt: now,
      };

      if (existingJob) {
        writeClientState((prev) => ({
          ...prev,
          quotes: prev.quotes.map((q) => (q.id === quoteId ? updatedQuote : q)),
        }));
        return { quote: updatedQuote, job: existingJob };
      }

      const customer = current.customers.find(
        (c) => c.id === existingQuote.customerId
      );
      const jobNumber = formatSeqNumber(
        current.settings.jobPrefix || "JB-",
        current.settings.nextJobNumber
      );

      const newJob: Job = {
        id: generateId("job"),
        jobNumber,
        customerId: existingQuote.customerId,
        quoteId: existingQuote.id,
        title: existingQuote.title,
        description: existingQuote.items
          .map((item) => `${item.quantity}x ${item.description}`)
          .join(" • "),
        location: customer?.location,
        status: "scheduled",
        scheduledDate: todayIsoDate(),
        agreedTotalCents: existingQuote.totalCents,
        notes: [
          {
            id: generateId("jn"),
            body: `Job created automatically from approved quote ${existingQuote.quoteNumber}${
              approvedByName ? ` (approved by ${approvedByName})` : ""
            }.`,
            createdAt: now,
          },
        ],
        createdAt: now,
        updatedAt: now,
      };

      writeClientState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          nextJobNumber: prev.settings.nextJobNumber + 1,
        },
        quotes: prev.quotes.map((q) => (q.id === quoteId ? updatedQuote : q)),
        jobs: [newJob, ...prev.jobs],
      }));

      return { quote: updatedQuote, job: newJob };
    },
    []
  );

  const createJob = useCallback((payload: CreateJobPayload): Job => {
    const now = new Date().toISOString();
    const current = readClientSnapshot();
    const jobNumber = formatSeqNumber(
      current.settings.jobPrefix || "JB-",
      current.settings.nextJobNumber
    );
    const job: Job = {
      id: generateId("job"),
      jobNumber,
      customerId: payload.customerId,
      quoteId: payload.quoteId,
      title: payload.title.trim(),
      description: payload.description?.trim() || undefined,
      location: payload.location?.trim() || undefined,
      status: "scheduled",
      scheduledDate: payload.scheduledDate || todayIsoDate(),
      agreedTotalCents: payload.agreedTotalCents,
      notes: [],
      createdAt: now,
      updatedAt: now,
    };

    writeClientState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        nextJobNumber: prev.settings.nextJobNumber + 1,
      },
      jobs: [job, ...prev.jobs],
    }));

    return job;
  }, []);

  const updateJobStatus = useCallback((jobId: string, status: JobStatus) => {
    const now = new Date().toISOString();
    writeClientState((prev) => ({
      ...prev,
      jobs: prev.jobs.map((j) =>
        j.id === jobId
          ? {
              ...j,
              status,
              completedAt: status === "completed" ? now : j.completedAt,
              updatedAt: now,
            }
          : j
      ),
    }));
  }, []);

  const updateJobSchedule = useCallback(
    (jobId: string, scheduledDate: string, location?: string) => {
      const now = new Date().toISOString();
      writeClientState((prev) => ({
        ...prev,
        jobs: prev.jobs.map((j) =>
          j.id === jobId
            ? {
                ...j,
                scheduledDate,
                location: location !== undefined ? location : j.location,
                updatedAt: now,
              }
            : j
        ),
      }));
    },
    []
  );

  const addJobNote = useCallback((jobId: string, body: string) => {
    const trimmed = body.trim();
    if (!trimmed) return;
    const now = new Date().toISOString();
    writeClientState((prev) => ({
      ...prev,
      jobs: prev.jobs.map((j) =>
        j.id === jobId
          ? {
              ...j,
              notes: [{ id: generateId("jn"), body: trimmed, createdAt: now }, ...j.notes],
              updatedAt: now,
            }
          : j
      ),
    }));
  }, []);

  const recordPayment = useCallback(
    (input: {
      jobId: string;
      amountShillings: number;
      paymentDate: string;
      method: PaymentMethod;
      reference?: string;
      notes?: string;
    }): Payment | null => {
      const current = readClientSnapshot();
      const job = current.jobs.find((j) => j.id === input.jobId);
      if (!job) return null;

      const payment: Payment = {
        id: generateId("pay"),
        jobId: job.id,
        customerId: job.customerId,
        amountCents: shillingsToCents(input.amountShillings),
        paymentDate: input.paymentDate || todayIsoDate(),
        method: input.method,
        reference: input.reference?.trim() || undefined,
        notes: input.notes?.trim() || undefined,
        createdAt: new Date().toISOString(),
      };

      writeClientState((prev) => ({
        ...prev,
        payments: [payment, ...prev.payments],
      }));

      return payment;
    },
    []
  );

  const loadDemoData = useCallback(() => {
    writeClientState(() => createDemoWorkspaceState());
  }, []);

  const resetWorkspace = useCallback(() => {
    writeClientState(() => EMPTY_WORKSPACE_STATE);
  }, []);

  return (
    <WorkspaceContext.Provider
      value={{
        state,
        isHydrated,
        updateSettings,
        addCustomer,
        updateCustomer,
        addCatalogueItem,
        updateCatalogueItem,
        toggleCatalogueItemActive,
        createQuote,
        updateQuoteStatus,
        approveQuoteAndCreateJob,
        createJob,
        updateJobStatus,
        updateJobSchedule,
        addJobNote,
        recordPayment,
        loadDemoData,
        resetWorkspace,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used inside WorkspaceProvider");
  }
  return ctx;
}
