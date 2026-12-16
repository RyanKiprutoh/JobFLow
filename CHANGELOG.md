# Changelog

All notable project milestones for **JobFlow** are recorded in this file.

> **Note:** JobFlow now has a verified local **Next.js 16 + TypeScript + Tailwind CSS v4 + shadcn/ui** application foundation and working Kenya (`KES`) MVP shell backed by local browser storage. Supabase Auth, PostgreSQL RLS and Vercel deployment are planned for the next milestone.

---

## [Unreleased] — 2026-12-16

### Application Foundation & Working KES MVP Shell
- Initialised Next.js `16.5.2` (App Router, TypeScript strict, Tailwind CSS `4.3.3`, Turbopack, ESLint) directly in the repository root while preserving all existing documentation.
- Installed and configured official `shadcn/ui` (`base-nova` / `@base-ui/react`, `lucide-react`) with 12 core UI components (`button`, `card`, `input`, `label`, `dialog`, `dropdown-menu`, `table`, `badge`, `textarea`, `select`, `tabs`, `separator`) plus `zod` for input validation.
- Implemented the focused Option 1 Kenya (`KES`) product foundation:
  - Exact integer-cent Kenyan Shilling arithmetic (`src/core/money.ts`) and Kenyan WhatsApp (`+254`) message/reminder builders (`src/core/whatsapp.ts`).
  - React 19 `useSyncExternalStore` local persistence store (`src/core/store.tsx`) with honest empty states and an optional 1-click **Load Sample Kenyan Business** demo workspace.
  - Responsive desktop sidebar + mobile bottom navigation shell (`src/components/layout/app-shell.tsx`).
  - Full core screens: Overview Dashboard (`/`), 60-Second Quote Builder (`/quotes/new`), Quotes List (`/quotes`), Branded Printable PDF Quote Detail (`/quotes/[id]`), Public Client Approval Page (`/q/[id]`), Active Jobs (`/jobs`), Payments & Balances Ledger (`/payments`), Customers (`/customers`), Price List (`/catalogue`), and Workspace Settings with M-Pesa Till/Paybill details (`/settings`).
- Verified locally: `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd run build` (12/12 routes), and live dev server HTTP `200` checks across all main routes.
- Updated `README.md`, `docs/ARCHITECTURE.md` and `docs/DECISIONS.md` to match the verified implementation.

### Documentation Reset & Product Definition
- Conducted full audit of existing workspace files, empty documentation placeholders and Git repository state.
- Corrected and realigned product direction in `PROJECT_BRIEF.md` and `GEMINI.md` to reflect a **broad, reusable, modular and configurable multi-tenant business operations platform** rather than locking the product to a single trade vertical.
- Populated all core planning and technical design documents consistently:
  - `docs/PRODUCT.md` — Product vision, critical assessment of industry-agnostic SaaS viability, cited competitive landscape, modular platform model, discovery strategy and unvalidated commercial hypotheses.
  - `docs/PRD.md` — Draft MVP functional and non-functional requirements, user roles, core user journeys, module definitions and acceptance criteria.
  - `docs/ARCHITECTURE.md` — Evaluation of the proposed Next.js/Supabase/Vercel stack, modular monolith codebase structure, module gating, configurability architecture, security layers and environment plan.
  - `docs/DATABASE.md` — Conceptual multi-tenant data model covering Shared Platform Core and initial Operational Modules, cross-tenant integrity safeguards and PostgreSQL Row Level Security (RLS) patterns.
  - `docs/DESIGN.md` — Mobile-first UX principles, guided non-technical workspace setup, dynamic module/terminology navigation, shadcn/ui design system direction and mandatory UI state checklists.
  - `docs/ROADMAP.md` — Phased validation-first roadmap (Phase 0 Discovery through Phase 5 Commercial Launch) with explicit exit gates.
  - `docs/TESTING.md` — Verification strategy including automated multi-tenant RLS isolation, role enforcement, module gating, financial integrity and E2E journeys.
  - `docs/DECISIONS.md` — Structured decision log clearly separating confirmed decisions, proposed recommendations and open questions awaiting owner approval.
- Updated `README.md` with project overview, current pre-code stage and documentation navigation map (fixed `JobFLow` capitalisation typo).

---

## Initial Repository Setup — 2026-12-16
- Created private GitHub repository and initial project folder structure (`bc24c27 Initial JobFlow project structure`, `55b1881 Initial commit`).
