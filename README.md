# Estatein — Real Estate Lead Intelligence & Deal Management Platform

An AI-assisted real estate CRM for brokerage firms (Indian market): captures inquiries,
organizes leads, matches properties, manages conference-room bookings, and tracks deals.

> _Never lose a lead. Never miss a follow-up. Never depend on Excel again._

## Repository structure

```
.
├── Real Estate Lead Intelligence PRD v2.md   # Product requirements (Phase 1 + Conference Room Booking)
├── Real Estate Lead Intelligence PRD.pdf      # Original PRD
└── web/                                        # Next.js application
    ├── src/app/                                # App Router pages (dashboard, leads, properties, rooms, …)
    ├── src/components/                         # UI kit + shell (sidebar, topbar) + modals
    ├── src/lib/                                # store, data, Supabase clients, server actions
    ├── supabase/                               # SQL schema, RLS, seed
    └── e2e.mjs                                 # Playwright end-to-end test
```

## Tech stack

Next.js 16 (App Router) · TypeScript · Tailwind v4 · Supabase (Postgres + Auth) · Recharts · lucide-react.

## Getting started

```bash
cd web
npm install
cp .env.example .env.local   # fill in your Supabase keys
npm run dev                  # http://localhost:3000
```

Without Supabase keys the app runs in **demo mode** (data persists in the browser).
To enable the real backend, follow **`web/SUPABASE_SETUP.md`**.

### Tests

```bash
cd web
npm run build && npm run lint
node e2e.mjs                  # drives the UI in headless Chrome (35 checks)
```

## Features

Dashboard · Lead pipeline (drag-and-drop) · Property inventory + matching · **Conference room booking
with conflict detection** · Site visits · Deals · Activity timeline · Employees · Reports · Auth (Supabase).
