# JobFlow — Database Design & Multi-Tenancy Model

> **Document Status:** Conceptual and logical data model (created 2026-12-16).
> **Important:** No database tables, SQL migrations or Supabase projects have been created yet. This document is a blueprint for review and validation prior to implementation.

---

## 1. Core Data Modelling Principles

1. **Organisation-first ownership:** Every business-owned table includes a mandatory `organisation_id` column referencing `organisations(id)`. Even child tables (such as `quotation_items` or `work_item_assignments`) store `organisation_id` directly so Row Level Security (RLS) policies remain fast, simple and reliable without expensive multi-table joins.
2. **PostgreSQL Row Level Security (RLS) everywhere:** Every table in the `public` schema has RLS enabled with default-deny behaviour. Access is granted strictly through explicit policies tied to `auth.uid()` and active `organisation_memberships`.
3. **Immutable historical snapshots:** Commercial documents (like `quotation_items`) copy item descriptions, units and unit prices at the time of creation so later edits to the `catalogue_items` price list never rewrite historical quotes.
4. **Safe money representation:** Monetary values use `numeric(12, 2)` (or integer minor units — *decision to finalise before migrations*) paired with the organisation's ISO currency code (e.g., `USD`, `KES`, `GBP`, `EUR`). Floating-point types (`float`, `real`) are strictly prohibited for money.
5. **Auditability & soft archiving:** Core records include `created_at`, `updated_at`, and where relevant `created_by` and `archived_at`. Business records with financial or operational history (contacts, catalogue items, quotations, work items) are archived rather than hard-deleted.
6. **UUID primary keys:** Primary keys use `uuid` (`gen_random_uuid()`) so record IDs cannot be sequentially guessed across organisations. Human-friendly document numbers (e.g., `QT-0001`, `WK-0001`) are generated per organisation via dedicated counters.

---

## 2. Conceptual Entity Groups

The data model is divided into **Shared Platform Core** tables (required by every workspace) and **Operational Module** tables (used by the initial MVP modules).

### High-Level Relationship Overview

```text
auth.users (Supabase Auth)
    │ 1:1
    ▼
profiles ◄──┐
            │ many:many via organisation_memberships (role, status)
            ▼
organisations ──┬── organisation_settings (branding, currency, tax, terminology)
                ├── organisation_modules (enabled module flags)
                ├── workflow_stages (configurable Request & Work statuses)
                ├── organisation_invitations (pending staff invites)
                ├── audit_logs (key workspace events)
                │
                ├── accounts (optional B2B companies)
                ├── contacts (customers / clients; optional link to accounts)
                ├── requests (incoming enquiries / leads -> contact)
                ├── catalogue_items (reusable services & products)
                ├── quotations (linked to contact, optional request)
                │       └── quotation_items (line-item snapshots)
                ├── work_items (linked to contact, optional quotation/request)
                │       ├── work_item_assignments (-> organisation_memberships)
                │       ├── work_notes (progress updates)
                │       └── payments (deposits / partial / final payments)
                └── attachments (metadata pointing to private Supabase Storage)
```

---

## 3. Shared Platform Core Entities

### `organisations`
Represents an independent customer business workspace.
- `id` (UUID, PK)
- `name` (text, required) — display/business name
- `slug` (text, unique, required) — URL-safe workspace identifier
- `status` (text: `active`, `suspended`, `archived`)
- `plan_tier` (text: e.g., `pilot`, `starter`, `growth`, `business` — used for future module/seat entitlements)
- `created_at`, `updated_at`

### `profiles`
Application-level user profile linked 1-to-1 with Supabase's managed `auth.users`.
- `id` (UUID, PK, FK → `auth.users.id`)
- `full_name` (text, required)
- `phone` (text, optional)
- `avatar_path` (text, optional)
- `created_at`, `updated_at`

### `organisation_memberships`
Links users to organisations with a defined role and status.
- `id` (UUID, PK)
- `organisation_id` (UUID, FK → `organisations.id`, required)
- `user_id` (UUID, FK → `profiles.id`, required)
- `role` (text: `owner`, `admin`, `member`)
- `status` (text: `active`, `deactivated`)
- `created_at`, `updated_at`
- *Unique constraint:* `(organisation_id, user_id)`

### `organisation_invitations`
Tracks pending email invitations before an employee creates/links an account.
- `id` (UUID, PK)
- `organisation_id` (UUID, FK → `organisations.id`, required)
- `email` (text, required)
- `role` (text: `admin`, `member`)
- `token_hash` (text, unique, required) — stored hashed, never plain text
- `invited_by` (UUID, FK → `profiles.id`)
- `expires_at` (timestamp, required)
- `accepted_at` (timestamp, nullable)
- `created_at`

### `organisation_settings`
Stores workspace configuration cleanly separated from core identity.
- `organisation_id` (UUID, PK, FK → `organisations.id`)
- `logo_path` (text, optional — path in Supabase Storage)
- `contact_email`, `contact_phone`, `business_address` (text, optional)
- `currency_code` (text, default e.g. `USD` — chosen at onboarding)
- `timezone` (text, required)
- `default_tax_rate` (numeric(5,2), default `0.00`)
- `tax_label` (text, default `Tax`, e.g., `VAT`, `GST`)
- `quote_prefix` (text, default `QT-`), `quote_next_number` (integer, default `1`)
- `work_prefix` (text, default `WK-`), `work_next_number` (integer, default `1`)
- `terminology` (jsonb — validated schema storing safe display labels like `contact_label`, `request_label`, `work_label`)
- `default_quote_terms` (text, optional)
- `updated_at`

### `organisation_modules`
Controls which operational modules are active for each workspace.
- `id` (UUID, PK)
- `organisation_id` (UUID, FK → `organisations.id`, required)
- `module_key` (text, required — e.g., `contacts`, `requests`, `catalogue`, `quotations`, `work`, `payments`)
- `is_enabled` (boolean, default `true`)
- `updated_by` (UUID, FK → `profiles.id`, nullable)
- `updated_at`
- *Unique constraint:* `(organisation_id, module_key)`

### `workflow_stages`
Configurable status labels for Requests and Work Items while preserving fixed reporting semantics.
- `id` (UUID, PK)
- `organisation_id` (UUID, FK → `organisations.id`, required)
- `entity_type` (text: `request`, `work_item`)
- `name` (text, required — e.g., `New`, `Site Visit`, `In Progress`)
- `system_category` (text: `open`, `in_progress`, `completed`, `cancelled`) — *non-editable anchor so dashboards & logic always know what counts as open or finished*
- `sort_order` (integer, required)
- `is_default` (boolean, default `false`)
- `is_active` (boolean, default `true`)

### `audit_logs`
Lightweight, append-only record of important workspace actions.
- `id` (UUID, PK)
- `organisation_id` (UUID, FK → `organisations.id`, required)
- `actor_user_id` (UUID, FK → `profiles.id`, nullable)
- `action` (text, required — e.g., `quotation.approved`, `payment.recorded`, `member.role_updated`)
- `entity_type` (text, required)
- `entity_id` (UUID, nullable)
- `metadata` (jsonb, optional — small structured diff/context, never storing secrets)
- `created_at`

---

## 4. Initial Operational Module Entities (Proposed MVP)

### `accounts` *(Optional Company Grouping — Contacts Module)*
Allows B2B workspaces to group multiple contact people under one client organisation.
- `id` (UUID, PK)
- `organisation_id` (UUID, FK → `organisations.id`, required)
- `name` (text, required)
- `industry`, `phone`, `email`, `address`, `notes` (text, optional)
- `archived_at` (timestamp, nullable)
- `created_by`, `created_at`, `updated_at`

### `contacts` *(Contacts Module)*
Primary customer/client record.
- `id` (UUID, PK)
- `organisation_id` (UUID, FK → `organisations.id`, required)
- `account_id` (UUID, FK → `accounts.id`, nullable)
- `full_name` (text, required)
- `phone`, `email`, `address`, `notes` (text, optional)
- `archived_at` (timestamp, nullable)
- `created_by`, `created_at`, `updated_at`

### `requests` *(Requests / Pipeline Module)*
Incoming customer enquiries, leads or service requests.
- `id` (UUID, PK)
- `organisation_id` (UUID, FK → `organisations.id`, required)
- `contact_id` (UUID, FK → `contacts.id`, required)
- `stage_id` (UUID, FK → `workflow_stages.id`, required)
- `title` (text, required)
- `description` (text, optional)
- `source` (text, optional — e.g., `whatsapp`, `phone`, `email`, `referral`, `walk_in`, `other`)
- `assigned_to` (UUID, FK → `organisation_memberships.id`, nullable)
- `follow_up_at` (timestamp, nullable)
- `estimated_value` (numeric(12,2), nullable)
- `archived_at` (timestamp, nullable)
- `created_by`, `created_at`, `updated_at`

### `catalogue_items` *(Catalogue Module)*
Reusable products and/or services used to speed up quoting.
- `id` (UUID, PK)
- `organisation_id` (UUID, FK → `organisations.id`, required)
- `name` (text, required)
- `description` (text, optional)
- `item_type` (text: `service`, `product`)
- `unit_label` (text, default `unit` — e.g., `hour`, `day`, `each`, `meter`)
- `unit_price` (numeric(12,2), required)
- `is_active` (boolean, default `true`)
- `created_at`, `updated_at`

### `quotations` *(Quotations Module)*
Commercial quote or proposal sent to a customer.
- `id` (UUID, PK)
- `organisation_id` (UUID, FK → `organisations.id`, required)
- `contact_id` (UUID, FK → `contacts.id`, required)
- `request_id` (UUID, FK → `requests.id`, nullable)
- `quote_number` (text, required — unique per `organisation_id`)
- `title` (text, required)
- `status` (text: `draft`, `sent`, `approved`, `declined`, `expired`)
- `issue_date` (date, required)
- `valid_until` (date, nullable)
- `subtotal` (numeric(12,2), required)
- `discount_amount` (numeric(12,2), default `0.00`)
- `tax_rate` (numeric(5,2), default `0.00`)
- `tax_amount` (numeric(12,2), default `0.00`)
- `total_amount` (numeric(12,2), required)
- `notes`, `terms` (text, optional)
- `approved_at` (timestamp, nullable)
- `created_by`, `created_at`, `updated_at`

### `quotation_items` *(Quotations Module)*
Individual line items belonging to a quotation.
- `id` (UUID, PK)
- `organisation_id` (UUID, FK → `organisations.id`, required)
- `quotation_id` (UUID, FK → `quotations.id`, required)
- `catalogue_item_id` (UUID, FK → `catalogue_items.id`, nullable — reference only)
- `description` (text, required — copied snapshot)
- `unit_label` (text, optional — copied snapshot)
- `quantity` (numeric(10,2), required)
- `unit_price` (numeric(12,2), required — copied snapshot)
- `line_total` (numeric(12,2), required)
- `sort_order` (integer, default `0`)

### `work_items` *(Work Management Module)*
Approved deliverable work (labelled in the UI as *Job*, *Project*, *Order*, etc. per workspace settings).
- `id` (UUID, PK)
- `organisation_id` (UUID, FK → `organisations.id`, required)
- `contact_id` (UUID, FK → `contacts.id`, required)
- `quotation_id` (UUID, FK → `quotations.id`, nullable)
- `request_id` (UUID, FK → `requests.id`, nullable)
- `stage_id` (UUID, FK → `workflow_stages.id`, required)
- `reference_number` (text, required — unique per `organisation_id`)
- `title` (text, required)
- `description` (text, optional)
- `location_address` (text, optional)
- `scheduled_start` (timestamp, nullable)
- `due_at` (timestamp, nullable)
- `completed_at` (timestamp, nullable)
- `agreed_total` (numeric(12,2), default `0.00`)
- `archived_at` (timestamp, nullable)
- `created_by`, `created_at`, `updated_at`

### `work_item_assignments` *(Work Management Module)*
Assigns one or more workspace members to a work item.
- `id` (UUID, PK)
- `organisation_id` (UUID, FK → `organisations.id`, required)
- `work_item_id` (UUID, FK → `work_items.id`, required)
- `membership_id` (UUID, FK → `organisation_memberships.id`, required)
- `assigned_at` (timestamp)
- *Unique constraint:* `(work_item_id, membership_id)`

### `work_notes` *(Work Management Module)*
Chronological progress updates and internal notes on a work item.
- `id` (UUID, PK)
- `organisation_id` (UUID, FK → `organisations.id`, required)
- `work_item_id` (UUID, FK → `work_items.id`, required)
- `author_user_id` (UUID, FK → `profiles.id`, required)
- `body` (text, required)
- `created_at`

### `payments` *(Payment Tracking Module)*
Records incoming payments against a work item (and/or quotation).
- `id` (UUID, PK)
- `organisation_id` (UUID, FK → `organisations.id`, required)
- `work_item_id` (UUID, FK → `work_items.id`, required — or nullable if linked only to a quotation; final link rule to confirm)
- `amount` (numeric(12,2), required, `CHECK (amount > 0)`)
- `payment_date` (date, required)
- `payment_method` (text: `bank_transfer`, `cash`, `mobile_money`, `card`, `other`)
- `reference` (text, optional)
- `notes` (text, optional)
- `recorded_by` (UUID, FK → `profiles.id`, required)
- `created_at`

### `attachments` *(Shared File Metadata)*
Links private uploaded files (photos, PDFs, briefs) in Supabase Storage to workspace records.
- `id` (UUID, PK)
- `organisation_id` (UUID, FK → `organisations.id`, required)
- `entity_type` (text: `request`, `work_item`, `contact`)
- `entity_id` (UUID, required)
- `storage_path` (text, required — must start with `{organisation_id}/`)
- `file_name` (text, required)
- `mime_type` (text, required)
- `file_size_bytes` (integer, required)
- `uploaded_by` (UUID, FK → `profiles.id`, required)
- `created_at`

---

## 5. Future Extensibility: Bounded Custom Fields (Post-MVP)

When custom fields are added after MVP validation, we will **avoid** complex Entity-Attribute-Value (EAV) tables and instead use a clean hybrid pattern:
1. A **`custom_field_definitions`** table per organisation defining field key, label, target entity, data type (`text`, `number`, `date`, `select`), options and required flag (bounded, e.g., max 10–15 fields per entity).
2. A **`custom_fields` (`jsonb`)** column on target tables (`contacts`, `requests`, `work_items`), validated on the server against the organisation's definitions using dynamically constructed Zod schemas.

This gives businesses real customisation without letting users mutate actual PostgreSQL table schemas.

---

## 6. Row Level Security (RLS) & Cross-Tenant Integrity Rules

### Standard RLS Helper Functions (Conceptual)
To keep RLS policies readable, consistent and fast, we will define small PostgreSQL helper functions (marked `SECURITY DEFINER` with safe, fixed `search_path`):
- `is_org_member(org_id uuid)` → returns `true` if `auth.uid()` has an `active` row in `organisation_memberships` for `org_id`.
- `has_org_role(org_id uuid, allowed_roles text[])` → returns `true` if `auth.uid()` has an `active` membership in `org_id` whose `role` is in `allowed_roles`.

### Policy Design Rules
1. **Default Deny:** Every table enables RLS (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`). Without a matching policy, no access is permitted.
2. **SELECT Policies:** Require `is_org_member(organisation_id)`. For sensitive financial tables (such as `payments` or `audit_logs`), restrict `SELECT` to `has_org_role(organisation_id, ARRAY['owner', 'admin'])` if confirmed in role decisions.
3. **INSERT / UPDATE / DELETE Policies:** Always enforce both `USING` and `WITH CHECK` clauses so a user cannot modify a row's `organisation_id` to move data into another organisation.
4. **Cross-Tenant Foreign Key Protection:** Where child rows reference parent rows (e.g., `quotations.contact_id` → `contacts.id`), use composite unique constraints `(id, organisation_id)` and composite foreign keys `(contact_id, organisation_id)` so **PostgreSQL itself rejects** any attempt to link a record from Organisation A to a contact in Organisation B.
5. **Indexing Strategy:** Every business-owned table gets a leading index on `organisation_id` (e.g., `(organisation_id, created_at DESC)` or `(organisation_id, status)`) so multi-tenant queries stay fast as total rows grow across hundreds of organisations.
6. **Storage Bucket Policies:** Supabase Storage policies validate that the first folder segment of `name` equals an `organisation_id` where the user holds an active membership.
