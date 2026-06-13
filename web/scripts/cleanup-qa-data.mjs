/** Remove any QA/test records left in the DB by the E2E scripts. */
import { readFileSync } from "node:fs";
const env = Object.fromEntries(
  readFileSync(new URL("../.env.local", import.meta.url), "utf8")
    .split("\n").filter((l) => l.includes("=") && !l.trim().startsWith("#"))
    .map((l) => { const i = l.indexOf("="); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; })
);
const URL_ = env.NEXT_PUBLIC_SUPABASE_URL, KEY = env.SUPABASE_SERVICE_ROLE_KEY;
const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, Prefer: "return=representation" };

const del = async (table, col, pattern) => {
  const r = await fetch(`${URL_}/rest/v1/${table}?${col}=ilike.${encodeURIComponent(pattern)}`, { method: "DELETE", headers: H });
  const body = await r.json().catch(() => []);
  console.log(`  ${table}.${col} ~ "${pattern}": deleted ${Array.isArray(body) ? body.length : "?"} (${r.status})`);
};

console.log("Cleaning QA/E2E test data…");
await del("leads", "name", "QA-LEAD-%");
await del("leads", "name", "LIVE-DB-%");
await del("leads", "name", "E2E%");
await del("properties", "name", "QA Tower%");
await del("properties", "name", "E2E%");
await del("site_visits", "client", "QA Visitor%");
await del("site_visits", "client", "E2E%");
await del("room_bookings", "title", "QA conflict test%");
await del("room_bookings", "title", "E2E%");
await del("room_bookings", "title", "Live conflict test%");
console.log("Done.");
