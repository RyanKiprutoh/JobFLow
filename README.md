# JobFlow

**JobFlow** is a commercial, web-based quoting, job-tracking and payment-collection platform built for Kenyan small and medium-sized businesses (**Kenyan Shillings — `KES` / `KSh`**).

Create a branded quotation in 60 seconds, share it on **WhatsApp** with a 1-tap client approval link and printable PDF, convert approved quotes into **Active Jobs**, and see exactly **who still owes you money** with M-Pesa payment tracking.

---

## Current Project Stage

> **Stage:** Working Local Application Foundation & KES MVP Shell (Pre-Supabase Cloud Sync)

### What Works Today (Verified Locally)
- **Overview Dashboard (`/`):** Unpaid balances (`KSh`), collected totals, open quotes, active jobs, 1-tap WhatsApp payment reminders, and an optional **Load Sample Kenyan Business** demo button.
- **60-Second Quote Builder (`/quotes/new`, `/quotes`, `/quotes/[id]`):** Customer selection + inline quick-add customer, reusable Price List picker, exact minor-unit `KES` math, 1-tap `0% / 16%` Kenya VAT toggle, deposit %, print/save branded PDF, and 1-tap WhatsApp share.
- **Client Approval Page (`/q/[id]`):** Clean mobile-first quote view with business branding, M-Pesa Paybill/Till instructions, and 1-tap **Approve Quote** that automatically creates an Active Job.
- **Active Jobs (`/jobs`):** Filter by Scheduled / In Progress / Completed, log job progress notes, and track payment balances per job.
- **Payments Ledger (`/payments`):** "Who Owes Me Money?" table sorted by highest unpaid balance, M-Pesa/Bank/Cash payment logging (with M-Pesa confirmation codes), and 1-tap WhatsApp reminder links.
- **Customers (`/customers`) & Price List (`/catalogue`):** Searchable client directory and reusable services/materials catalogue.
- **Workspace Settings (`/settings`):** Business logo/branding, M-Pesa Till/Paybill/Send Money details, default VAT/deposit %, demo mode loader and JSON backup export.

*(Current data is persisted locally in your browser's `localStorage` via `src/core/store.tsx`. Multi-device sync, user login accounts, and public cross-device client approval links are the next milestone once Supabase is connected.)*

---

## Verified Local Setup & Commands

### Prerequisites
- **Node.js** (verified on `v26.15.0`)
- **npm** (verified on `11.21.3`)

> **Windows PowerShell tip:** If PowerShell blocks `npm` with an execution-policy error (`npm.ps1 cannot be loaded`), use **`npm.cmd`** instead of `npm` (or run commands in Command Prompt / Git Bash).

### 1. Install Dependencies
```bash
npm.cmd install
```

### 2. Start the Local Development Server
```bash
npm.cmd run dev
```
Open **http://localhost:3000** in your browser.

To **stop** the development server, press **`Ctrl + C`** in the terminal where it is running.

### 3. Run Verification Checks
```bash
npm.cmd run typecheck   # Strict TypeScript check (tsc --noEmit)
npm.cmd run lint        # ESLint check
npm.cmd run build       # Production Next.js (Turbopack) build
```

---

## Documentation Map

| Document | Purpose |
| :--- | :--- |
| [PROJECT_BRIEF.md](./PROJECT_BRIEF.md) | High-level project overview, vision, business goals and principles. |
| [docs/PRODUCT.md](./docs/PRODUCT.md) | Product strategy, competitive landscape, modular concept and commercial hypotheses. |
| [docs/PRD.md](./docs/PRD.md) | Functional & non-functional requirements, roles, user journeys and acceptance criteria. |
| [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) | Actual installed stack, codebase layout, local-to-Supabase architecture and security model. |
| [docs/DATABASE.md](./docs/DATABASE.md) | Conceptual multi-tenant PostgreSQL schema and Row Level Security (RLS) design. |
| [docs/DESIGN.md](./docs/DESIGN.md) | Mobile-first UX principles, design system and UI state guidelines. |
| [docs/ROADMAP.md](./docs/ROADMAP.md) | Phased delivery roadmap from MVP through pilot and commercial growth. |
| [docs/TESTING.md](./docs/TESTING.md) | Testing strategy including multi-tenant RLS isolation and financial math checks. |
| [docs/DECISIONS.md](./docs/DECISIONS.md) | Living log of confirmed owner decisions, proposed recommendations and open questions. |
| [GEMINI.md](./GEMINI.md) | Persistent engineering, security and collaboration instructions for AI coding agents. |
| [CHANGELOG.md](./CHANGELOG.md) | Chronological record of completed milestones. |
