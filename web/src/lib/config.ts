/**
 * Central feature detection for the Supabase backend.
 *
 * The app runs in two modes:
 *  - "demo"     — no Supabase env configured → the client-side mock store
 *                 (src/lib/store.tsx) drives everything. Nothing breaks.
 *  - "backend"  — env configured → auth is enforced and data comes from
 *                 Supabase (Postgres + Auth).
 *
 * This lets us ship the full backend scaffold while keeping the demo
 * working until you paste your keys into .env.local.
 */

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function isPlaceholder(v?: string) {
  return !v || v.includes("PASTE_") || v.includes("your-") || v.trim() === "";
}

export const SUPABASE_URL = url ?? "";
export const SUPABASE_ANON_KEY = anon ?? "";

/** True only when real (non-placeholder) Supabase credentials are present. */
export const isSupabaseConfigured =
  !isPlaceholder(url) && !isPlaceholder(anon);
