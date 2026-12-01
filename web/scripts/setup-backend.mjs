/**
 * One-time backend bootstrap (run with the service/secret key).
 *   1. Create the owner login.
 *   2. Put the inventory in the owner's organization.
 *   3. Seed the real Supremework inventory (no dummy data).
 *
 * Prerequisite: run supabase/setup.sql AND supabase/coworking.sql in the
 * Supabase SQL editor first, so the coworking columns exist.
 *
 * Idempotent: re-running wipes & re-seeds the org's operational data and
 * reuses the existing owner.
 *
 *   node scripts/setup-backend.mjs
 */
import { readFileSync } from "node:fs";

const env = Object.fromEntries(
  readFileSync(new URL("../.env.local", import.meta.url), "utf8")
    .split("\n")
    .filter((l) => l.includes("=") && !l.trim().startsWith("#"))
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    })
);
const URL_ = env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = env.SUPABASE_SERVICE_ROLE_KEY;
const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" };

const PASSWORD = "Supremework@2026";

const OWNER = {
  email: "sa@blockland.ae",
  name: "Anuj Kashyap",
  role: "super_admin",
  dept: "Sales",
  org: "Supremework Coworking",
};

const api = async (path, opts = {}) => {
  const r = await fetch(`${URL_}${path}`, { ...opts, headers: { ...H, ...(opts.headers || {}) } });
  const text = await r.text();
  let body;
  try { body = text ? JSON.parse(text) : null; } catch { body = text; }
  return { ok: r.ok, status: r.status, body };
};

// Create (or fetch existing) confirmed auth user; returns its profile row.
async function ensureUser(u) {
  const create = await api("/auth/v1/admin/users", {
    method: "POST",
    body: JSON.stringify({
      email: u.email,
      password: PASSWORD,
      email_confirm: true,
      user_metadata: { full_name: u.name, org_name: u.org || "Supremework Coworking" },
    }),
  });
  if (!create.ok && create.status !== 422 && !String(create.body?.msg || "").includes("already")) {
    if (create.status !== 422) console.log(`   note creating ${u.email}: ${create.status} ${JSON.stringify(create.body).slice(0, 120)}`);
  }
  await new Promise((r) => setTimeout(r, 400));
  const prof = await api(`/rest/v1/profiles?email=eq.${encodeURIComponent(u.email)}&select=id,org_id`);
  const p = prof.body?.[0];
  // An existing user keeps its old password unless we set it explicitly.
  if (!create.ok && p?.id) {
    const upd = await api(`/auth/v1/admin/users/${p.id}`, {
      method: "PUT",
      body: JSON.stringify({ password: PASSWORD, email_confirm: true }),
    });
    if (!upd.ok) console.log(`   note resetting password for ${u.email}: ${upd.status}`);
  }
  return p;
}

async function main() {
  console.log("→ Creating owner account…");
  const owner = await ensureUser(OWNER);
  if (!owner) throw new Error("Owner profile not found after creation — check the signup trigger.");
  const ORG = owner.org_id;
  console.log(`   owner profile ${owner.id}  org ${ORG}`);

  // Normalise owner role/name + org name.
  await api(`/rest/v1/profiles?id=eq.${owner.id}`, {
    method: "PATCH",
    body: JSON.stringify({ full_name: OWNER.name, role: OWNER.role, department: OWNER.dept }),
  });
  await api(`/rest/v1/organizations?id=eq.${ORG}`, {
    method: "PATCH",
    body: JSON.stringify({ name: OWNER.org }),
  });

  // ---- wipe this org's operational data so re-runs are clean ----
  console.log("→ Clearing existing data for this org…");
  for (const t of ["emails", "room_bookings", "conference_rooms", "site_visits", "deals", "activities", "notifications", "leads", "properties"]) {
    await api(`/rest/v1/${t}?org_id=eq.${ORG}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
  }

  const insert = async (table, rows) => {
    const allKeys = [...new Set(rows.flatMap((r) => Object.keys(r)))];
    const norm = rows.map((r) => Object.fromEntries(allKeys.map((k) => [k, r[k] ?? null])));
    const res = await api(`/rest/v1/${table}`, { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify(norm) });
    if (!res.ok) throw new Error(`insert ${table} failed: ${res.status} ${JSON.stringify(res.body).slice(0, 250)}`);
    return res.body;
  };

  console.log("→ Seeding inventory (Supremework Coworking)…");
  await insert("properties", [
    {
      org_id: ORG,
      name: "Supremework Coworking",
      city: "Noida",
      sector: "Film City, Sector 16A",
      address: "Plot no. FC-24, Mindmill Corporate Tower, 2nd Floor, Film City, Sector-16A, Noida",
      type: "Coworking",
      total_seats: 337,
      occupied_seats: 64,
      price_per_seat: 9500,
      price_note: "+GST",
      distance_from_metro: "500 m from Sector 18 metro",
      amenities: [
        "Unlimited tea & coffee", "Air conditioning", "Wi-Fi", "Power backup",
        "Housekeeping", "Printing", "Meeting room credits", "Conference room credits",
      ],
      contact_name: "Anuj Kashyap",
      contact_phone: "8826250824",
      status: "Available",
      image: "from-indigo-500 to-blue-500",
    },
  ]);

  console.log("\n✅ Backend ready (real inventory, no dummy data).");
  console.log("──────────────────────────────────────────");
  console.log(`   Login:    ${OWNER.email}`);
  console.log(`   Password: ${PASSWORD}`);
  console.log("──────────────────────────────────────────");
}

main().catch((e) => { console.error("\n💥", e.message); process.exit(1); });
