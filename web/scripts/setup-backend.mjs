/**
 * One-time backend bootstrap (run with the service/secret key).
 *   1. Create the owner login + a demo team (confirmed auth users).
 *   2. Put the whole team in one organization.
 *   3. Seed the Indian demo data into that organization.
 *
 * Idempotent: re-running wipes & re-seeds the org's operational data and
 * reuses existing users.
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

const PASSWORD = "Estatein@2026";

// Dates relative to "today" so the calendar/booking views are always populated.
const pad = (n) => String(n).padStart(2, "0");
const isoOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const BASE = new Date(); BASE.setHours(0, 0, 0, 0);
const day = (offset) => { const d = new Date(BASE); d.setDate(d.getDate() + offset); return isoOf(d); };

const OWNER = { email: "sa@blockland.ae", name: "Neha Gupta", role: "super_admin", dept: "Operations", org: "Estatein Realty" };
const TEAM = [
  { email: "priya@estatein.in", name: "Priya Sharma", role: "manager", dept: "Commercial" },
  { email: "rahul@estatein.in", name: "Rahul Verma", role: "employee", dept: "Commercial" },
  { email: "ananya@estatein.in", name: "Ananya Iyer", role: "employee", dept: "Residential" },
  { email: "vikram@estatein.in", name: "Vikram Singh", role: "employee", dept: "Residential" },
];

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
      user_metadata: { full_name: u.name, org_name: u.org || "Estatein Realty" },
    }),
  });
  if (!create.ok && create.status !== 422 && !String(create.body?.msg || "").includes("already")) {
    // 422 / "already registered" is fine; anything else is a real error.
    if (create.status !== 422) console.log(`   note creating ${u.email}: ${create.status} ${JSON.stringify(create.body).slice(0, 120)}`);
  }
  // Give the signup trigger a moment.
  await new Promise((r) => setTimeout(r, 400));
  const prof = await api(`/rest/v1/profiles?email=eq.${encodeURIComponent(u.email)}&select=id,org_id`);
  return prof.body?.[0];
}

async function main() {
  console.log("→ Creating owner account…");
  const owner = await ensureUser(OWNER);
  if (!owner) throw new Error("Owner profile not found after creation — check the signup trigger.");
  const ORG = owner.org_id;
  console.log(`   owner profile ${owner.id}  org ${ORG}`);

  // Normalise owner role/name (trigger defaults may differ).
  await api(`/rest/v1/profiles?id=eq.${owner.id}`, {
    method: "PATCH",
    body: JSON.stringify({ full_name: OWNER.name, role: OWNER.role, department: OWNER.dept }),
  });

  console.log("→ Creating demo team…");
  for (const t of TEAM) {
    const p = await ensureUser(t);
    if (!p) { console.log(`   ❌ ${t.email} profile missing`); continue; }
    const strayOrg = p.org_id;
    // Move them into the owner's org + fix role/department.
    await api(`/rest/v1/profiles?id=eq.${p.id}`, {
      method: "PATCH",
      body: JSON.stringify({ org_id: ORG, full_name: t.name, role: t.role, department: t.dept }),
    });
    // Remove their now-empty stray org.
    if (strayOrg && strayOrg !== ORG) {
      await api(`/rest/v1/organizations?id=eq.${strayOrg}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
    }
    console.log(`   ✓ ${t.name} (${t.role})`);
  }

  // ---- wipe this org's operational data so re-runs are clean ----
  console.log("→ Clearing existing demo data for this org…");
  for (const t of ["room_bookings", "conference_rooms", "site_visits", "deals", "activities", "notifications", "leads", "properties"]) {
    await api(`/rest/v1/${t}?org_id=eq.${ORG}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
  }

  const insert = async (table, rows) => {
    // PostgREST bulk insert requires every row to have the same keys.
    const allKeys = [...new Set(rows.flatMap((r) => Object.keys(r)))];
    const norm = rows.map((r) => Object.fromEntries(allKeys.map((k) => [k, r[k] ?? null])));
    const res = await api(`/rest/v1/${table}`, { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify(norm) });
    if (!res.ok) throw new Error(`insert ${table} failed: ${res.status} ${JSON.stringify(res.body).slice(0, 200)}`);
    return res.body;
  };
  const o = (x) => ({ ...x, org_id: ORG });

  console.log("→ Seeding properties…");
  await insert("properties", [
    o({ name: "Logix Cyber Park", builder: "Logix Group", city: "Noida", area: "Sector 62", type: "Office", carpet_area: 5200, furnishing: "Semi-Furnished", price: 5200000, price_type: "Lease", parking: 6, status: "Available", image: "from-indigo-500 to-blue-500" }),
    o({ name: "Lodha Bellissimo", builder: "Lodha Group", city: "Mumbai", area: "Powai", type: "Apartment", carpet_area: 1850, furnishing: "Furnished", price: 34000000, price_type: "Sale", parking: 2, status: "Available", image: "from-emerald-500 to-teal-500" }),
    o({ name: "Prestige Tech Park", builder: "Prestige Group", city: "Bangalore", area: "Whitefield", type: "Office", carpet_area: 8200, furnishing: "Unfurnished", price: 9800000, price_type: "Lease", parking: 10, status: "Reserved", image: "from-amber-500 to-orange-500" }),
    o({ name: "Brigade Orchards Villa", builder: "Brigade Group", city: "Bangalore", area: "Whitefield", type: "Villa", carpet_area: 4300, furnishing: "Unfurnished", price: 69500000, price_type: "Sale", parking: 3, status: "Available", image: "from-rose-500 to-pink-500" }),
    o({ name: "DLF CyberHub Retail", builder: "DLF Ltd", city: "Delhi", area: "Connaught Place", type: "Retail", carpet_area: 2600, furnishing: "Unfurnished", price: 7400000, price_type: "Lease", parking: 2, status: "Available", image: "from-violet-500 to-purple-500" }),
    o({ name: "Oberoi Three Sixty West", builder: "Oberoi Realty", city: "Mumbai", area: "Lower Parel", type: "Apartment", carpet_area: 2150, furnishing: "Furnished", price: 52000000, price_type: "Sale", parking: 2, status: "Available", image: "from-sky-500 to-cyan-500" }),
    o({ name: "Bhiwandi Logistics Bay", builder: "IndoSpace", city: "Mumbai", area: "Bhiwandi", type: "Warehouse", carpet_area: 12500, furnishing: "Unfurnished", price: 15000000, price_type: "Lease", parking: 8, status: "Available", image: "from-indigo-500 to-blue-500" }),
    o({ name: "Godrej Park Retreat Villa", builder: "Godrej Properties", city: "Pune", area: "Koregaon Park", type: "Villa", carpet_area: 6600, furnishing: "Furnished", price: 148000000, price_type: "Sale", parking: 4, status: "Reserved", image: "from-emerald-500 to-teal-500" }),
  ]);

  console.log("→ Seeding conference rooms…");
  const rooms = await insert("conference_rooms", [
    o({ building: "Logix Cyber Park", address: "Sector 62, Noida", capacity: 12, amenities: ["Projector", "Video Conferencing", "Whiteboard"], status: "Active" }),
    o({ building: "Prestige Tech Park", address: "Whitefield, Bangalore", capacity: 8, amenities: ["TV Screen", "Whiteboard"], status: "Active" }),
    o({ building: "One BKC", address: "Bandra Kurla Complex, Mumbai", capacity: 6, amenities: ["TV Screen", "Video Conferencing"], status: "Active" }),
  ]);
  const logix = rooms.find((r) => r.building === "Logix Cyber Park").id;
  const prestige = rooms.find((r) => r.building === "Prestige Tech Park").id;
  const bkc = rooms.find((r) => r.building === "One BKC").id;

  console.log("→ Seeding leads…");
  await insert("leads", [
    o({ name: "Ahuja Industries", company: "Ahuja Industries Pvt Ltd", email: "procurement@ahujaind.in", mobile: "+91 98200 17788", property_type: "Office", location: "Noida Sector 62", area: "5,000 sqft", budget: 4800000, purpose: "Lease", stage: "New", source: "Email", assigned_to: "Rahul Verma", missing_info: ["Budget", "Timeline"], created_at: "2026-06-11", last_contact: "2026-06-11" }),
    o({ name: "Nisha Rao", email: "nisha.rao@gmail.com", mobile: "+91 99300 21145", property_type: "Apartment", location: "Powai, Mumbai", area: "1,800 sqft", budget: 32000000, purpose: "Purchase", stage: "Qualified", source: "Website", assigned_to: "Ananya Iyer", created_at: "2026-06-10", last_contact: "2026-06-11" }),
    o({ name: "Zenith Tech", company: "Zenith Tech Solutions", email: "admin@zenithtech.in", mobile: "+91 80451 31200", property_type: "Office", location: "Whitefield, Bangalore", area: "8,000 sqft", budget: 9600000, purpose: "Lease", stage: "Contacted", source: "Email", assigned_to: "Priya Sharma", created_at: "2026-06-09", last_contact: "2026-06-11" }),
    o({ name: "Arjun Mehta", email: "arjun.mehta@outlook.com", mobile: "+91 97778 44104", property_type: "Villa", location: "Whitefield, Bangalore", area: "4,200 sqft", budget: 68000000, purpose: "Purchase", stage: "Site Visit", source: "Manual", assigned_to: "Vikram Singh", created_at: "2026-06-06", last_contact: "2026-06-10" }),
    o({ name: "Bright Retail Co.", company: "Bright Retail Co.", email: "leasing@brightretail.in", mobile: "+91 98101 96633", property_type: "Retail", location: "Connaught Place, Delhi", area: "2,500 sqft", budget: 7200000, purpose: "Lease", stage: "Negotiation", source: "Email", assigned_to: "Rahul Verma", created_at: "2026-06-02", last_contact: "2026-06-11" }),
    o({ name: "Fatima Sheikh", email: "fatima.sheikh@gmail.com", mobile: "+91 90040 22995", property_type: "Apartment", location: "Lower Parel, Mumbai", area: "2,100 sqft", budget: 51000000, purpose: "Purchase", stage: "Proposal Sent", source: "Website", assigned_to: "Ananya Iyer", created_at: "2026-05-28", last_contact: "2026-06-09" }),
    o({ name: "Quantum Labs", company: "Quantum Labs Pvt Ltd", email: "ops@quantumlabs.in", mobile: "+91 40882 77410", property_type: "Office", location: "HITEC City, Hyderabad", area: "3,200 sqft", budget: 3600000, purpose: "Lease", stage: "Qualified", source: "Email", assigned_to: "Priya Sharma", created_at: "2026-06-08", last_contact: "2026-06-10" }),
    o({ name: "Cedar Foods", company: "Cedar Foods Trading", email: "facilities@cedarfoods.in", mobile: "+91 22209 99812", property_type: "Warehouse", location: "Bhiwandi, Mumbai", area: "12,000 sqft", budget: 14400000, purpose: "Lease", stage: "New", source: "Email", assigned_to: "Rahul Verma", missing_info: ["Lease/Purchase"], created_at: "2026-06-12", last_contact: "2026-06-12" }),
  ]);

  console.log("→ Seeding deals…");
  await insert("deals", [
    o({ client: "Vertex Capital", property: "Prestige Tech Park", amount: 9600000, brokerage: 480000, closing_date: "2026-06-09", status: "Won", employee: "Priya Sharma" }),
    o({ client: "Nisha Rao", property: "Lodha Bellissimo", amount: 33000000, brokerage: 660000, closing_date: "2026-06-05", status: "Won", employee: "Ananya Iyer" }),
    o({ client: "Stellar Foods", property: "Bhiwandi Logistics Bay", amount: 14400000, brokerage: 720000, closing_date: "2026-05-30", status: "Won", employee: "Rahul Verma" }),
    o({ client: "Karan Bhatia", property: "Oberoi Three Sixty West", amount: 0, brokerage: 0, closing_date: "2026-05-27", status: "Lost", employee: "Vikram Singh", lost_reason: "Competitor" }),
    o({ client: "Horizon Media", property: "Logix Cyber Park", amount: 4800000, brokerage: 240000, closing_date: "2026-05-22", status: "Won", employee: "Rahul Verma" }),
    o({ client: "Aisha Mansoor", property: "Brigade Orchards Villa", amount: 0, brokerage: 0, closing_date: "2026-05-18", status: "Lost", employee: "Vikram Singh", lost_reason: "Budget Issue" }),
  ]);

  console.log("→ Seeding site visits…");
  await insert("site_visits", [
    o({ property: "Lodha Bellissimo", client: "Nisha Rao", employee: "Ananya Iyer", visit_date: day(0), visit_time: "16:00", area: "Powai, Mumbai" }),
    o({ property: "Brigade Orchards Villa", client: "Arjun Mehta", employee: "Vikram Singh", visit_date: day(1), visit_time: "11:00", area: "Whitefield, Bangalore" }),
    o({ property: "Logix Cyber Park", client: "Zenith Tech", employee: "Priya Sharma", visit_date: day(1), visit_time: "14:30", area: "Sector 62, Noida" }),
    o({ property: "Oberoi Three Sixty West", client: "Fatima Sheikh", employee: "Ananya Iyer", visit_date: day(2), visit_time: "10:00", area: "Lower Parel, Mumbai" }),
  ]);

  console.log("→ Seeding room bookings…");
  await insert("room_bookings", [
    o({ room_id: logix, title: "Zenith Tech — lease walkthrough", company: "Zenith Tech Solutions", employee: "Priya Sharma", booking_date: day(0), start_time: "09:30", end_time: "10:30", status: "Booked" }),
    o({ room_id: logix, title: "Team pipeline review", employee: "Rahul Verma", booking_date: day(0), start_time: "11:00", end_time: "12:00", status: "Booked" }),
    o({ room_id: logix, title: "Ahuja Industries — proposal", company: "Ahuja Industries Pvt Ltd", employee: "Rahul Verma", booking_date: day(0), start_time: "14:00", end_time: "15:30", status: "Booked" }),
    o({ room_id: prestige, title: "Quantum Labs intro call", company: "Quantum Labs Pvt Ltd", employee: "Priya Sharma", booking_date: day(0), start_time: "10:00", end_time: "11:00", status: "Booked" }),
    o({ room_id: bkc, title: "Nisha Rao — closing", company: "Private client", employee: "Ananya Iyer", booking_date: day(0), start_time: "13:00", end_time: "14:00", status: "Booked" }),
    o({ room_id: logix, title: "Cedar Foods site briefing", company: "Cedar Foods Trading", employee: "Rahul Verma", booking_date: day(1), start_time: "10:00", end_time: "11:00", status: "Booked" }),
  ]);

  console.log("→ Seeding activities + notifications…");
  await insert("activities", [
    o({ type: "AI", title: "Requirement extracted from email", detail: "Ahuja Industries — 5,000 sqft office, Noida Sector 62, Lease", employee: "System" }),
    o({ type: "Email", title: "Follow-up email sent", detail: "Asked Cedar Foods for lease vs. purchase preference", employee: "Rahul Verma" }),
    o({ type: "Call", title: "Call completed", detail: "Discussed budget with Zenith Tech Solutions (12 min)", employee: "Priya Sharma" }),
  ]);
  await insert("notifications", [
    o({ user_id: owner.id, title: "New lead from email", detail: "Cedar Foods — warehouse enquiry, Bhiwandi", read: false }),
    o({ user_id: owner.id, title: "Missing info detected", detail: "Ahuja Industries lead is missing budget & timeline", read: false }),
    o({ user_id: owner.id, title: "Booking confirmed", detail: "Logix Cyber Park room booked 2:00–3:30 PM", read: true }),
  ]);

  console.log("\n✅ Backend ready.");
  console.log("──────────────────────────────────────────");
  console.log(`   Login:    ${OWNER.email}`);
  console.log(`   Password: ${PASSWORD}`);
  console.log("   (demo team shares the same password)");
  console.log("──────────────────────────────────────────");
}

main().catch((e) => { console.error("\n💥", e.message); process.exit(1); });
