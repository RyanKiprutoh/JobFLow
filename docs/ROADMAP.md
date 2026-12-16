# JobFlow — Phased Development & Commercial Roadmap

> **Document Status:** Proposed phased plan (created 2026-12-16).
> **Note:** Durations below are indicative ranges and depend on the owner's weekly time budget and customer-discovery pace. Every phase ends with an explicit **Exit Gate** so we do not invest heavily in code before validating assumptions.

---

## Overview of Phases

```text
Phase 0: Discovery & Validation   (No code)
   ▼
Phase 1: Spec, Prototype & Design (No app code)
   ▼
Phase 2: Multi-Tenant Foundation  (Core platform + RLS + Auth)
   ▼
Phase 3: Core Operational MVP     (Incremental vertical slices)
   ▼
Phase 4: Controlled Paying Pilot  (Real businesses, weekly learning)
   ▼
Phase 5: Commercial Launch & Modular Expansion (Subscriptions + add-on modules)
```

---

## Phase 0: Product Discovery & Market Validation (Target: 2–4 weeks)

**Objective:** Confirm which operational problems are painful enough that real business owners will pay to solve them — and validate how much of the workflow is shared across different business types.

### Key Activities
- Finalise target geography and discovery archetypes (see `docs/PRODUCT.md` and unresolved decisions in `docs/DECISIONS.md`).
- Prepare a concise, non-leading owner interview script focused on *real past failures* (dropped enquiries, quoting friction, uncollected balances, staff handoffs) and existing tools.
- Conduct **15–20 interviews** across 2–3 business archetypes (e.g., quote-to-delivery service businesses, B2B agencies/consultancies, small product/supply operations).
- Inspect real anonymised artefacts (spreadsheets, WhatsApp workflows, quote/invoice templates).
- Record findings honestly — separating verified demand from invalidated assumptions.

### Exit Gate (Before Moving to Phase 1)
- Clear evidence of recurring operational pain across interviewed businesses.
- Confirmed decision on initial go-to-market positioning (without locking the architecture to one vertical).
- Confirmed MVP scope adjustments (e.g., whether formal PDF Invoices or specific catalogue/attachment features are mandatory on day one).
- At least **3–5 interested business owners** willing to review prototypes and consider a pilot.

---

## Phase 1: Product Specification, Prototype & Technical Sign-Off (Target: 1–2 weeks)

**Objective:** Lock down the MVP specification, database schema, security rules and key screen flows before writing application code.

### Key Activities
- Update `docs/PRD.md`, `docs/DATABASE.md` and `docs/ARCHITECTURE.md` with insights from Phase 0 discovery.
- Record all confirmed product, role and technical decisions in `docs/DECISIONS.md`.
- Create low-fidelity wireframes or a clickable mockup of the 6 core MVP screens (see `docs/DESIGN.md`).
- Walk 3–5 prospective owners through the prototype to test whether the onboarding presets, terminology settings and daily workflow make intuitive sense.
- Secure **1–3 verbal pilot commitments** (ideally with an agreed pilot fee or structured paid trial terms).

### Exit Gate (Before Moving to Phase 2)
- Owner sign-off on MVP scope, role permissions, stack choices and database/RLS blueprint.
- Prototype walkthroughs confirm non-technical owners understand the core workflow without hand-holding.

---

## Phase 2: Application & Multi-Tenant Foundation (Target: 2–3 weeks)

**Objective:** Establish a rock-solid, secure multi-tenant foundation with automated testing before building business modules.

### Key Activities
- Initialise Next.js (App Router, strict TypeScript), Tailwind CSS, shadcn/ui, ESLint, test runner and CI checks.
- Set up isolated `development` and `production` Supabase projects and version-controlled SQL migration workflow.
- Implement Shared Platform Core:
  - Authentication (signup, login, password reset).
  - Workspaces (`organisations`, `profiles`, `organisation_memberships`, `organisation_settings`).
  - Workspace Onboarding Wizard (business profile, starter presets, initial terminology).
  - Module Registry (`organisation_modules` toggles + shared server/route guard).
  - Team invitations, role management (`owner`, `admin`, `member`) and member deactivation.
  - Configurable `workflow_stages` and `audit_logs`.
- Write and run the **automated multi-tenant RLS isolation test suite** and role-permission tests.

### Exit Gate (Before Moving to Phase 3)
- Two test organisations can sign up, configure settings/modules, invite staff and operate independently.
- Automated tests verify zero cross-tenant data access and strict role enforcement.
- CI checks (typecheck, lint, tests) pass cleanly.

---

## Phase 3: Core Operational MVP — Incremental Delivery (Target: 4–6 weeks)

**Objective:** Build and verify the core commercial-to-delivery modules one vertical slice at a time, explaining each increment clearly.

### Planned Vertical Increments
1. **Increment 3.1 — Contacts & Accounts:** Contact/company directory, search, archive and detail timeline.
2. **Increment 3.2 — Requests / Pipeline:** Mobile-fast enquiry capture, configurable stages, assignees and overdue follow-up filters.
3. **Increment 3.3 — Catalogue & Quotations:** Service/product price list, line-item quote builder with snapshot pricing, tax/discount calculations, status tracking and branded PDF export.
4. **Increment 3.4 — Work Management:** One-click conversion from approved quote to Work Item (using workspace terminology), team assignment, scheduled/due dates, progress notes, private Storage attachments and mobile "My Assigned Work" view.
5. **Increment 3.5 — Payment Tracking & Dashboard:** Payment entries (deposits/partial/final), automatic balance calculation and Today-focused Operations Dashboard.

### Exit Gate (Before Moving to Phase 4)
- End-to-end tests pass across desktop and mobile screen sizes.
- Full security and RLS review completed across every new table and storage path (see `docs/TESTING.md`).
- Production environment deployed cleanly on Vercel + Supabase Production with backups enabled.

---

## Phase 4: Controlled Paying Pilot (Target: 4–8 weeks)

**Objective:** Prove that real businesses use JobFlow weekly in live operations and are willing to pay for it.

### Key Activities
- Onboard **1–5 real pilot businesses** with hands-on support (using manual invoicing/agreements for pilot fees rather than building automated subscription billing prematurely).
- Observe real usage weekly: Are they capturing requests, sending PDF quotes, updating work items and logging payments?
- Fix usability friction and bugs rapidly.
- Evaluate feature requests rigorously against the product rule: *only build reusable capabilities that strengthen the platform for multiple organisations*.

### Exit Gate (Before Moving to Phase 5)
- At least **2–3 independent businesses** using JobFlow regularly in real operations.
- Confirmed willingness to pay recurring subscription fees.
- Clear, evidence-backed prioritisation of the next optional modules.

---

## Phase 5: Commercial Readiness & Modular Growth (Post-Pilot)

**Objective:** Transition from assisted pilot to a repeatable, self-serve B2B SaaS business.

### Planned Milestones (Prioritised by Pilot Evidence)
- **Self-serve SaaS billing & plan entitlements:** Integrate payment provider (Stripe / Paddle / regional gateway), automated plan tiers, trial expiry and billing portal.
- **Public landing site & self-serve signup funnel:** Clear positioning, interactive product walkthrough and smooth self-onboarding.
- **Bounded Custom Fields:** Admin-configured typed custom fields per entity (`custom_field_definitions` + validated `JSONB`).
- **Next Optional Modules (selected based on real customer pull):**
  - Formal Invoicing & Recurring Billing
  - Calendar & Resource Scheduling
  - External Client Portal (quote approvals & status tracking)
  - Basic Inventory / Stock Tracking
  - Rule-Based Workflow Automations & Email/Notification Triggers
  - Time & Expense Tracking / Profitability Reports
  - Human-Reviewed AI Assistants
