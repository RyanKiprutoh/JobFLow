# JobFlow — Decisions Log (ADRs & Open Questions)

> **Document Status:** Living decision register (reset and initialised on 2026-12-16).
> **Rule:** Every significant product, commercial or technical decision must be recorded here with its exact status: **Confirmed (Owner-Approved)**, **Proposed (Awaiting Approval)**, or **Unresolved Question**. Never treat a proposal as confirmed until the owner explicitly approves it.

---

## 1. Confirmed Decisions (Owner-Approved)

| ID | Date | Decision | Context & Rationale |
| :--- | :--- | :--- | :--- |
| **DEC-001** | 2026-12-16 | **Commercial SaaS objective (not custom agency work)** | JobFlow is a real business project intended to build one reusable, multi-tenant software product generating recurring subscription revenue — not bespoke codebases for each client. |
| **DEC-002** | 2026-12-16 | **Broad, configurable, industry-agnostic product ambition** | Earlier trade examples (CCTV, solar, plumbing, electrical, HVAC) were brainstorming examples only and are **not** confirmed target verticals. JobFlow is being planned as a configurable, modular platform serving multiple types of businesses through independent workspaces. |
| **DEC-003** | 2026-12-16 | **Documentation-first & validation before coding** | No application code, Next.js initialisation, package installation, database tables or cloud provisioning will occur until the product definition, validation plan and core architecture decisions are reviewed and approved. |
| **DEC-004** | 2026-12-16 | **Security & multi-tenancy as foundational requirements** | Organisation-level data isolation (PostgreSQL Row Level Security), server-side authorisation and strict secret hygiene are mandatory from the start, never added after launch. |
| **DEC-005** | 2026-12-16 | **AI deferred out of initial core release** | AI capabilities are not required for MVP. Any future AI feature affecting customer communications, quotes or financial data must require human review. |
| **DEC-006** | 2026-12-16 | **Incremental, understandable development** | Development will proceed in small, reviewable vertical slices with clear plain-language explanations so the project owner understands, governs and can sustainably evolve the system. |
| **DEC-007** | 2026-12-16 | **Focused MVP Pivot (Option 1): 60-Second Quote, WhatsApp Client Approval, Active Jobs & Balance Tracker** | Owner approved pivoting v1 away from a heavy multi-module ERP into a sharp, reusable, industry-agnostic workflow ("Create branded quote in 60s → Send PDF/approval link on WhatsApp → Auto-convert to Active Job → Track deposits & unpaid balances") designed to reach initial paying customers faster via Setup + Monthly Hosting. |
| **DEC-008** | 2026-12-16 | **Primary Launch Market & Currency: Kenya (`KES` / `KSh`)** | Owner confirmed starting with Kenyan Shillings (`KES`) for Kenyan small and medium-sized businesses, including native support for `0% / 16%` VAT toggles, M-Pesa Paybill/Till/Send Money instructions, M-Pesa receipt codes, and Kenyan WhatsApp (`+254`) messaging links. |
| **DEC-009** | 2026-12-16 | **Root-Level Next.js 16 + Tailwind v4 + shadcn/ui Foundation Confirmed** | Installed Next.js `16.5.2`, React `19.3.1`, TypeScript (strict), Tailwind CSS `4.3.3`, shadcn/ui (`base-nova` / `@base-ui/react`) and Zod directly in the repository root while preserving all documentation without nested duplicate folders. |

---

## 2. Proposed Decisions (Awaiting Owner Review & Approval)

These are well-reasoned architectural and strategic recommendations documented across `docs/`. **None of these are final until approved by the owner.**

| ID | Area | Proposal | Alternatives Considered | Key Trade-Off |
| :--- | :--- | :--- | :--- | :--- |
| **PROP-001** | Product Scope | Position JobFlow around **client-to-delivery business operations** (Contacts → Requests → Quotations → Work Management → Payment Tracking) via a **Shared Core + Optional Modules** model, deliberately excluding retail/restaurant POS, full double-entry accounting and heavy manufacturing. | Building a full ERP (like Odoo/ERPNext) or a blank-canvas no-code builder (like Airtable/monday.com). | Keeps the product broad across many industries while staying realistic to build, sell and maintain with a lean team. |
| **PROP-002** | Configurability | Implement **guided non-technical configurability** in MVP via Starter Presets, toggleable modules, safe terminology labels and configurable workflow stages; defer **bounded custom fields** (`JSONB` + definitions) to post-MVP. | Building full custom fields and drag-and-drop quote template editors in v1. | Dramatically lowers MVP complexity and risk while still giving owners meaningful workspace customisation. |
| **PROP-003** | MVP Module Set | Include Shared Core + 7 tightly connected MVP modules: `dashboard`, `contacts`, `requests`, `catalogue`, `quotations` (with branded PDF), `work`, and `payments`. Defer Client Portal, Calendar UI, Inventory, Automations and self-serve SaaS billing to post-pilot. | Launching with fewer modules (e.g., CRM only) or more modules (including portal + invoicing + billing). | Delivers a complete revenue-protecting loop without turning v1 into a year-long build. |
| **PROP-004** | Technology Stack | Confirm **Next.js (App Router), React, TypeScript, Tailwind CSS, shadcn/ui, Supabase (PostgreSQL/Auth/Storage), Vercel and GitHub**, plus **Zod** (validation), **Supabase CLI SQL migrations + generated types**, **`@react-pdf/renderer`** (PDFs) and **Resend/Postmark** (production transactional email). | Separate Node/Python backend, Prisma/Drizzle ORM, AWS/Render hosting, Puppeteer PDFs. | Lowest DevOps friction, strong PostgreSQL RLS support and predictable early hosting cost (~USD 45/month combined Pro tiers when live). |
| **PROP-005** | Architecture Style | Build as a **Modular Monolith** (`src/core` + `src/modules/<module>`) with a single shared database and `organisation_id` + PostgreSQL RLS isolation. | Microservices or separate database per customer. | Far simpler to deploy, migrate and debug while maintaining strict tenant isolation and clean module boundaries. |
| **PROP-006** | Initial Roles | Start with **3 built-in roles**: `Owner`, `Admin`, `Member` (with custom role builders deferred to post-MVP). | Granular custom RBAC matrix builder in v1. | Covers ~90% of SMB needs cleanly and keeps RLS policies auditable and secure. |
| **PROP-007** | Market Entry / Discovery | Keep product architecture industry-agnostic, but run **structured discovery interviews across 2–3 operational archetypes** (Quote-to-Delivery Services, B2B Agencies/Consultancies, Small Product/Supply Operations) before coding. | Interviewing random businesses with no focus, OR locking the entire product to one single trade immediately. | Generates focused, actionable validation insights without abandoning the broad platform vision. |
| **PROP-008** | Commercial Pricing Structure | Test a **Workspace Tier + Included Seats** subscription hypothesis (e.g., Starter / Growth / Business tiers with seat & module limits) rather than strict per-seat pricing from user #1; handle initial pilot billing manually before integrating a billing gateway. | Pure per-user pricing (like monday.com/Odoo) or building Stripe/local billing before having paying users. | Avoids per-seat friction that causes small teams to share logins; saves weeks of early billing code until demand is verified. |
| **PROP-009** | Money Storage Type | Store monetary amounts in PostgreSQL as `numeric(12, 2)` (paired with workspace currency code) and perform exact server-side arithmetic. | Storing integer minor units (`bigint` cents). | `numeric(12, 2)` is exact in PostgreSQL, avoids floating-point bugs and is easier to inspect directly in queries; integer minor units remain a clean alternative if strict payment-gateway alignment is preferred. |

---

## 3. Unresolved Questions Requiring Owner Input

These open questions materially affect discovery, UX, database schema and commercial planning:

1. **Target Geography & Currency Context:** Which country or region will we target for initial discovery and early customers? *(Determines local currency, tax/VAT norms, common payment methods like mobile money vs. bank transfer vs. card, and realistic subscription price ranges.)*
2. **Existing Network for Discovery Interviews:** Which types of business owners do you currently have warm access to (or can realistically reach within 1–2 weeks) for honest discovery conversations?
3. **Formal PDF Invoices in MVP:** In your target market, is recording payments against an approved Quotation/Work Item sufficient for MVP, or do customers legally/operationally expect a separate formal **Invoice** PDF document right away? *(Can be answered now or explicitly tested in discovery interviews.)*
4. **Member / Staff Financial Visibility:** By default in MVP, should `Member` role users be prevented from viewing quotation totals and payment balances (seeing only assigned work scope, contact details and schedules), or should they see prices?
5. **External Quote Approval (MVP vs. Post-MVP):** Are you comfortable keeping MVP quote approvals internal (business sends PDF via WhatsApp/email and staff clicks "Mark Approved"), deferring public customer-approval links/portals until post-MVP?
6. **Self-Serve Signup vs. Assisted Pilot Onboarding:** For the very first release (Phase 4 Pilot), should signup be publicly open to anyone or invite-only/assisted while we learn from the first 1–5 businesses?
7. **Weekly Time Availability:** Roughly how many hours per week can you dedicate to customer discovery, reviewing documentation and participating in incremental development?
8. **Optional Extra Documentation:** Once Phase 0 discovery interviews begin, should we add a dedicated `docs/DISCOVERY.md` file to store the interview guide and anonymised notes, or keep discovery summaries inside `docs/PRODUCT.md`?

---

## 4. Decision Record Rules

When a proposed decision or open question is resolved:
1. Move or record it under **Section 1 (Confirmed Decisions)** with the approval date and rationale.
2. Update any impacted documents (`docs/PRODUCT.md`, `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/DATABASE.md`, `docs/ROADMAP.md`) so the documentation stays 100% consistent.
3. Never silently reverse a confirmed decision without noting the superseding decision here.
