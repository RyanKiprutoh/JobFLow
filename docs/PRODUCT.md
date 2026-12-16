# JobFlow — Product Strategy

> **Document Status:** Working product strategy (reset and aligned on 2026-12-16).
> **Important:** Where market claims or pricing are discussed below, verified external facts are cited separately from our own conclusions and unvalidated hypotheses.

---

## 1. Product Vision

### What JobFlow Is
JobFlow is a **modular, configurable business operations platform** that enables small and medium-sized businesses (SMBs) to manage customers, incoming requests, quotations, active work, team collaboration and payments in one structured workspace — without needing custom software development or a complex enterprise ERP.

### Who It Serves (Long-Term)
Growing businesses across multiple industries (typically 2–50 employees — *hypothesis*) that have outgrown WhatsApp, spreadsheets and disconnected notes, yet find traditional ERPs too heavy, expensive or difficult to set up.

### The Core Problem It Solves
Small businesses rarely fail from a lack of demand alone; they leak revenue and waste management time through operational fragmentation:
- Customer enquiries arrive via WhatsApp, phone, email and walk-ins — and get forgotten.
- Quotations are built inconsistently in Word or Excel, with no reliable tracking of what was sent or approved.
- Once a customer says "yes," details get lost in handoff between the owner, office staff and delivery team.
- Owners lack a live view of what work is in progress, who is responsible, and which customers still owe money.

### Why a Business Would Pay (Value Proposition Hypothesis)
JobFlow aims to give non-technical business owners **one calm, structured operational hub** that:
1. Adapts to their business terminology and needed modules in minutes rather than months.
2. Reduces dropped enquiries and uncollected balances.
3. Replaces scattered spreadsheets and chat threads without forcing an intimidating enterprise ERP workflow.

*(Unvalidated hypothesis: must be tested through real customer interviews.)*

---

## 2. Critical Assessment: Is an Industry-Agnostic Platform Viable?

To build a real commercial business, we must be honest about both the opportunity and the real traps of building an industry-agnostic platform.

### Where Industry-Agnostic Platforms Work Well
Across many industries — agencies, consultancies, contractors, B2B suppliers, repair/maintenance shops, event/production companies, logistics coordinators and professional service firms — a surprisingly large core of commercial operations is structurally identical:

```
Contact / Account  →  Incoming Request / Deal  →  Quote / Proposal  →  Active Work / Order  →  Payment / Collection
```

Standardising this operational spine while allowing businesses to adjust **labels, statuses, catalogues and active modules** is technically achievable and commercially proven by existing horizontal software categories.

### Where "Industry-Agnostic" Breaks Down (Hard Limits)
A single platform **cannot** realistically serve every business type equally well, especially in its first few versions. Major categories require deeply specialised capabilities that cannot be solved with simple configuration:
- **Restaurants & hospitality:** High-speed Point of Sale (POS), table maps, kitchen display systems, ingredient recipe costing.
- **High-volume retail / supermarkets:** Barcode scanners, offline-first cash registers, complex multi-warehouse SKU inventory.
- **Regulated healthcare / legal:** Electronic Health Records (EHR), statutory compliance, trust accounting.
- **Heavy manufacturing:** Multi-level Bills of Materials (BOM), shop-floor machine scheduling, supply-chain MRP.
- **Statutory accounting:** Full double-entry general ledger, country-specific tax filing and payroll compliance.

### Strategic Conclusion
**JobFlow should be industry-agnostic across "client-to-delivery" operations, NOT an attempt to build a universal ERP for every business model on earth.** Keeping the product focused on commercial & operational workflow (contacts → requests → quotes → work delivery → payment tracking) makes it broad enough to serve many industries while remaining buildable and maintainable.

---

## 3. Competitive Landscape & Market Categories

JobFlow enters a mature, competitive software market. Understanding existing categories helps clarify where JobFlow can realistically differentiate — and where competing head-on would fail.

### Verified Competitor Landscape (External Research)

1. **Modular All-in-One ERPs (e.g., Odoo, Zoho One, ERPNext)**
   - **Odoo:** Offers a modular app-store architecture covering CRM, Sales, Inventory, Accounting, Manufacturing and HR. Pricing includes a "One App Free" tier, a Standard plan (~USD 24.90–31+/user/month depending on region and billing cycle) giving access to all standard apps, and a Custom plan (~USD 49–61+/user/month) adding Odoo Studio no-code customisation and multi-company support. In practice, many small businesses still hire implementation partners (often USD 3,000–15,000+) to configure workflows and migrate data *(Sources: odoo.com, candidroot.com, facturaz.es)*.
   - **Zoho One:** Bundles 50+ apps (CRM, Bigin, Books, Invoice, Desk, Projects, People, Creator). Pricing uses either an All-Employee model (~USD 37/employee/month annually, requiring licenses for *every* payroll employee) or a Flexible User model (~USD 90/user/month annually), alongside lighter starter bundles (~USD 9–11/user/month in some regions) *(Sources: zoho.com, lafundertech.com, activepieces.com)*.
   - **ERPNext (Frappe Framework):** Open-source, operations-first ERP with zero per-user licensing fees (paying only for hosting/managed cloud, e.g., USD 20–100/month), deep accounting/inventory/manufacturing, and metadata-driven customisation — but requires technical setup or partner implementation and has a utilitarian UX *(Sources: trustradius.com, openblueprint.io, erpresearch.com)*.

2. **Configurable Work OS / Horizontal Workspace Tools (e.g., monday.com)**
   - **monday.com Work OS:** Highly flexible board-based workflow platform priced per seat (typically ~USD 9–19/seat/month annually with a 3-seat minimum across Basic/Standard/Pro tiers; separate CRM/Dev product lines). Strong for internal task tracking and custom columns, but requires teams to assemble their own quoting, billing and client workflows or integrate external apps *(Sources: monday.com, usecarly.com, skofi.tech)*.

3. **All-in-One Client Operations Platforms (e.g., SuiteDash, HoneyBook)**
   - **SuiteDash:** Flat-rate pricing with unlimited staff and contacts (Start USD 19/month, Thrive USD 49/month, Pinnacle USD 99/month), centred on white-labelled client portals, CRM, projects and invoicing *(Sources: suitedash.com, assembly.com)*.
   - **HoneyBook:** Built for solo operators and small client-service agencies (Starter USD 29/month, Essentials USD 49/month, Premium USD 109/month annually, plus payment processing fees), focusing on client intake, proposals, contracts and online payments *(Sources: honeybook.com, assembly.com, simply.coach)*.

4. **Front-Office CRMs (e.g., HubSpot CRM)**
   - Strong inbound marketing and sales pipeline UX with a free entry tier, but professional/enterprise tiers scale steeply per seat, and it stops short of operational delivery, work execution or back-office tracking *(Sources: trustradius.com, erpresearch.com, openblueprint.io)*.

### Strategic Analysis & Positioning Hypothesis (Our Conclusions — Unvalidated)
Based on the verified landscape above, three clear patterns emerge:
- **Heavy ERPs (Odoo, Zoho One, ERPNext)** are powerful and modular, *but* often overwhelm non-technical small businesses with setup friction, fragmented UI across dozens of apps, or expensive partner onboarding.
- **Flexible Work OS tools (monday.com, Notion, Airtable)** are adaptable, *but* give busy owners a blank canvas — forcing them to design spreadsheets and cobble together separate quoting/invoicing tools.
- **US/Western-centric client tools (HoneyBook, Jobber)** often tie value heavily to US card payment rails, high USD per-seat pricing, or narrow freelance/home-service assumptions.

**JobFlow's Proposed Positioning:**
> Sit cleanly between **heavy ERPs** and **blank-canvas boards**: structured enough to work out of the box on day one for managing clients, quotes, work and payments, yet modular and configurable enough (via guided presets, toggleable modules and custom terminology) to fit diverse small businesses without consultants or per-seat pricing shock.

*(Note: Whether local pricing, simplicity, or specific workflow gaps are enough to beat incumbents in your target region is an **unvalidated hypothesis** that must be tested directly in discovery interviews.)*

---

## 4. Product Architecture Concept: Core, Modules & Configuration

To avoid both "rigid single-industry app" and "unmaintainable DIY software builder," JobFlow uses a **three-tier capability model**:

### Tier 1: Shared Platform Core (Always On for Every Workspace)
Standardised infrastructure required by every business regardless of industry:
- **Workspaces & Multi-Tenancy:** Isolated business environments (`organisations`).
- **Authentication & Team Management:** User accounts, invites, employee directory and role-based permissions.
- **Business Profile & Locale Settings:** Company name, logo, contact details, currency, timezone and default tax rate.
- **Module Registry:** Toggle optional modules on or off per workspace (also tied to subscription plan entitlements).
- **Guided Configuration:** Controlled terminology preferences (e.g., calling work items *Jobs*, *Projects* or *Orders*; calling contacts *Customers* or *Clients*) and configurable pipeline/work stages.
- **File Storage & Activity Audit Log:** Secure document/photo attachments and key action history.

### Tier 2: Core Operational Modules (Proposed MVP Set)
Reusable building blocks that solve the most common cross-industry commercial problems:
1. **Contacts & Accounts:** Unified directory of individuals and business clients with linked history.
2. **Requests / Pipeline:** Capturing incoming enquiries/opportunities, assigning owners, setting follow-up dates and tracking conversion stages.
3. **Catalogue:** Reusable list of services and/or products with default unit prices and units.
4. **Quotations / Proposals:** Building line-item quotes with taxes/discounts, exporting clean branded PDFs and tracking approval status.
5. **Work Management:** Converting approved quotes (or creating directly) into trackable work items with assignees, due/scheduled dates, checklists/notes, attachments and completion status.
6. **Payment Tracking:** Recording deposits, partial payments and final settlements against work items/quotes to track exact balances owed.
7. **Operations Dashboard:** Actionable overview of overdue follow-ups, pending quotes, active work and unpaid balances.

### Tier 3: Optional & Future Modules (Activated by Need / Plan Tier)
Modules intentionally postponed beyond v1 so the initial release stays sharp and reliable:
- **Scheduling & Calendar View:** Team calendar, conflict checking and resource allocation.
- **Formal Invoicing & Recurring Billing:** Standalone invoice documents, recurring retainers and payment reminders.
- **Client Portal:** Branded external links for customers to review/approve quotes and check work progress.
- **Basic Inventory / Stock:** Simple item quantities and stock deduction on orders/jobs.
- **Workflow Automations:** Rule-based triggers (e.g., "when quote is approved, notify manager and create work item").
- **Time & Expense Tracking:** Billable hours and job/project cost tracking against quoted revenue.
- **Advanced Reporting:** Revenue trends, conversion rates and team workload reports.
- **Human-Reviewed AI Helpers:** Draft summaries, follow-up suggestions and operational insights.

### How Non-Technical Owners Configure JobFlow (Without Code)
Instead of exposing complex database builders on day one:
1. **Guided Workspace Setup Wizard:** On signup, the owner selects a **starter template/preset** (e.g., *Service & Field Operations*, *Agency / Consultancy*, *General Business / Orders*, or *Custom*).
2. **Smart Defaults Applied Automatically:** Choosing a preset simply turns on recommended modules, sets sensible terminology (e.g., "Jobs" vs. "Projects"), and seeds default workflow statuses.
3. **Safe Toggles in Settings:** At any time, an Admin can toggle modules on/off, rename key workspace labels, edit status options, and update their catalogue — all without breaking underlying data or needing technical help.
4. **Bounded Custom Fields (Phase 2+):** Once the core is stable, allow workspaces to add a limited number of typed custom fields (text, number, date, dropdown) to Contacts, Requests or Work Items without turning JobFlow into a fragile custom-code platform.

---

## 5. Product Principles

1. **Structured first, configurable second:** A new workspace must be immediately usable within 5 minutes of signup using sensible defaults; configuration enhances it rather than being required before it works.
2. **Modular without fragmentation:** Turning on a module should feel like unlocking another room in the same house — shared contacts, shared search, consistent UI — not jumping between 15 disconnected apps.
3. **Zero-training mobile usability:** Staff on phones must be able to view assignments, log updates and capture enquiries with minimal taps.
4. **No bespoke customer forks:** Every customer runs the same codebase. If one customer requests a feature, it is built only if it strengthens the configurable product for many customers.
5. **Honest boundaries:** Say "no" to full accounting, POS or deep manufacturing until (or unless) the business scales far beyond early stages.

---

## 6. Market Entry & Discovery Strategy (Recommendations — Not Confirmed)

### The Core Tension
Building an industry-agnostic *architecture* is smart. Trying to market to "every business on earth" on day one is usually fatal because generic marketing resonates with nobody.

### Recommended Approach: Broad Architecture, Focused Discovery
Keep JobFlow's codebase and data model industry-agnostic, while running **structured discovery across 2–3 distinct operational archetypes** to learn where pain and willingness to pay are sharpest:

| Discovery Archetype (Proposed) | Example Businesses | Why Worth Testing |
| :--- | :--- | :--- |
| **Archetype A: Quote-to-Delivery Service Businesses** | Installation firms, maintenance/repair teams, print/signage shops, event production, contractors | Clear enquiry → quote → work delivery → payment pain; high cost of dropped leads. |
| **Archetype B: B2B Agencies & Professional Services** | Marketing/design agencies, IT consultants, engineering/advisory firms | Need client tracking, proposals, project delivery tracking and milestone payments. |
| **Archetype C: Small B2B Supply & Order Operations** | Wholesale suppliers, custom fabricators, equipment vendors | High quote-to-order volume; strong need for catalogue pricing and balance tracking. |

### Validation Process Before Heavy Development
1. **Conduct 15–20 structured owner interviews** across the chosen archetypes (asking about *past* operational failures and current tools, not hypothetical "would you use this?" questions).
2. **Inspect real artefacts:** Ask owners to show anonymised spreadsheets, WhatsApp logs and quote templates they actually use today.
3. **Validate modular overlap:** Identify which workflows are genuinely shared across archetypes versus which are industry-specific traps.
4. **Test with a clickable prototype:** Show a simple interactive prototype (before building full backend code) to 5+ owners and test whether they will commit to a paid or low-fee pilot.
5. **Secure 2–3 pilot commitments** before scaling engineering effort.

---

## 7. Commercial Model (Unvalidated Hypotheses)

### Revenue Model Options to Evaluate

| Model | How It Works | Pros | Risks |
| :--- | :--- | :--- | :--- |
| **Workspace Tier + Included Seats (Recommended Hypothesis)** | Flat monthly fee per workspace tier including e.g. up to 5 / 15 / 30 users, with optional extra-seat packs or add-on modules. | Predictable for SMBs; avoids the "per-seat tax" that makes small teams share logins (like SuiteDash's appeal). | Heavy-usage workspaces need fair resource limits (storage, users). |
| **Per-User Subscription** | Fixed fee per active staff member per month (like monday.com / Odoo). | Revenue scales automatically as customer teams grow. | Small businesses often resist paying per field worker or occasional user and share passwords instead. |
| **Modular Add-Ons** | Core subscription + paid optional modules (e.g., Client Portal, Automations, Inventory). | Aligns price with complexity; lets simple businesses start cheaply. | Too many tiny paid add-ons create billing confusion early on. |
| **Assisted Onboarding Fee (Optional)** | One-off fee for importing existing spreadsheets, configuring templates and training staff. | Generates early cash flow and improves retention during pilot. | Must stay strictly bounded (setup/import only, never custom coding). |

### Initial Commercial Recommendation (Hypothesis Only)
- Start with **2–3 simple workspace tiers** (e.g., *Starter*, *Growth*, *Business*) differentiated by **user limits, storage limits and advanced optional modules**, rather than charging separately for every basic module.
- Avoid a permanent "everything free forever" plan early on; consider a time-limited **free trial (e.g., 14 days)** or paid pilot so you attract serious businesses willing to pay.
- **All actual price points must be validated in customer discovery** based on your target geography and local purchasing power.

---

## 8. What We Deliberately Avoid Building

To protect focus, maintainability and speed to first revenue, JobFlow will **not** build:
- A full double-entry accounting system (integrate/export to accounting software later instead).
- A retail or restaurant Point of Sale (POS) system.
- An unrestricted visual programming / no-code app builder (like Odoo Studio or Zoho Creator) in early releases.
- Custom single-tenant code branches for individual paying clients.
- Automated WhatsApp/SMS marketing blast engines.
- Speculative AI features before the core operational workflow has active paying users.
