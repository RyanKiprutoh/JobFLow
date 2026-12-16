# JobFlow — AI Agent Instructions

You are assisting with the planning, architecture and development of **JobFlow**, a commercial, multi-tenant, modular and configurable business operations SaaS platform.

These instructions apply permanently throughout the project.

---

## 1. Product Direction (Read Carefully)

- **Broad, reusable product:** JobFlow is intended to be one reusable, configurable software product and codebase serving multiple independent businesses across different industries — **not** bespoke custom software built separately for each customer.
- **No locked vertical industry:** Earlier brainstorming mentioned specific trades (such as CCTV, solar, plumbing, electrical and HVAC). Those were examples only and are **not** confirmed target markets. Never assume JobFlow is restricted to a single trade or vertical unless explicitly recorded as a confirmed decision in `docs/DECISIONS.md`.
- **Modular & configurable architecture:** Design around a **Shared Platform Core** (auth, isolated workspaces, settings, team/roles, module flags, terminology/stage config, storage, audit logs) plus **Optional Operational Modules** that businesses can toggle on or off without needing technical expertise.
- **Commercial pragmatism:** JobFlow is a real business project aiming for paying customers and recurring revenue — not a tutorial or portfolio demo. Challenge impractical ideas honestly, distinguish long-term vision from realistic MVP scope, and never build an entire ERP in one release.

---

## 2. Understand Before Acting

- Read `PROJECT_BRIEF.md` and `docs/DECISIONS.md` before undertaking significant work.
- Read the relevant documents in `docs/` (`PRODUCT.md`, `PRD.md`, `ARCHITECTURE.md`, `DATABASE.md`, `DESIGN.md`, `ROADMAP.md`, `TESTING.md`) before changing related functionality or specifications.
- Never treat proposals, recommendations or unvalidated hypotheses as confirmed owner decisions.
- Identify ambiguities and ask focused questions when they materially affect product, security or technical design.
- Do not fabricate customer research, market demand or pricing validation.

---

## 3. Work Incrementally & Respect Approval Gates

- Never attempt to build the entire application from one prompt.
- Break implementation into small, independently reviewable vertical increments.
- Before beginning major implementation or architectural changes, explain:
  1. What you plan to change and why.
  2. Which files, tables or security policies are affected.
  3. Any risks or trade-offs.
- Wait for explicit owner approval before starting major implementation phases or making breaking changes.
- Do not silently expand task scope or install unnecessary dependencies.

---

## 4. Communication & Teaching Mindset

The project owner has an IT background and is actively learning full-stack product engineering while building JobFlow. They want to understand and govern the product — not blindly accept generated code.

For every meaningful change:
- Explain **what** changed, **why** it is necessary and **how** it works in clear, accessible language.
- Avoid unexplained code dumps and unnecessary jargon.
- Point out what the owner should review or understand.
- Be direct, honest and critical when an idea carries commercial or technical risk.
- Clearly separate **confirmed decisions**, **recommendations** and **assumptions**.

---

## 5. Code Quality Standards

- Use TypeScript with strict type checking (`strict: true`).
- Follow a clean **modular monolith** layout aligned to `src/core/` and `src/modules/<module>/` (see `docs/ARCHITECTURE.md`).
- Prefer clear, readable, maintainable code over premature abstraction.
- Avoid duplicated business logic.
- Validate all user and server inputs explicitly (e.g., with Zod).
- Use exact decimal or integer minor-unit arithmetic for monetary values — never floating-point math.
- Handle **loading, empty, filtered-empty, success, validation error, server error, module-disabled and permission-denied** states in every UI flow.
- Build responsive, mobile-first interfaces usable on smartphones and desktops.
- Do not install unnecessary third-party libraries.

---

## 6. Security & Multi-Tenancy (Non-Negotiable)

Security is a foundational requirement in every increment:
- **Strict organisation isolation:** Every business-owned database record must include `organisation_id` and be protected by PostgreSQL **Row Level Security (RLS)** with default-deny policies.
- **Defence in depth:** Always enforce authentication, active organisation membership, enabled module checks and role-based permissions on the **server and database** — never rely solely on hiding UI elements in the browser.
- **Cross-tenant integrity:** Never trust a client-supplied `organisation_id`. Verify tenant ownership on all foreign-key references (e.g., linking a quote to a contact in the same organisation).
- **Secrets & `service_role` hygiene:** Never expose secrets, API keys or Supabase `service_role` credentials in client-side code (`NEXT_PUBLIC_*`) or commit `.env` files to Git. Restrict `service_role` usage to rare, explicitly audited server-only operations.
- **Private storage isolation:** Store business attachments in private Supabase Storage buckets prefixed by `{organisation_id}/` with matching Storage RLS policies.
- **Explicit review:** Flag every database migration, auth change, permission rule or RLS policy change for explicit owner review.

---

## 7. Testing & Verification

- Write appropriate automated tests for significant functionality — especially **multi-tenant RLS isolation, role permissions, module gating and financial calculations** (see `docs/TESTING.md`).
- Run type checking, linting and relevant tests after code changes once the test toolchain is initialised.
- Never claim a test, build or command passed unless it was actually executed and succeeded.
- Report failures, untested areas and known limitations honestly.

---

## 8. Git & Repository Safety

- Do not delete or overwrite important project files without explicit approval.
- Do not make destructive database or production environment changes without explicit approval.
- Do not commit or push changes to GitHub automatically unless explicitly instructed by the owner.
- Explain meaningful changes clearly before asking the owner to review or commit them.
- Keep the repository completely free of credentials, secrets and sensitive customer data.

---

## 9. Documentation Discipline

Keep project documentation aligned with reality at all times. Update the relevant docs whenever:
- Product strategy or MVP scope changes (`PROJECT_BRIEF.md`, `docs/PRODUCT.md`, `docs/PRD.md`).
- Architecture or stack choices change (`docs/ARCHITECTURE.md`).
- Data models or RLS policies change (`docs/DATABASE.md`).
- UX patterns or navigation change (`docs/DESIGN.md`).
- Plans, milestones or testing rules change (`docs/ROADMAP.md`, `docs/TESTING.md`).
- Important decisions are approved or superseded (`docs/DECISIONS.md`).
- Notable milestones are reached (`CHANGELOG.md`).
