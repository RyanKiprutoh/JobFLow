# JobFlow — Project Brief

> **Document Status:** Authoritative high-level project overview (reset and aligned on 2026-12-16).
> **Stage:** Product definition, validation planning and architecture design. No application code has been written.

---

## 1. Project Overview

**JobFlow** is a planned multi-tenant, web-based business operations platform (SaaS) designed to help small and medium-sized businesses (SMBs) run their day-to-day commercial and operational workflows from a single, configurable workspace.

Many growing businesses operate across disconnected tools — WhatsApp chats, spreadsheets, email threads, paper notebooks and ad-hoc documents — which leads to lost enquiries, slow or inconsistent quoting, poor visibility into active work, unclear team accountability and uncollected payments.

JobFlow's long-term ambition is to provide **one reusable software product and codebase** that independent businesses can sign up for, configure to match their operations, invite their staff to, and scale through optional modules — without requiring custom software development for each customer.

---

## 2. Commercial Objective

Build a commercially viable, repeatable B2B SaaS product capable of acquiring paying customers and generating recurring subscription revenue.

Core commercial goals:
- Deliver a reusable, configurable software product — **not** a bespoke software agency where each customer gets custom code.
- Validate real business demand through customer discovery before investing heavily in full-scale development.
- Acquire initial paying pilot businesses to prove operational value and willingness to pay.
- Support multiple independent organisations securely from one shared platform.
- Expand modular capabilities and pricing tiers based on verified customer demand.

---

## 3. Intended Users & Market Scope

### Confirmed Direction
JobFlow is **not** locked to a single trade or vertical industry. Earlier brainstorming referenced specific service trades (such as solar, CCTV, plumbing, electrical and HVAC); those are **unconfirmed examples only**, not chosen target markets.

JobFlow is being explored as an **industry-agnostic, modular operations platform** aimed primarily at small and medium-sized businesses (typically 2 to 50 staff — *unvalidated hypothesis*) that manage:
- Customers or client accounts.
- Incoming enquiries, requests or sales opportunities.
- Quotations, proposals or orders.
- Trackable work delivery (jobs, projects, engagements or fulfilment tasks).
- Team assignments, schedules and permissions.
- Billing and payment tracking.

### Honest Scope Boundary
While the vision is broad across industries, JobFlow is **not** trying to replace every specialist vertical system on day one. Businesses whose primary operational need is high-volume retail/restaurant Point of Sale (POS), heavy manufacturing MRP, full double-entry statutory accounting, or regulated clinical records (EHR) are outside the realistic initial scope.

### Market Entry (Unresolved Decision)
Although the product architecture is designed to remain reusable across industries, **go-to-market validation** still needs a practical starting focus so we can test demand with real owners. Potential starting archetypes and discovery plans are outlined in `docs/PRODUCT.md` and `docs/ROADMAP.md`. No initial segment has been confirmed yet.

---

## 4. Intended Customer Experience

The target self-service and assisted-onboarding journey is:

1. **Discover:** A business discovers JobFlow and understands what operational problems it solves.
2. **Sign Up:** The business owner creates an account.
3. **Create Workspace:** The owner creates an isolated organisation workspace with basic business details (name, branding, currency, tax preferences).
4. **Configure:** The owner selects relevant modules and adjusts simple settings (such as terminology labels, workflow stages and reusable service/product catalogue items) without needing technical skills.
5. **Add Team:** The owner invites employees and assigns role-based permissions.
6. **Operate:** The team runs daily operations (managing contacts, requests, quotes, work items and payments) from desktop or mobile.
7. **Subscribe:** The business selects an appropriate subscription tier as its usage, team size or module needs grow.

*(Note: During the earliest pilot phase, onboarding and billing may be assisted manually before self-serve billing automation is built. See `docs/ROADMAP.md`.)*

---

## 5. Platform Structure (Proposed)

Rather than building a rigid single-workflow tool or an overly complex blank-canvas ERP, JobFlow is proposed as a **Shared Core + Optional Modules** platform:

- **Shared Platform Core (every organisation):** Authentication, isolated workspaces, team accounts and role-based permissions, business branding/settings, module management, controlled terminology configuration, file storage and activity logging.
- **Initial Core Operational Modules (proposed MVP):**
  - **Contacts & Accounts** (customer records and history)
  - **Requests / Pipeline** (incoming enquiries, follow-ups and statuses)
  - **Catalogue** (reusable products and/or services)
  - **Quotations** (line-item quotes, totals, branded PDF output and status tracking)
  - **Work Management** (approved work items — configurable as Jobs, Projects or Orders — with assignees, dates, notes and statuses)
  - **Payment Tracking** (payment entries, balances due and payment status)
  - **Dashboard** (actionable operational overview)
- **Future Optional Modules (post-MVP, activated per workspace/tier):** Calendar & resource scheduling, formal invoicing & recurring billing, client portal, basic inventory tracking, workflow automations, time/expense tracking, advanced reporting and human-reviewed AI helpers.

All module boundaries and MVP inclusions are **proposals** subject to owner review and customer validation.

---

## 6. Product Philosophy

JobFlow should be:
- **Accessible to non-technical owners:** Configurable through guided setup and clear toggles — not developer scripts or complex database builders.
- **Mobile-friendly and responsive:** Usable from both office computers and staff smartphones.
- **Modular by design:** Businesses turn on what they need without being overwhelmed by unused ERP menus.
- **Multi-tenant and secure from day one:** Complete organisation-level data isolation enforced at both server and database layers.
- **Commercially pragmatic:** Prioritise features businesses actually pay for over impressive but unused technical complexity.
- **Maintainable:** Built incrementally with clean, readable TypeScript so the project owner understands the system as it grows.

---

## 7. Business Model (Unvalidated Hypotheses)

The intended revenue model is **recurring SaaS subscriptions**, potentially supported by:
- Tiered workspace plans (based on modules enabled, team size or usage limits).
- Optional paid add-on modules for specialised capabilities.
- Optional one-off assisted onboarding or data-migration packages for businesses that want hands-on setup.

**No pricing has been validated.** All pricing models and tiers are hypotheses to be tested during customer discovery.

---

## 8. Proposed Technology Stack (Under Review)

The proposed stack is:
- **Frontend & Full-Stack Framework:** Next.js (App Router), React, TypeScript
- **Styling & UI:** Tailwind CSS, shadcn/ui
- **Database, Auth & File Storage:** Supabase (PostgreSQL with Row Level Security, Supabase Auth, Supabase Storage)
- **Hosting & Version Control:** Vercel, Git and GitHub

A full technical evaluation, including trade-offs and recommended supporting tools (such as transactional email, PDF generation, and future billing/background job tooling), is documented in `docs/ARCHITECTURE.md`.

---

## 9. Security & Multi-Tenancy Principles

Security is a foundational requirement, not an afterthought:
- Every business operates inside an isolated organisation workspace.
- Every business-owned database record is tied to an organisation (`organisation_id`).
- PostgreSQL **Row Level Security (RLS)** enforces tenant data isolation at the database level.
- Authentication and role-based authorisation are enforced on the server and database — never merely hidden in the UI.
- Secrets and admin/service-role credentials are never exposed in client-side code or committed to Git.

---

## 10. AI Functionality Policy

AI is **not** required for the initial MVP. Future optional AI features (such as summarising notes, drafting quote descriptions or highlighting overdue follow-ups) may be explored after the core operational platform proves value. Any future AI output affecting customers, quotes or financial records must require explicit human review before being sent or saved.

---

## 11. Development & Governance Principles

- **Validate before building heavily:** Run customer discovery and review architecture/schema designs before committing to large code builds.
- **Build incrementally:** Deliver small, reviewable vertical slices rather than generating an entire application at once.
- **Owner comprehension matters:** The owner has an IT background and is actively learning full-stack product engineering. Significant architectural and code changes must be explained clearly in plain language.
- **Keep documentation truthful:** Clearly distinguish confirmed decisions, proposals, assumptions and open questions. Update `docs/DECISIONS.md` whenever key choices are made.

---

## 12. Definition of Success

JobFlow succeeds when:
- Independent businesses can sign up, configure their workspace and use it in real daily operations.
- It demonstrably reduces operational chaos and saves time or protects revenue.
- Real businesses willingly pay recurring subscriptions for it.
- Multiple organisations run safely on one codebase with verified data isolation.
- The owner understands, governs and can sustainably evolve the product.
