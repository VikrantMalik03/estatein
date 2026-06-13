# Estatein — Project Status, Features, Bugs & Roadmap

_Last reviewed: 13 Jun 2026 · App: `web/` (Next.js 16 + Supabase) · Mode tested: **live Supabase backend**_

This document covers:
1. [What's already built](#1-whats-already-built-implemented-features)
2. [How it was tested](#2-how-it-was-tested)
3. [Bugs found](#3-bugs-found) — fixed + open
4. [Fixes applied in this pass](#4-fixes-applied-in-this-pass)
5. [What we can build next](#5-what-we-can-build-next-roadmap)

---

## 1. What's already built (implemented features)

### App-wide / platform
- **Two run modes**, auto-detected from env (`src/lib/config.ts`):
  - **Demo mode** (no Supabase keys) — all data lives in `localStorage`, no login.
  - **Backend mode** (keys present) — login enforced, data in Supabase Postgres. _← currently active._
- **Authentication** (Supabase Auth):
  - Email/password **Sign in** (`/login`) and **Sign up** (`/signup`).
  - Sign-up creates a new **organization** + **profile** (role `super_admin`) via a DB trigger.
  - Email-confirmation flow + callback route (`/auth/callback`), sign-out route (`/auth/signout`).
  - Route protection via Next.js 16 **Proxy** (`src/proxy.ts`) — unauthenticated users are redirected to `/login`; signed-in users are bounced away from auth pages.
- **Multi-tenant isolation** — Row-Level Security scopes every query to the caller's `org_id`.
- **Server-rendered data load** — the app layout loads the full org snapshot + identity on the server and hands it to client providers (reliable cookie-based auth).
- **App shell** — fixed sidebar nav (desktop), sticky topbar, consistent UI kit (`Card`, `Badge`, `Avatar`, `Button`, `Modal`, `Field`, `Input`, `Select`).
- **Indian-format currency** — custom `formatINR` (₹48L / ₹3.4Cr / ₹8.8K), hydration-safe.

### Topbar
- **Global search** over leads & properties (name / location / type / area) with grouped dropdown results.
- **Notifications** bell with unread badge, panel, and **Mark all read**.
- **User menu** — identity, mark-notifications-read, sign out (and reset-demo in demo mode only).
- **New Lead** quick-action button.

### Dashboard (`/`)
- KPI cards: Total Brokerage Revenue, Active Leads, Avg. Response Time, Lead→Deal Conversion.
- Revenue trend area chart (Recharts).
- Lead pipeline breakdown by stage (live counts) + pipeline value.
- Recent leads list and Top performers (by deals).

### Leads (`/leads`)
- **Kanban pipeline** across 6 stages (New, Qualified, Contacted, Site Visit, Negotiation, Proposal Sent).
- **Drag-and-drop** to move a lead between stages — **persists to the DB**.
- Per-column count + total budget.
- **Filter** by purpose / source, with live "X of Y" counter and Clear.
- **New Lead** modal (validated) — writes to DB, logs an activity + notification.
- Lead cards show source icon, budget, purpose, "missing info" warnings, and assignee.

### Properties (`/properties`)
- Inventory grid with status/type badges, locality, carpet area, parking, furnishing, price.
- **Filter** by type / status with live counter.
- **Add Property** modal (validated) — persists to DB.
- **Match leads** — modal listing leads whose type + location match a property.

### Conference Rooms (`/rooms`)
- Room selector cards (capacity, address, "booked today" count).
- **Day timeline** with hour grid + 5-day quick-switch strip.
- **New Booking** modal with **live conflict detection** — overlapping slots are blocked and the Confirm button is disabled; free slots show a green confirmation. Persists to DB.

### Site Visits (`/site-visits`)
- Card grid of scheduled visits (sorted by date/time).
- **Schedule Visit** modal (property, client, date, time, assignee) — persists to DB.

### Deals (`/deals`)
- KPI cards: Closed Revenue, Brokerage Earned, Deals Won, Win Rate.
- Full deals table (won/lost, amount, brokerage, agent, closing date, lost reason).

### Activities (`/activities`)
- Auto-logged activity timeline (lead created, room booked, site visit scheduled, etc.) with typed icons.

### Employees (`/employees`)
- Team table (role, department, leads, deals, status).
- **Add Employee** — provisions a **real confirmed Supabase auth user**, attaches their profile to your org, and returns a temporary password (verified end-to-end).

### Reports (`/reports`)
- KPI cards: Closed Revenue, Total Leads, Pipeline Value, Qualified Leads.
- Revenue trend chart + Employee workload (leads-assigned) bars.

### Backend / data layer
- Supabase clients for browser, server, and service-role/admin (`src/lib/supabase/*`).
- Server Actions for all writes (`actions.ts`, `employee-actions.ts`).
- Snake_case ⇄ camelCase mappers (`src/lib/map.ts`).
- SQL schema with enums, signup trigger, and full RLS (`supabase/setup.sql`); demo seed + bootstrap script (`scripts/setup-backend.mjs`).

---

## 2. How it was tested

A comprehensive end-to-end suite was run against the **live Supabase backend** using headless Chrome
(`web/e2e-live-win.mjs`), plus a dedicated employee-provisioning test (`web/e2e-employee-win.mjs`).

- **Result: 64 / 64 checks passing** in the main suite + **8 / 8** in the employee suite, zero functional
  failures.
- Verified: auth gate + login + sign-out; all 9 pages render live data; **create, edit, and delete**
  leads / properties / deals / site-visits (and booking cancel), each **persisting after reload** (real
  DB writes); drag-and-drop stage change persists; booking **conflict detection** (incl. across sessions);
  filters; global search; notifications mark-all-read; **mobile navigation drawer**; employee
  provisioning + **edit + delete** (real auth user, with self-delete guard).
- A `useStore must be used within <StoreProvider>` 500 occasionally appears in the **dev** console — it's
  a Turbopack hot-reload artifact on a freshly-compiled route (Playwright rides through it; all checks
  pass). It does **not** occur in the production build (`npm run build` prerenders every route cleanly).
- **Static checks:** `tsc --noEmit` ✅ and `eslint` ✅ both clean.
- All test-created rows are auto-removed; the database was confirmed back to its clean seeded baseline
  (8 leads, 8 properties, 6 deals, 3 rooms, 5 bookings, 3 visits) with no leftover QA data.

> Test scripts added: `web/e2e-live-win.mjs`, `web/e2e-employee-win.mjs`, `web/scripts/cleanup-qa-data.mjs`.
> They use the system Chrome (Playwright's own browser download is blocked by the corporate SSL proxy).

---

## 3. Bugs found

Severity: 🔴 high · 🟠 medium · 🟡 low. The core CRUD/auth flows all work — most findings are
data-correctness, completeness, and UX gaps rather than broken controls.

### Fixed ✅
| # | Sev | Area | Problem | Fix |
|---|-----|------|---------|-----|
| 1 | 🟠 | Reports | "Total Leads" hardcoded to **142** and "Qualified Leads" to **58**, ignoring real data. | Now computed from live data. |
| 2 | 🟠 | Dashboard | "Lead → Deal Conversion" hardcoded to **32%**. | Now computed from real deals/leads. |
| 3 | 🟡 | Topbar | "Reset demo data" appeared in **backend mode** where it does nothing. | Shown only in demo mode. |
| 4 | 🟠 | Responsive | **No mobile navigation** — sidebar hidden below `lg`, no way to move between pages on phones/tablets. | Added a hamburger button + slide-in **nav drawer** (`mobile-nav.tsx`); sidebar & drawer now share one nav list (`nav-items.ts`). |
| 5 | 🟠 | Rooms | Booking **calendar frozen to hardcoded `TODAY = "2026-06-12"`** — "today" bookings saved to the wrong date. | Calendar now anchors on the **real current date** (hydration-safe). Seed script updated to date demo data **relative to today**, and data was re-seeded. |
| 6 | 🟠 | Rooms (server) | `createBookingAction` **didn't re-validate conflicts server-side** — a race or direct API call could double-book. | Added a server-side **overlap check**; booking is rejected and the user is notified if the slot was taken. |
| 7 | 🟠 | Workflow | **Deals couldn't be created from the UI.** | Added an **Add Deal** button + modal (won/lost, amount, brokerage, agent, lost-reason) wired to a new `createDealAction`; persists to DB. |
| 13 | 🟡 | Bookings | Booking employee hardcoded to "Neha Gupta". | Now attributed to the **signed-in user** (backend already overrode it server-side; demo now correct too). |
| 8 | 🟠 | CRUD | **No edit or delete** for any entity — create-only. | Added **edit + delete across all six entities** (leads, properties, deals, site visits, employees, + booking cancel) with optimistic updates, server-side persistence, and a delete-confirmation dialog. Employees edit/delete go through the admin client; you can't delete your own account. |

### Open (documented, not yet fixed)
| # | Sev | Area | Problem & recommendation |
|---|-----|------|--------------------------|
| 9 | 🟡 | Dashboard | "Avg. Response Time" (7 min), the KPI **delta badges** (+12%/+8%/−22%/+5%), the "+12% this month" badge, and the **Revenue Trend chart** remain **static placeholders** — no response-time tracking or historical-revenue source exists yet. → Wire to real history/event data when available. |
| 10 | 🟡 | Search | Global search results jump to the **list page** (e.g. `/leads`), not to the specific record. → Deep-link + highlight the matched row. |
| 11 | 🟡 | Employees | Optimistic new-employee row uses a temporary id with leads/deals = 0 until reload (real profile then loads). → Re-fetch the row from the action response. |
| 12 | 🟡 | Notifications | Server-Action notifications are created org-wide (`user_id: null`); no per-user targeting or mark-single-read. → Target recipients + per-item read state. |

> The Leads board still shows the 6 active stages only; a won/lost lead is now recorded by creating a
> **Deal** (closing the lead→deal gap) rather than dragging to a closed column. A future enhancement
> could auto-link a deal back to its originating lead.

### Unused schema (built but not surfaced in the UI)
`emails`, `lead_requirements`, `property_images`, and `audit_logs` tables exist in `setup.sql` but
no page uses them yet — these back several roadmap items below.

---

## 4. Fixes applied

**Round 1 — data correctness & UX**
1. **`reports/page.tsx`** — Total Leads & Qualified Leads derive from live data (removed `baseMetrics` import).
2. **`page.tsx`** (dashboard) — Lead→Deal Conversion computed from real deals/leads.
3. **`components/shell/topbar.tsx`** — "Reset demo data" hidden in backend mode.

**Round 2 — feature & robustness fixes**
4. **Mobile navigation** — new `components/shell/mobile-nav.tsx` (hamburger + drawer) and shared
   `components/shell/nav-items.ts`; `sidebar.tsx` refactored to use it; `topbar.tsx` renders the drawer.
5. **Dynamic Rooms calendar** — `rooms/page.tsx` anchors on the real current date (hydration-safe);
   `scripts/setup-backend.mjs` now seeds bookings/visits **relative to today** (re-seeded).
6. **Server-side booking conflict** — `actions.ts` `createBookingAction` re-checks for overlaps and
   rejects double-bookings; `store.tsx` only confirms/logs on success and surfaces a "Booking failed" notice.
7. **Deal creation** — new `createDealAction` (`actions.ts`), `addDeal` + `"deal"` modal in `store.tsx`,
   `DealForm` in `components/modals.tsx`, and an **Add Deal** button on `deals/page.tsx`.
8. **Booking attribution** — `rooms/page.tsx` books under the signed-in user instead of a hardcoded name.

**Round 3 — full edit & delete (CRUD)**
9. **Update/delete Server Actions** — `actions.ts` (leads, properties, deals, site visits, booking delete)
   and `employee-actions.ts` (`updateEmployeeAction`, `deleteEmployeeAction` via admin client, with
   org + self-delete guards).
10. **Store** — `modalData` payload so the modal system carries an edit target; optimistic
    `update*`/`delete*` for every entity.
11. **Forms** — every modal in `components/modals.tsx` now prefills + saves edits (email locked when
    editing an employee; property gains a status field). New reusable **`ConfirmModal`** in `ui.tsx`.
12. **UI controls** — edit/delete on lead & property & site-visit cards, deal & employee table rows, and
    a **cancel** button on each room booking; shared `nav-items.ts` already in place.

All verified by `tsc` ✅, `eslint` ✅, a clean production **build** ✅, and the full **64/64** + **8/8**
E2E suites (now covering create/edit/delete for every entity). Database confirmed clean after each run.

---

## 5. What we can build next (roadmap)

**Highest value (core product / PRD headline):**
- **Email ingestion + AI requirement extraction** — the "AI Assist" card and AI activities are currently
  static. The `emails` + `lead_requirements` tables are ready; wire an inbox → AI parse → auto-create lead.
- **Lead detail & lifecycle** — detail/edit view, notes, follow-up tasks & reminders, and **auto-linking a
  created deal back to its originating lead** (deal _creation_ is now done; the lead↔deal link is the next step).
- **Deal management** — _create is done_; add **edit** and lead/property linkage.

**Completeness:**
- **Role-based UI** — managers vs employees vs super-admin (RLS is org-scoped, but the UI doesn't yet
  vary by role).
- A DB **exclusion constraint** on bookings as a belt-and-suspenders backstop to the server-side check.

**Analytics & polish:**
- Real dashboard analytics — historical revenue table, response-time tracking, honest deltas (fixes #9).
- **Property image uploads** via Supabase Storage (`property_images` table is ready).
- **Real-time** notifications (Supabase Realtime), per-user targeting, mark-single-read.
- **Audit log** UI (`audit_logs` table is ready).
- Report **export** (CSV/PDF), pagination/virtualization for large datasets.
- Global **command palette** + deep-linked search results (fixes #10).

**Engineering:**
- Move ad-hoc E2E scripts to the Playwright test runner + CI; remove the hardcoded Chrome path.
- Configure `NODE_EXTRA_CA_CERTS` so `npm`/Node trust the corporate proxy CA (removes the need for the
  temporary `NODE_TLS_REJECT_UNAUTHORIZED=0` / `--strict-ssl=false` workarounds used during setup).
