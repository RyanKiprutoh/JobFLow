# JobFlow — Testing & Verification Strategy

> **Document Status:** Proposed testing and quality assurance strategy (created 2026-12-16).
> **Important:** No test runners or automated tests exist yet because application code has not been initialised. This document defines the standards we will apply from Phase 2 onward.

---

## 1. Core Testing Philosophy

Because JobFlow is a **commercial multi-tenant SaaS** storing real customers' pricing, client lists and payment records, testing is not optional polish — it is a core business safeguard.

Our verification strategy follows four rules:
1. **Test security and money hardest:** Multi-tenant isolation (RLS), role permissions, module gating and financial calculations receive mandatory automated tests.
2. **Automate what breaks silently:** Humans notice a misaligned button quickly; humans rarely notice a subtle RLS regression or cent-rounding bug until a customer suffers.
3. **Never claim a test passed unless executed:** Every verification result reported during development must come from an actual run.
4. **Honest coverage reporting:** Always note what was tested automatically, what was verified manually, and any known untested gaps.

---

## 2. Testing Pyramid & Proposed Tooling

| Test Layer | Proposed Tooling | What It Verifies | When It Runs |
| :--- | :--- | :--- | :--- |
| **Static Analysis** | TypeScript (`tsc --noEmit`), ESLint | Type safety, unused imports, dangerous patterns, strict null checks. | Every local change & every PR |
| **Unit Tests** | Vitest | Pure business logic: quote subtotal/tax/discount math, payment balance status, terminology label helpers, Zod validation schemas, permission helpers. | Every local change & every PR |
| **Database & Security Integration Tests** | Vitest + dedicated Supabase Test/Dev project (using real authenticated test users) | PostgreSQL RLS policies, cross-tenant isolation, composite foreign-key guards, role restrictions, module gating, invite acceptance. | Every schema/policy change & every PR |
| **End-to-End (E2E) Tests** | Playwright | Critical real browser user journeys across desktop and mobile viewports (signup → onboard → quote → PDF → work → payment). | Before merging major increments & before every production release |
| **Manual & Usability Verification** | Structured checklist on real phone & desktop browser | Mobile ergonomics, PDF visual readability, error/empty states, slow-network resilience. | Before pilot onboarding & major releases |

---

## 3. Mandatory Multi-Tenant Isolation Tests (RLS Suite)

Before onboarding a second real organisation — and maintained continuously for every new table — our automated test suite must provision **at least two isolated test organisations** (`Org A` with Owner A + Member A; `Org B` with Owner B + Member B) and verify:

### Cross-Tenant Data Isolation (Every Business Table)
- **SELECT isolation:** Authenticated as `Owner A`, querying every table returns zero rows belonging to `Org B` (even when requesting `Org B` record UUIDs directly).
- **INSERT isolation:** Authenticated as `Owner A`, attempting to insert a row with `organisation_id = Org B` is rejected by PostgreSQL RLS.
- **UPDATE isolation:** Authenticated as `Owner A`, attempting to update a row belonging to `Org B` — or attempting to change an `Org A` row's `organisation_id` to `Org B` — is rejected.
- **DELETE isolation:** Authenticated as `Owner A`, attempting to delete any row belonging to `Org B` affects zero rows / is rejected.
- **Cross-tenant reference protection:** Authenticated as `Owner A`, attempting to create a Quotation or Work Item in `Org A` linked to a `contact_id` from `Org B` is rejected by database constraints/RLS.

### Storage Isolation
- Authenticated as `Owner A`, attempting to read, sign, overwrite or delete a file in Supabase Storage under `{Org B}/...` is rejected by Storage RLS policies.

---

## 4. Role-Based Permission & Module-Gating Tests

### Role Enforcement (Server + Database)
- `Member` cannot invite new users, change roles, deactivate members or update `organisation_settings` / `organisation_modules`.
- `Member` cannot delete or hard-archive workspace records reserved for `Owner`/`Admin`.
- `Admin` cannot delete the workspace or downgrade/remove the sole `Owner`.
- A `deactivated` membership immediately loses access to all workspace queries and mutations, even with an existing browser session cookie.
- An unauthenticated request to any workspace page, Server Action or Route Handler (including PDF download endpoints) is rejected cleanly.

### Module Gating
- When an optional module (e.g., `quotations` or `catalogue`) is disabled in `organisation_modules`:
  - Navigation links for that module are hidden.
  - Direct URL navigation renders a clean "Module Disabled" notice.
  - Direct server-action mutation calls for that module are rejected on the server.
  - Re-enabling the module restores access to previously stored records intact.

---

## 5. Financial & Data Integrity Tests (Unit + Integration)

- **Quotation calculations:** Accurate subtotal, discount, percentage tax and grand total across zero-tax, fractional quantities, multi-line items and currency rounding edge cases (no floating-point drift such as `0.1 + 0.2 = 0.30000000000000004`).
- **Catalogue snapshot integrity:** Editing or archiving a `catalogue_items` record after a quotation is created leaves existing `quotation_items` completely unchanged.
- **Payment balances:** Multiple partial payments sum accurately; `Unpaid`, `Partially Paid`, `Paid` and `Overpaid` states compute deterministically; zero or negative payment amounts are rejected at both Zod and database `CHECK` constraint levels.
- **Document numbering:** Workspace-scoped sequential numbers (`QT-0001`, `QT-0002`) do not collide within an organisation and are independent across organisations.

---

## 6. Critical End-to-End (E2E) User Journeys

Minimum Playwright E2E coverage before Phase 4 Pilot:
1. **Onboarding & Config:** Sign up → create workspace → choose Starter Preset → rename Work Item label → toggle a module off and back on.
2. **Team Flow:** Owner invites Member → Member accepts invite → Member verifies restricted view → Owner deactivates Member → Member loses access.
3. **Core Commercial Loop:** Create Contact → create Request with follow-up date → create Quotation from Catalogue → download PDF (verify valid non-empty PDF response) → approve Quotation → convert to Work Item → assign Member → Member marks Completed on mobile viewport → Owner records deposit + final payment → Dashboard balance reflects `Paid`.

---

## 7. Usability & Pre-Release Checklist

Before any pilot or production release:
- [ ] All static checks (`typecheck`, `lint`), unit tests, RLS integration tests and E2E tests pass.
- [ ] Tested on a narrow mobile viewport (360–390px) for tap targets, form usability and card layouts.
- [ ] Branded PDF quotation visually inspected with both short and long line-item descriptions and with/without an uploaded logo.
- [ ] Verified loading, empty, validation error and server error states show clear human-readable feedback.
- [ ] Verified no secrets or `service_role` keys exist in client bundles or committed files.
- [ ] Verified database migration runs cleanly from scratch and production backup is active before deploying schema changes.
