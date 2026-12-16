# JobFlow — Product Requirements Document (PRD)

> **Document Status:** Initial draft specification (created 2026-12-16).
> **Note:** Requirements below distinguish between **Confirmed Foundations**, **Proposed MVP Requirements**, and **Deferred (Post-MVP)** capabilities. No MVP feature set is final until reviewed by the owner and validated through customer discovery.

---

## 1. Purpose & Scope

This document defines what JobFlow must do functionally and non-functionally to deliver its **first commercially testable release (MVP)** while laying the foundation for a broad, modular, multi-tenant business operations platform.

### MVP Goal
Enable an independent small or medium-sized business to:
1. Create an isolated workspace and configure basic business identity, terminology and active modules without technical expertise.
2. Invite employees with appropriate role-based access.
3. Run the core commercial-to-delivery workflow end-to-end: **Contacts → Requests → Quotations (PDF) → Work Items → Payment Tracking**, backed by an actionable **Dashboard**.

---

## 2. User Roles & Permissions (Proposed MVP)

To keep early access control clear, auditable and easy for non-technical owners to manage, MVP starts with **three built-in workspace roles** (custom granular permission builders are deferred to post-MVP):

| Role | Intended User | Proposed Permissions |
| :--- | :--- | :--- |
| **Owner** | Business founder / primary account holder | Full access to all workspace data, settings, module configuration, team management, billing/plan settings and workspace deletion/export. Cannot be locked out (at least one Owner required). |
| **Admin / Manager** | Operations manager or office administrator | Full access to operational modules (Contacts, Requests, Catalogue, Quotations, Work Items, Payments), can invite/manage Staff, can edit workspace settings/catalogue. Cannot delete workspace or transfer ownership. |
| **Member / Staff** | Employees executing work or handling assigned tasks | Can view and update assigned Work Items (status, notes, attachments), view linked Contact details, and log new Requests (if enabled). **Cannot** alter workspace settings, manage roles, delete records, or view sensitive workspace-wide financial totals (configurable visibility toggle in later phase). |

*(Unresolved decision: Should `Member / Staff` be allowed to create/view Quotations or view Payment figures by default, or should financial visibility be restricted to Owner/Admin in MVP? Tracked in `docs/DECISIONS.md`.)*

---

## 3. Core User Journeys

### Journey 1: Workspace Onboarding & Configuration (Owner)
1. Owner signs up with email and password (and verifies email).
2. Owner enters business name, country/currency, default tax rate and optional logo.
3. Owner selects a **Starter Preset** (e.g., *Service Operations*, *Agency / Projects*, *General Business / Orders*, or *Custom*) which pre-selects recommended modules and default labels (e.g., "Customers" vs. "Clients", "Jobs" vs. "Projects" vs. "Orders").
4. Owner reviews/toggles active modules and lands directly on a clean Dashboard with guided next steps ("Add your first customer", "Create a catalogue item", "Invite a team member").

### Journey 2: Team Invitation & Access (Owner / Admin)
1. Owner/Admin enters an employee's email and chooses a role (`Admin` or `Member`).
2. System creates an invitation record and sends an invite email with a secure, expiring link.
3. Employee accepts the invite, sets their password/profile, and immediately enters **only** that workspace with permissions enforced by their role.
4. Owner/Admin can deactivate a departed employee at any time — revoking access immediately while preserving historical records they worked on.

### Journey 3: Request to Quotation (Owner / Admin)
1. A new customer enquiry arrives (phone, WhatsApp, email or walk-in).
2. User logs a **Request** linked to a new or existing **Contact/Account**, sets a follow-up date and optional assignee.
3. When ready to quote, user creates a **Quotation** (from the Request or standalone), selects reusable items from the **Catalogue** and/or adds custom line items, applies tax/discount if applicable, and saves.
4. User downloads a clean, branded **PDF Quotation** to share via WhatsApp or email, and marks the quote as `Sent`.
5. When the customer confirms, user marks the quote as `Approved` (or `Declined`).

### Journey 4: Delivery & Payment Tracking (Owner / Admin / Member)
1. From an approved Quotation (or standalone if no quote is needed), Owner/Admin creates a **Work Item** in one click — pre-populating customer details, scope summary and agreed total.
2. Owner/Admin assigns one or more team members and sets a target scheduled/due date.
3. Assigned **Member** opens JobFlow on mobile or desktop, sees their assigned Work Items, updates progress (`Scheduled` → `In Progress` → `Completed`), adds notes and uploads relevant photos/files.
4. Owner/Admin records one or more **Payments** (deposit, partial or final settlement with date, amount, method and reference).
5. System automatically calculates **Paid Total**, **Balance Due**, and payment status (`Unpaid`, `Partially Paid`, `Paid`), updating the Dashboard immediately.

---

## 4. Functional Requirements — Shared Platform Core (MVP)

Every organisation workspace includes the following foundational capabilities:

### FR-CORE-01: Authentication & Account Security
- Email + password signup, login, logout and password reset via Supabase Auth.
- Protected application routes; unauthenticated users are redirected to login.
- Session handling uses secure HTTP-only cookies on the server.

### FR-CORE-02: Multi-Tenant Workspaces
- Users can create an organisation workspace and belong to one or more workspaces (switching workspaces cleanly if a member of multiple).
- All operational data is strictly isolated by `organisation_id`.

### FR-CORE-03: Workspace Settings & Controlled Configurability
- Editable business profile: legal/display name, logo upload, phone, email, address, currency code, default tax rate (%) and document numbering prefixes (e.g., `QT-`, `WK-`).
- **Terminology settings:** Admins can select/customise display labels for core entities from safe defaults or short custom strings (e.g., *Contact* → Customer/Client; *Work Item* → Job/Project/Order; *Request* → Enquiry/Lead/Deal).
- **Stage configuration:** Admins can rename or reorder non-terminal workflow stages for Requests and Work Items (while preserving core system states like `Completed` / `Cancelled` so reporting stays reliable).

### FR-CORE-04: Module Registry (Toggleable Features)
- Each workspace maintains a list of enabled/disabled operational modules.
- Disabling an optional module hides it from workspace navigation and blocks API/server mutations for that module **without deleting historical data** (so re-enabling restores data safely).

### FR-CORE-05: Team Management & Audit Trail
- Invite team members, change roles, and deactivate/reactivate memberships.
- Automatic lightweight audit log recording key events (e.g., quote approved, work item completed, payment recorded, role changed, module toggled).

---

## 5. Functional Requirements — Initial Operational Modules (MVP)

### Module 1: Contacts & Accounts (`contacts`)
- Create, view, search, filter and edit **Contacts** (individual people) and optional **Accounts/Companies** (grouping multiple contacts under one business client).
- Fields: name, phone, email, address, optional company link, tags/notes.
- Contact detail page shows a unified timeline/list of linked Requests, Quotations, Work Items and Payments.
- Prevent hard deletion of contacts that have linked quotes, work items or payments (support archiving instead).

### Module 2: Requests / Pipeline (`requests`)
- Create and track incoming enquiries/opportunities linked to a Contact.
- Fields: title/summary, description, source (e.g., WhatsApp, Phone, Email, Referral, Walk-in, Other), status/stage, assigned member, next follow-up date, estimated value (optional).
- List view with filters by status, assignee and **overdue follow-ups**.
- One-click action to create a Quotation or Work Item directly from a Request.

### Module 3: Catalogue (`catalogue`)
- Reusable library of services and/or products offered by the business.
- Fields: name, description, item type (`Service` or `Product/Material`), unit label (e.g., `each`, `hour`, `day`, `unit`, `m`), default unit price, active/archived flag.
- Searchable when adding line items to a Quotation.

### Module 4: Quotations (`quotations`)
- Create quotations linked to a Contact (and optionally a Request) with auto-incremented workspace-scoped reference numbers (e.g., `QT-0001`).
- Line items can be pulled from the Catalogue or typed ad-hoc; quantity, unit price and line totals calculate automatically.
- Snapshot behaviour: changing a Catalogue item later **must not** alter previously saved Quotations.
- Support optional quote-level discount, tax calculation (using workspace default or custom override), validity date and terms/notes.
- Lifecycle statuses: `Draft`, `Sent`, `Approved`, `Declined`, `Expired`.
- Export a clean, branded **PDF Quotation** displaying workspace logo, business details, client details, line items, totals and terms.
- One-click conversion from an `Approved` Quotation into a **Work Item**.

### Module 5: Work Management (`work`)
- Represents an approved piece of deliverable work (displayed using the workspace's chosen label: e.g., *Job*, *Project*, *Order*).
- Created either from an approved Quotation or standalone.
- Fields: auto-incremented reference number, title, scope/description, linked Contact, optional linked Quotation, site/delivery address, status (`Pending`, `Scheduled`, `In Progress`, `Completed`, `Cancelled` — labels configurable), scheduled start/due date, agreed value, assigned team members (one or many).
- Supports internal work notes and file/photo attachments (e.g., site photos, proof of delivery, briefs).
- Mobile-optimised "My Assigned Work" view for Staff members.

### Module 6: Payment Tracking (`payments`)
- Record payments linked to a Work Item (and/or approved Quotation).
- Fields: amount, payment date, payment method (e.g., Bank Transfer, Cash, Mobile Money, Card, Other), reference number, notes, recorded by.
- Automatically computes and displays `Agreed Total`, `Total Paid`, `Balance Due`, and payment state (`Unpaid`, `Partially Paid`, `Paid`, `Overpaid` warning).
- *(Open discovery question: Whether MVP must also export a formal branded PDF Invoice/Receipt document alongside Quotations.)*

### Module 7: Operations Dashboard (`dashboard`)
- Displays role-appropriate actionable summaries:
  - Overdue follow-ups on open Requests.
  - Quotations currently `Sent` and awaiting response.
  - Active Work Items scheduled for today / this week / overdue.
  - Summary of outstanding unpaid balances (visible to Owner/Admin only).
- Direct one-click links into each filtered list so users can take immediate action.

---

## 6. Deferred Capabilities (Explicitly Post-MVP)

The following capabilities are part of the long-term modular roadmap but **out of scope for MVP**:
- Bounded custom fields builder (text/number/date/select fields per entity).
- Drag-and-drop scheduling calendar and resource conflict detection.
- Automated recurring invoices and standalone credit notes.
- External Client Portal (customer login or public approval/payment links).
- Online payment gateway checkout (Stripe, Paystack, M-Pesa STK push, etc.).
- Inventory / stock quantity tracking and purchase orders.
- Visual workflow automation rules and automated WhatsApp/SMS messaging.
- Time tracking, expense logging and profitability reports.
- Self-serve SaaS subscription checkout and billing portal (handle early pilot billing manually; automate once retention is validated).
- AI summaries and drafting assistants.

---

## 7. Non-Functional Requirements (NFRs)

| Category | Requirement |
| :--- | :--- |
| **Security & Multi-Tenancy** | Strict organisation isolation enforced via PostgreSQL RLS on every business-owned table and Supabase Storage bucket. Zero cross-tenant read/write leakage under automated tests. Server-side validation (Zod) on all mutations. |
| **Performance** | Standard workspace pages (Dashboard, lists, detail views) should load and become interactive comfortably on average 4G mobile connections; paginate lists (e.g., 25–50 items per page) rather than loading unbounded datasets. |
| **Responsive Usability** | Full usability on mobile screens (360px+ width) as well as tablets and desktops, with touch-friendly controls and clear loading, empty and error states. |
| **Reliability & Data Integrity** | Financial calculations use exact decimal/integer minor-unit arithmetic (avoiding floating-point rounding bugs). Soft-archiving protects historical financial/work records from accidental deletion. |
| **Maintainability** | Strict TypeScript, modular folder structure aligned to product modules, version-controlled SQL migrations, and clear inline documentation. |
| **Observability** | Structured server error logging and user-friendly error boundaries (never exposing raw stack traces or database errors to end users). |

---

## 8. High-Level MVP Acceptance Criteria

The MVP is considered ready for controlled pilot onboarding only when:
1. A new business owner can sign up, create a workspace, pick a preset, customise terminology/branding, and toggle modules without developer intervention.
2. An Owner can invite an Admin and a Member, and role restrictions are enforced by both server checks and database RLS.
3. Two separate test organisations operate concurrently, and automated security tests prove Organisation A cannot read, modify, delete or download any record or file belonging to Organisation B.
4. A user can complete the full loop — Contact → Request → Quotation (with branded PDF download) → Work Item (assigned and updated on mobile) → Payment recorded with accurate balance — with zero console errors and clear feedback states.
5. All automated type checks, linting, unit tests and multi-tenant isolation tests pass cleanly.
