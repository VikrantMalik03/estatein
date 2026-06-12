# Supabase Backend — Setup

The app runs in **two modes**:

- **Demo mode** (default, no keys) — data lives in the browser (localStorage). Everything works for demos.
- **Backend mode** — once you add Supabase keys, login is enforced and data comes from Postgres.

Follow these steps to switch on the real backend.

---

## 1. Get your keys

In the Supabase dashboard → **Project Settings → API**, copy:

| Value | Goes into `.env.local` as |
|-------|---------------------------|
| Project URL | `NEXT_PUBLIC_SUPABASE_URL` *(already filled)* |
| `anon` / publishable key | `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| `service_role` / secret key | `SUPABASE_SERVICE_ROLE_KEY` |

Paste them into **`web/.env.local`** (the file is already created with placeholders).

## 2. Create the database

In the dashboard → **SQL Editor**, run these files **in order** (copy-paste their contents):

1. `supabase/migrations/0001_init.sql` — tables, enums, signup trigger
2. `supabase/migrations/0002_rls.sql` — row-level security

## 3. Create your account

1. Restart the dev server: `npm run dev`
2. Visit `http://localhost:3000` → you'll be redirected to **`/login`**
3. Click **Create an account**, fill in your name + brokerage name + email + password
4. *(Email confirmation)* — Supabase sends a confirmation link by default. Either click it,
   or turn confirmation off under **Authentication → Providers → Email → "Confirm email" = off**
   for quicker local testing.

On signup, a trigger automatically creates your **organization** and a **profile** (role: `super_admin`).

## 4. Load the demo data (optional)

After you've signed up at least once, run `supabase/seed.sql` in the SQL Editor.
It loads the Indian sample data (properties, leads, deals, rooms, bookings…) into your org.

---

## How it's wired

- **Clients:** `src/lib/supabase/{client,server}.ts` (browser + server, `@supabase/ssr`)
- **Route protection:** `src/proxy.ts` (Next.js 16's renamed Middleware) → `src/lib/supabase/proxy.ts`
- **Auth pages:** `src/app/(auth)/login`, `src/app/(auth)/signup`
- **Auth routes:** `src/app/auth/callback` (email confirm), `src/app/auth/signout`
- **Current user:** `src/lib/auth-context.tsx` → shown in the top bar
- **Data layer (Server Actions):** `src/lib/db/leads.ts` + `src/app/(app)/actions.ts` — the
  template the other entities will follow.

> **Note:** This step delivers the **database schema + authentication**. The app pages still read
> from the demo store; migrating each page to the Supabase queries above is the next step.

## Security

The `service_role` key is **server-only** — never import it into client code.
RLS ensures every query is automatically scoped to the signed-in user's organization.
