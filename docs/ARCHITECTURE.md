# JobFlow — System Architecture

> **Document Status:** Updated with actual implemented application foundation (2026-12-16).
> **Current State:** Next.js 16 + TypeScript + Tailwind CSS v4 + shadcn/ui application foundation is installed and verified locally with a clean browser-backed workspace store (`src/core/store.tsx`). Supabase Auth, PostgreSQL tables, RLS policies and Vercel deployment are **not** connected yet and are the next integration milestone.

---

## 0. Actual Installed Foundation (Verified 2026-12-16)

### Installed Technologies & Versions
- **Framework:** `next@16.5.2` (App Router, Turbopack, Cache Components)
- **UI Library:** `react@19.3.1`, `react-dom@19.3.1`
- **Language:** `typescript@^5` (`strict: true`, path alias `@/*` → `./src/*`)
- **Styling:** `tailwindcss@4.3.3`, `@tailwindcss/turbopack@4.3.3`, `tw-animate-css@^1.5.0`
- **Component System:** `shadcn@4.24.1` (`base-nova` style backed by `@base-ui/react@^1.9.0`), `class-variance-authority`, `lucide-react@^1.93.0`
- **Validation:** `zod@^4.6.7`
- **Linting:** `eslint@^10`, `eslint-config-next@16.5.2`

### Actual Repository Structure
```text
JobFLow/
├── docs/                                # Architecture, product, DB, testing & decision docs
├── src/
│   ├── app/                             # Next.js App Router pages & layouts
│   │   ├── globals.css                  # Tailwind v4 tokens, emerald/slate theme & @media print PDF rules
│   │   ├── layout.tsx                   # Root layout, Geist fonts, WorkspaceProvider & Suspense AppShell
│   │   ├── page.tsx                     # Overview Dashboard (KES KPIs, unpaid balances, recent quotes/jobs)
│   │   ├── quotes/
│   │   │   ├── page.tsx                 # Quotes list, status tabs, search & WhatsApp/approval actions
│   │   │   ├── new/page.tsx             # 60-second Quote Builder (Price List picker, 0%/16% VAT, inline customer add)
│   │   │   └── [id]/page.tsx            # Branded Quote detail, Print/Save PDF, WhatsApp & client link controls
│   │   ├── q/[id]/page.tsx              # Standalone mobile-first Client Quote & 1-tap Approval page
│   │   ├── jobs/page.tsx                # Active Jobs board, status updates, job notes & balance actions
│   │   ├── payments/page.tsx            # "Who Owes Me Money?" ledger, M-Pesa recording & WhatsApp reminders
│   │   ├── customers/page.tsx           # Searchable customer directory with owed balances
│   │   ├── catalogue/page.tsx           # Reusable KES Price List (services & products)
│   │   └── settings/page.tsx            # Business branding, logo upload, M-Pesa Till/Paybill, VAT & demo mode
│   ├── components/
│   │   ├── layout/app-shell.tsx         # Responsive desktop sidebar + mobile header/bottom nav
│   │   ├── branded-quote-sheet.tsx      # Printable A4 branded KES quotation sheet with M-Pesa box
│   │   ├── record-payment-dialog.tsx    # Reusable M-Pesa/Bank/Cash payment modal
│   │   ├── status-badge.tsx             # Consistent semantic badges for Quote/Job/Payment states
│   │   └── ui/                          # Curated shadcn/ui components (12 files)
│   ├── core/
│   │   ├── types.ts                     # Strict TypeScript models & Zod validation schemas
│   │   ├── money.ts                     # Exact integer-cent KES arithmetic & date/balance helpers
│   │   ├── whatsapp.ts                  # Kenyan phone normalisation (254...) & wa.me quote/reminder builders
│   │   ├── demo-data.ts                 # Default empty workspace + optional 1-click Kenyan demo dataset
│   │   └── store.tsx                    # React 19 useSyncExternalStore browser persistence layer
│   └── lib/
│       └── utils.ts                     # shadcn utility helper
├── components.json                      # Official shadcn/ui CLI configuration
├── next.config.ts                       # Next.js 16 + Turbopack + Tailwind config
├── tsconfig.json                        # Strict TypeScript compiler settings
└── package.json                         # Scripts: dev, build, start, lint, typecheck
```

### Safe Path to Supabase Integration (Next Milestone)
Because all UI screens interact cleanly through `src/core/store.tsx` and validated `src/core/types.ts` contracts, connecting Supabase next requires four structured steps (none executed yet):
1. **Create a Supabase project** (owner creates account/project and supplies `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in gitignored `.env.local`).
2. **Install `@supabase/supabase-js` and `@supabase/ssr`** and create typed server/browser clients under `src/core/supabase/`.
3. **Apply versioned SQL migrations** for `organisations`, `organisation_memberships`, `customers`, `catalogue_items`, `quotations`, `quotation_items`, `jobs`, `job_notes`, and `payments` — with PostgreSQL **Row Level Security (RLS)** enabled on every table plus a secure token-scoped read/approve policy for `/q/[id]` client approval links.
4. **Replace `localStorage` mutations with authenticated Next.js Server Actions** and verify with automated multi-tenant isolation tests before deploying to Vercel.

---

## 1. Architectural Philosophy

JobFlow should be built as a **Modular Monolith** — a single Next.js codebase organised internally into clean, independent feature modules (`core`, `contacts`, `requests`, `catalogue`, `quotations`, `work`, `payments`, `dashboard`), backed by a single multi-tenant PostgreSQL database on Supabase.

### Why a Modular Monolith (and Not Microservices)?
- **Simpler to build and understand:** One repository, one deployment pipeline, one database, and shared TypeScript types across frontend and backend.
- **Still modular:** Each business capability lives in its own folder with clear boundaries and can be enabled or disabled per organisation via database-backed module flags.
- **Lower operating cost and maintenance burden:** Microservices add network latency, distributed debugging and extra hosting costs that slow down a lean commercial team without providing real benefit at early SaaS scale.

---

## 2. Evaluation of the Proposed Technology Stack

The previously proposed stack was **Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Supabase (PostgreSQL, Auth, Storage), Vercel and GitHub**.

Below is an honest evaluation of how well this stack fits JobFlow's **corrected modular, configurable, multi-tenant vision**.

### Evaluation Matrix

| Criterion | Assessment | Explanation & Trade-Offs |
| :--- | :--- | :--- |
| **Multi-Tenancy** | **Strong** | PostgreSQL natively supports shared-schema multi-tenancy with Row Level Security (RLS). Every tenant shares one codebase and database while remaining logically isolated. |
| **Data Isolation** | **Very Strong (when properly tested)** | Supabase ties user login sessions (JWTs) directly into PostgreSQL RLS policies. Isolation is enforced by the database engine itself, not only by application code. *Risk:* Writing careless RLS policies or misusing the admin `service_role` key can break isolation — strict testing is mandatory. |
| **Modular Architecture** | **Strong** | Next.js App Router + TypeScript makes it straightforward to structure code by module (`src/modules/...`) and gate routes, UI menus and server actions against each organisation's active modules. |
| **Configurable Functionality** | **Good (with discipline)** | Standard relational columns handle core data cleanly, while PostgreSQL's `JSONB` column type lets us store flexible workspace settings, terminology labels and (later) bounded custom fields without fragile database hacks. |
| **Scalability** | **Strong for SMB SaaS** | PostgreSQL comfortably handles hundreds to thousands of small-business tenants when indexed properly on `organisation_id`. Vercel scales frontend/server traffic automatically. *Watch-out:* Heavy background workflows or long-running exports should not run inside short-lived serverless functions. |
| **Security** | **Strong** | Supabase Auth eliminates writing custom password hashing and session management. Next.js Server Components/Actions keep secrets strictly on the server. |
| **Development Complexity** | **Manageable for a learning owner** | One language (TypeScript) across the entire app, clear conventions, strong community docs and minimal DevOps. *Watch-out:* Next.js App Router's distinction between Server Components and Client Components takes a little practice to master, so we will keep patterns simple and consistent. |
| **Hosting & Operating Costs** | **Very attractive early** | Free tiers work for initial development/staging. For production, **Supabase Pro** starts at **USD 25/month** (includes 8 GB database, 100,000 monthly active auth users, 100 GB storage, 250 GB egress, daily backups) and **Vercel Pro** starts at **USD 20/month per deploying seat** (includes 1 TB data transfer and USD 20 usage credits) *(verified via supabase.com & vercel.com pricing documentation)*. |

### Verdict on the Core Stack
**Keep the proposed stack.** It is one of the highest-leverage, lowest-overhead production stacks available for a multi-tenant SMB SaaS.

### Recommended Supporting Additions (Gaps in Original Stack)
The original stack list did not mention several tools a real commercial SaaS needs:

| Need | Recommended Tool (Proposal) | Why Needed & Trade-Off |
| :--- | :--- | :--- |
| **Input Validation** | **Zod** | Validates every form and server payload cleanly in TypeScript before touching the database. Minimal overhead. |
| **Database Migrations & Types** | **Supabase CLI SQL migrations + auto-generated TypeScript types** | Keeps all schema and RLS changes version-controlled in Git instead of manual dashboard clicks. *Alternative considered:* Prisma or Drizzle ORM. Starting with Supabase CLI + generated types keeps the stack smaller and ensures RLS stays first-class; Drizzle can be reconsidered later if complex server queries demand it. |
| **PDF Generation** | **`@react-pdf/renderer`** (server-side route) | Generates crisp branded quotation PDFs cleanly inside Vercel serverless functions without running heavy headless Chrome/Puppeteer browsers. |
| **Transactional Email** | **Resend** or **Postmark** | Supabase's built-in email sender is strictly rate-limited and meant for development. Production team invites, password resets and notifications require a real transactional email service with proper domain authentication (SPF/DKIM). |
| **Subscription Billing (Post-Pilot)** | **Stripe / Paddle / Regional Provider** *(TBD based on geography)* | Needed once moving from manual pilot invoicing to self-serve subscriptions. Do **not** integrate before validating willingness to pay. |
| **Background Jobs & Automations (Post-MVP)** | **Supabase `pg_cron` / Queues** or **Inngest / Trigger.dev** | Needed when adding scheduled follow-up reminders or workflow automation rules that cannot run reliably inside short Vercel request timeouts. |

---

## 3. High-Level System Architecture

Think of JobFlow as **three clearly separated layers**:

```
┌─────────────────────────────────────────────────────────────────────┐
│ 1. BROWSER LAYER (React Client Components — Untrusted)              │
│    • Forms, search, filters, mobile UI, optimistic feedback         │
│    • Never holds secrets; UI hiding is for UX only, never security  │
└───────────────────────────────┬─────────────────────────────────────┘
                                │ HTTPS (Session Cookie)
┌───────────────────────────────▼─────────────────────────────────────┐
│ 2. APPLICATION SERVER LAYER (Next.js App Router on Vercel)          │
│    • Server Components (read initial data securely on server)       │
│    • Server Actions (validated mutations: create/update/archive)    │
│    • Route Handlers (PDF generation, webhooks, file signed URLs)    │
│    • Enforces: Auth session → Active Org → Module Enabled → Role    │
└───────────────────────────────┬─────────────────────────────────────┘
                                │ Authenticated User JWT
┌───────────────────────────────▼─────────────────────────────────────┐
│ 3. DATA & IDENTITY LAYER (Supabase)                                 │
│    • Supabase Auth (identity, sessions, password resets)            │
│    • PostgreSQL + Row Level Security (strict tenant & role wall)    │
│    • Supabase Storage (private buckets with org-prefixed paths)     │
└─────────────────────────────────────────────────────────────────────┘
```

### Plain-Language Explanation of Next.js Server vs. Client Code
- **Server Components & Server Actions** run on Vercel's servers — never in the user's browser. They can safely verify cookies, check permissions, talk to Supabase, and run business rules.
- **Client Components** run in the user's web browser to handle clicks, typing, dropdowns and interactive UI. Because any savvy user can inspect browser code, **we never trust the browser** for pricing calculations, role checks or organisation IDs.

---

## 4. Proposed Codebase & Module Organisation

When development eventually begins, the codebase should mirror the product's **Shared Core + Optional Modules** concept so any feature can be located, tested and evolved cleanly:

```text
src/
├── app/                      # Next.js App Router pages & layouts
│   ├── (auth)/               # Login, signup, password reset, accept invite
│   ├── (marketing)/          # Public landing / product overview pages (optional)
│   ├── (workspace)/          # Authenticated workspace routes
│   │   └── [orgSlug]/        # Or active-org session layout
│   │       ├── dashboard/
│   │       ├── contacts/
│   │       ├── requests/
│   │       ├── catalogue/
│   │       ├── quotations/
│   │       ├── work/
│   │       ├── payments/
│   │       └── settings/     # Profile, team, modules, terminology, stages
│   └── api/                  # Route handlers (e.g. PDF export, future webhooks)
│
├── core/                     # Shared platform core (used by every module)
│   ├── auth/                 # Session helpers, current user/org resolution
│   ├── permissions/          # Role capability checks (canManageTeam, etc.)
│   ├── modules/              # Module registry, entitlement & toggle checks
│   ├── config/               # Terminology & workflow stage helpers
│   ├── supabase/             # Server client, browser client, typed helpers
│   └── audit/                # Lightweight activity logging helpers
│
├── modules/                  # Self-contained operational modules
│   ├── contacts/             # Schemas, queries, server actions, UI components
│   ├── requests/
│   ├── catalogue/
│   ├── quotations/           # Includes branded PDF template
│   ├── work/
│   ├── payments/
│   └── dashboard/
│
├── components/
│   ├── ui/                   # Reusable shadcn/ui primitives (Button, Dialog...)
│   └── layout/               # Dynamic sidebar, mobile nav, workspace switcher
│
└── lib/                      # Pure utilities (money formatting, date helpers)
```

### How Modular Gating Works
Every operational module has a canonical key (e.g., `contacts`, `requests`, `catalogue`, `quotations`, `work`, `payments`) stored in a central **Module Registry** in code and enabled per organisation in the database (`organisation_modules`).

When a request hits a module route or server action, a single shared guard checks **four things in order**:
1. **Authenticated?** Is there a valid Supabase Auth session?
2. **Active Member?** Does this user have an `active` membership in the target `organisation_id`?
3. **Module Enabled?** Is this module currently enabled for that organisation (and permitted by its subscription tier)?
4. **Role Allowed?** Does the user's role (`owner`, `admin`, `member`) allow this specific action?

Only if all four pass does the server execute the query — and PostgreSQL RLS verifies tenant membership and role rules *again* at the database layer.

---

## 5. Multi-Tenancy & Security Architecture

### Multi-Tenancy Model: Shared Database, Shared Schema, Row-Level Isolation
- All organisations share the same PostgreSQL tables.
- Every business-owned row includes an `organisation_id` column.
- PostgreSQL **Row Level Security (RLS)** is enabled on **every** application table with a default-deny posture (if no policy explicitly permits access, PostgreSQL returns zero rows and blocks writes).

### Critical Security Safeguards
1. **Never bypass RLS for normal user requests:** All user-triggered reads and mutations must use the user-authenticated Supabase client so PostgreSQL knows `auth.uid()` and enforces RLS. The `service_role` admin key must **never** be exposed to the browser and must be restricted to rare, audited system operations (such as verifying a billing webhook or handling atomic invite acceptance where justified).
2. **Never trust client-supplied `organisation_id`:** Always derive and validate the user's active `organisation_id` on the server against `organisation_memberships`.
3. **Prevent cross-tenant record linking (IDOR):** When creating a Quotation referencing a `customer_id`, both application logic and database foreign-key/RLS checks must confirm that the customer belongs to the *same* `organisation_id`.
4. **Private file storage:** Business logos (if public-facing on PDFs) and operational attachments (site photos, briefs, documents) live in private Supabase Storage buckets structured as `{organisation_id}/{module}/{record_id}/{filename}`, governed by Storage RLS policies and served via short-lived signed URLs.
5. **Financial integrity:** Never calculate final quotation totals or payment balances exclusively in the browser. Always compute and validate totals on the server using integer minor units (e.g., cents) or PostgreSQL `numeric` types — never JavaScript floating-point math for stored currency.

---

## 6. Configurability Architecture (Without Over-Engineering)

To give businesses meaningful flexibility while keeping the codebase maintainable:

| Configurability Layer | MVP Approach | Post-MVP Expansion |
| :--- | :--- | :--- |
| **Active Modules** | Boolean flags in `organisation_modules` table (plus plan tier check). | Paid add-on unlocks tied to subscription webhooks. |
| **Terminology / Labels** | Small validated JSON config in `organisation_settings` (e.g. `work_singular: "Project"`, `work_plural: "Projects"`), read by a shared `useWorkspaceLabels()` helper with safe defaults. | Additional customisable labels and email templates. |
| **Workflow Stages** | `workflow_stages` table per organisation for Requests and Work Items, seeded from Starter Presets; each stage maps to a fixed system category (`open`, `in_progress`, `completed`, `cancelled`) so dashboards and reports never break. | Custom automation rules triggered on stage transitions. |
| **Custom Fields** | **Deferred from MVP** to prevent early schema and UI bloat. | `custom_field_definitions` table (bounded limit, e.g. up to 10 typed fields per entity) + validated `custom_fields JSONB` column on target tables. |

---

## 7. Integration & Deployment Strategy

### Environments
Maintain at least **two completely isolated environments** before onboarding any real customer:
- **Development / Preview:** Dedicated Supabase development project + local dev / Vercel preview deployments. Used for building and running automated tests.
- **Production:** Dedicated Supabase production project + Vercel production deployment on the main branch. Never test experimental migrations directly on production.

### Deployment Pipeline (Planned)
1. Feature work happens on Git feature branches with Pull Requests.
2. Automated checks (TypeScript type check, ESLint, unit tests, multi-tenant RLS tests) must pass before merging.
3. Database schema changes are applied exclusively via version-controlled Supabase SQL migrations — never ad-hoc manual edits in production.
4. Vercel builds and deploys the Next.js application automatically from `main`.

### Vendor Lock-In Mitigation
Because Supabase runs standard PostgreSQL under the hood and our business logic lives in standard TypeScript modules and SQL migrations (rather than proprietary no-code lock-in), JobFlow can be migrated to self-hosted PostgreSQL or another cloud provider later if scale or cost ever requires it.
