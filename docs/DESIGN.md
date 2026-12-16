# JobFlow — UX & Interface Design Direction

> **Document Status:** Initial UX and design system specification (created 2026-12-16).
> **Note:** Wireframes and clickable prototypes will be validated with business owners during Phase 1 before frontend implementation starts.

---

## 1. Core UX Principles

JobFlow is built for busy, non-technical business owners and their staff — often switching between an office laptop and a smartphone on the move.

1. **Calm clarity over ERP clutter:** Never show 40 menu items at once. Only display modules the organisation has enabled and actions the current user's role permits.
2. **Immediate usefulness via defaults:** A newly signed-up owner should reach a working workspace in under 5 minutes through a guided preset setup — never an empty configuration maze.
3. **Mobile-first for action, desktop-optimised for planning:** Capturing a new enquiry, checking assigned work, updating a status and uploading a photo must feel effortless on a 360px phone screen. Building multi-line quotes, reviewing dashboards and configuring workspace settings should take full advantage of wider screens.
4. **Honest, predictable feedback:** Every screen must explicitly design four states — **Loading**, **Empty**, **Success** and **Error** — plus **Permission Restricted** and **Module Disabled** states where applicable.
5. **Accessible, clear typography for numbers:** Currency amounts, quote totals and balances due must align cleanly (using tabular numerals) and clearly highlight overdue follow-ups or unpaid balances without causing visual noise.

---

## 2. Designing Non-Technical Configurability

Configurability often fails in SMB software because settings screens feel like developer control panels. JobFlow should keep configuration approachable through three patterns:

### A. Guided Onboarding Wizard (First-Run Experience)
A 3-step setup flow on initial workspace creation:
1. **Business Identity:** Business name, logo (optional), currency and default tax rate.
2. **Choose a Starter Preset:** Visual cards explaining common setups (*Service Operations*, *Agency / Projects*, *General Business / Orders*, or *Start Minimal*). Selecting a preset explains in plain English which modules and labels it activates.
3. **Review & Launch:** Simple toggle switches to turn individual modules on/off, then straight into a clean Dashboard with a 3-item "Quick Start" checklist.

### B. Safe Terminology Customisation
When an Admin renames an entity (e.g., changing *Work Item* to *Project* or *Order*), the interface reads from the workspace's terminology config so navigation labels, page titles and primary buttons ("New Project" / "New Order") feel natural to that business.
- *Design guardrail:* Keep custom labels short (e.g., max 20 characters, singular + plural pair) and test common lengths so long words do not break mobile buttons or sidebar layouts.

### C. Module Toggle Experience
In **Settings → Modules**, each module is displayed as a clean card with:
- Plain-language description of what it does.
- Clear On/Off toggle switch.
- Reassurance note when turning a module off: *"Hides this module from your workspace. Existing data is preserved safely and reappears if you turn it back on."*

---

## 3. Navigation & Information Architecture

### Desktop Layout
- **Left Collapsible Sidebar:**
  - Top: Workspace switcher (shows business logo/name; switches workspace if user belongs to multiple).
  - Primary navigation (dynamically filtered by enabled modules and user role):
    - Dashboard
    - Contacts
    - Requests *(configurable label)*
    - Quotations
    - Work *(configurable label: Jobs / Projects / Orders)*
    - Payments *(Owner/Admin)*
    - Catalogue *(Owner/Admin)*
  - Bottom section: Team, Settings *(Owner/Admin)*, and User Profile / Sign Out.
- **Top Header Bar:** Current page title / breadcrumbs, quick search (post-MVP or simple page-level search in MVP), and a primary contextual action button (e.g., `+ New Quotation`).

### Mobile Layout
- **Top Compact Header:** Workspace name, page title and contextual primary action (`+`).
- **Bottom Navigation Bar (4–5 high-frequency destinations):** Dashboard, Requests/Work (prioritising "My Assigned Work" for Staff), Contacts, and a **More** drawer containing remaining enabled modules and Settings.
- Tables automatically adapt on small screens into **clean scannable cards** (never forcing awkward horizontal scrolling for core daily tasks).

---

## 4. Design System Direction

### Foundation
- **Styling:** Tailwind CSS utility classes with consistent design tokens (CSS variables for spacing, border radii and semantic colours).
- **Component Library:** **shadcn/ui** (built on accessible Radix UI primitives). Because shadcn/ui copies clean component code directly into the project rather than locking us into a rigid third-party theme, we maintain full visual consistency and accessibility (keyboard navigation, screen-reader labels, focus traps in modals).

### Visual Direction
- **Neutral, high-contrast operational palette:** Clean white/light-slate backgrounds, dark slate text for legibility even outdoors on a phone screen, and a single restrained primary accent colour for primary actions.
- **Semantic status colours (consistent everywhere):**
  - *Neutral / Slate:* Draft, Pending, Archived
  - *Blue / Info:* Sent, Scheduled, In Progress
  - *Green / Success:* Approved, Completed, Paid
  - *Amber / Warning:* Follow-up Due Soon, Partially Paid
  - *Red / Danger:* Overdue Follow-up, Declined, Cancelled, Unpaid Past Due
- **Print / PDF Design:** Branded Quotation PDFs use a crisp, minimalist black-and-white-friendly layout with the organisation's logo and business header so they look professional both on a WhatsApp screen and when printed.

---

## 5. Required Interface States (Mandatory Checklist per Screen)

Every view built during implementation must account for:
1. **Loading State:** Subtle skeleton placeholders matching the content layout (avoid jarring full-screen spinners or layout jumps).
2. **Empty State:** Friendly explanation + single clear action button (e.g., *"No quotations yet — create your first quotation to generate a branded PDF"*).
3. **Filtered Empty State:** Distinct from true empty state (*"No requests match your filters — Clear filters"*).
4. **Error State:** Human-readable message explaining what went wrong and a clear retry action — never raw stack traces or technical database error codes.
5. **Form Validation State:** Inline field-level error messages next to the relevant input, preserving entered data so users never lose a long form on a weak mobile connection.
6. **Permission / Module-Off State:** Clear, polite notice if a user visits a bookmarked URL for a disabled module or restricted Admin screen, with a link back to the Dashboard.

---

## 6. Key MVP Screens to Prototype First (Phase 1)

Before writing frontend code, we should sketch and walk prospective business owners through **6 core screens**:
1. **Onboarding Preset & Module Selector** (validates non-technical configurability).
2. **Operations Dashboard** (validates whether the daily overview surfaces the right priorities).
3. **Requests List & Quick-Add Drawer** (validates mobile speed for capturing WhatsApp/phone enquiries).
4. **Quotation Builder + Branded PDF Preview** (validates line-item entry, catalogue search, tax and PDF output).
5. **Work Item Detail (Mobile & Desktop)** (validates team assignment, status updates, notes and photo uploads).
6. **Payments Panel & Balance Summary** (validates deposit/partial payment recording and unpaid balance clarity).
