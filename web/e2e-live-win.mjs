/**
 * Comprehensive live-backend E2E for Windows (uses system Chrome).
 * Exercises every page, form, and interactive control against Supabase.
 *   node e2e-live-win.mjs
 */
import { chromium } from "playwright";
import { readFileSync } from "node:fs";

const BASE = "http://localhost:3000";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const EMAIL = "sa@blockland.ae";
const PASSWORD = "Estatein@2026";

// Service-role REST access for end-of-run cleanup (keeps the DB pristine).
const env = Object.fromEntries(
  readFileSync(new URL("./.env.local", import.meta.url), "utf8")
    .split("\n").filter((l) => l.includes("=") && !l.trim().startsWith("#"))
    .map((l) => { const i = l.indexOf("="); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; })
);
const SB = env.NEXT_PUBLIC_SUPABASE_URL, SK = env.SUPABASE_SERVICE_ROLE_KEY;
const cleanup = async (table, col, value) => {
  try {
    await fetch(`${SB}/rest/v1/${table}?${col}=eq.${encodeURIComponent(value)}`, {
      method: "DELETE", headers: { apikey: SK, Authorization: `Bearer ${SK}` },
    });
  } catch { /* ignore */ }
};

// Unique markers for this run (so cleanup is exact + idempotent).
const propMarker = "QA Tower " + Math.floor(Math.random() * 1000000);
const marker = "QA-LEAD-" + Math.floor(Math.random() * 1000000);
const editedName = marker + "-EDITED";
const visitMarker = "QA Visitor " + Math.floor(Math.random() * 1000000);
const dealMarker = "QA Client " + Math.floor(Math.random() * 1000000);
const bookingTitle = "QA booking " + Math.floor(Math.random() * 1000000);
// Random 30-min slot in the late afternoon (avoids seeded morning bookings).
const sh = 16 + Math.floor(Math.random() * 2), sm = Math.random() < 0.5 ? "00" : "30";
const freeStart = `${sh}:${sm}`, freeEnd = `${sh}:${sm === "00" ? "30" : "59"}`;

let pass = 0, fail = 0;
const out = [];
const check = (name, cond, extra = "") => {
  if (cond) { pass++; out.push(`  PASS  ${name}`); }
  else { fail++; out.push(`  FAIL  ${name} ${extra}`); }
};
const visible = async (loc, t = 10000) => {
  try { await loc.first().waitFor({ state: "visible", timeout: t }); return true; }
  catch { return false; }
};

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
const pageErrors = [];
page.on("pageerror", (e) => pageErrors.push(e.message));
page.on("console", (m) => { if (m.type() === "error") pageErrors.push("console: " + m.text()); });

try {
  // ---------------------------------------------------------------- Auth gate
  out.push("[Auth]");
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  check("Unauthed redirected to /login", page.url().includes("/login"));
  await page.getByPlaceholder("you@company.in").fill(EMAIL);
  await page.getByPlaceholder("••••••••").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((u) => !u.toString().includes("/login"), { timeout: 15000 });
  check("Signed in -> left /login", !page.url().includes("/login"));

  // ---------------------------------------------------------------- Dashboard
  out.push("\n[Dashboard]");
  await page.waitForLoadState("networkidle");
  check("KPI Total Brokerage Revenue", await visible(page.getByText("Total Brokerage Revenue")));
  check("Revenue Trend chart", await visible(page.getByText("Revenue Trend").first()));
  check("Lead Pipeline panel", await visible(page.getByText("Lead Pipeline")));
  check("Seeded lead (Ahuja Industries)", await visible(page.getByText("Ahuja Industries")));
  check("Top performer (Priya Sharma)", await visible(page.getByText("Priya Sharma").first()));
  check("INR compact formatting", /₹[\d.]+(L|Cr|K)/.test(await page.content()));

  // ---------------------------------------------------------------- Employees
  out.push("\n[Employees]");
  await page.goto(BASE + "/employees", { waitUntil: "networkidle" });
  for (const n of ["Neha Gupta", "Priya Sharma", "Rahul Verma", "Ananya Iyer", "Vikram Singh"])
    check(`Team member ${n}`, await visible(page.getByText(n), 5000));

  // ---------------------------------------------------------------- Properties
  out.push("\n[Properties]");
  await page.goto(BASE + "/properties", { waitUntil: "networkidle" });
  check("Seeded property (Prestige Tech Park)", await visible(page.getByText("Prestige Tech Park")));
  // Filter
  await page.getByRole("button", { name: "Filter" }).click();
  check("Filter bar shows count", await visible(page.getByText(/of \d+ properties/)));
  await page.locator("select").first().selectOption("Villa");
  await page.waitForTimeout(300);
  check("Filter narrows to villas", await visible(page.getByText("Brigade Orchards Villa")));
  await page.getByRole("button", { name: "Clear" }).click();
  // Add property
  await page.getByRole("button", { name: "Add Property" }).first().click();
  check("Add Property modal opens", await visible(page.getByText("Add a unit to the inventory")));
  await page.getByPlaceholder("e.g. Prestige Tech Park").fill(propMarker);
  await page.getByPlaceholder("e.g. Bangalore").fill("Mumbai");
  await page.getByPlaceholder("5200000").fill("12000000");
  await page.getByRole("button", { name: "Add Property" }).nth(1).click();
  check("New property appears", await visible(page.getByText(propMarker)));
  await page.reload({ waitUntil: "networkidle" });
  check("Property PERSISTS after reload", await visible(page.getByText(propMarker)));
  // Match leads
  await page.getByRole("button", { name: "Match leads" }).first().click();
  check("Match leads modal opens", await visible(page.getByText("Matching Leads")));
  await page.getByRole("button", { name: "Close" }).click();
  // Edit + delete property via card buttons
  const propEdited = propMarker + " B";
  await page.locator("div.rounded-xl", { hasText: propMarker }).first().getByLabel("Edit property").click();
  check("Edit Property modal opens", await visible(page.getByText("Update this listing")));
  await page.getByPlaceholder("e.g. Prestige Tech Park").fill(propEdited);
  await page.getByRole("button", { name: "Save Changes" }).click();
  check("Property renamed via edit", await visible(page.getByText(propEdited)));
  await page.locator("div.rounded-xl", { hasText: propEdited }).first().getByLabel("Delete property").click();
  check("Delete-property confirm opens", await visible(page.getByText("Delete property?")));
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await page.waitForTimeout(800);
  check("Property removed after delete", !(await page.getByText(propEdited).first().isVisible().catch(() => false)));

  // ---------------------------------------------------------------- Leads
  out.push("\n[Leads]");
  await page.goto(BASE + "/leads", { waitUntil: "networkidle" });
  await visible(page.getByText("Ahuja Industries"));
  // Filter
  await page.getByRole("button", { name: "Filter" }).click();
  check("Leads filter shows count", await visible(page.getByText(/of \d+ leads/)));
  await page.locator("select").first().selectOption("Purchase");
  await page.waitForTimeout(300);
  check("Leads filter updates", await visible(page.getByText(/of \d+ leads/)));
  await page.getByRole("button", { name: "Clear" }).click();
  // Create
  await page.getByRole("button", { name: "New Lead" }).first().click();
  check("New Lead modal opens", await visible(page.getByText("Capture an inquiry into the pipeline")));
  await page.getByPlaceholder("e.g. Ahuja Industries").fill(marker);
  await page.getByPlaceholder("e.g. Noida Sector 62").fill("Gurgaon Cyber City");
  await page.getByPlaceholder("4800000").fill("8800000");
  await page.getByRole("button", { name: "Create Lead" }).click();
  check("New lead visible after create", await visible(page.getByText(marker)));
  await page.reload({ waitUntil: "networkidle" });
  check("Lead PERSISTS after reload (DB write)", await visible(page.getByText(marker)));
  // Drag to Qualified
  const qualified = () => page.locator("div.w-72", { has: page.getByRole("heading", { name: "Qualified" }) });
  await page.getByText(marker).first().dragTo(qualified()).catch((e) => out.push(`  warn drag: ${e.message}`));
  await page.waitForTimeout(1500);
  await page.reload({ waitUntil: "networkidle" });
  check("Stage change persists after reload", await visible(qualified().getByText(marker), 6000));

  // Edit the lead (rename)
  await page.locator(".cursor-grab", { hasText: marker }).first().getByLabel("Edit lead").click();
  check("Edit Lead modal opens", await visible(page.getByText("Update this lead's details")));
  await page.getByPlaceholder("e.g. Ahuja Industries").fill(editedName);
  await page.getByRole("button", { name: "Save Changes" }).click();
  check("Lead renamed via edit", await visible(page.getByText(editedName)));
  await page.reload({ waitUntil: "networkidle" });
  check("Edit persists after reload", await visible(page.getByText(editedName)));

  // Delete the lead
  await page.locator(".cursor-grab", { hasText: editedName }).first().getByLabel("Delete lead").click();
  check("Delete-lead confirm opens", await visible(page.getByText("Delete lead?")));
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await page.waitForTimeout(800);
  await page.reload({ waitUntil: "networkidle" });
  check("Lead removed after delete (persisted)", !(await page.getByText(editedName).first().isVisible().catch(() => false)));

  // ---------------------------------------------------------------- Rooms
  out.push("\n[Conference Rooms]");
  await page.goto(BASE + "/rooms", { waitUntil: "networkidle" });
  check("Room loaded (Logix Cyber Park)", await visible(page.getByText("Logix Cyber Park").first()));
  check("Seeded booking on timeline", await visible(page.getByText("Team pipeline review")));
  await page.getByRole("button", { name: "New Booking" }).click();
  check("Booking modal opens", await visible(page.getByText(/Logix Cyber Park ·/)));
  await page.getByPlaceholder("e.g. Client proposal walkthrough").fill(bookingTitle);
  await page.locator('input[type="time"]').first().fill("11:15");
  await page.locator('input[type="time"]').nth(1).fill("11:45");
  await page.waitForTimeout(300);
  check("Conflict detected vs seeded booking", await visible(page.getByText(/Conflicts with/), 4000));
  check("Confirm disabled on conflict", await page.getByRole("button", { name: "Confirm Booking" }).isDisabled());
  // free slot (randomized so re-runs don't collide)
  await page.locator('input[type="time"]').first().fill(freeStart);
  await page.locator('input[type="time"]').nth(1).fill(freeEnd);
  await page.waitForTimeout(300);
  check("Free-slot confirmation shown", await visible(page.getByText(/good to book/)));
  await page.getByRole("button", { name: "Confirm Booking" }).click();
  check("New booking appears on timeline", await visible(page.getByText(bookingTitle).first()));
  // Cancel (delete) the booking via the day list
  await page.locator("div.border-slate-100", { hasText: bookingTitle }).getByLabel("Cancel booking").click();
  check("Cancel-booking confirm opens", await visible(page.getByText("Cancel booking?")));
  await page.locator("button.bg-rose-600", { hasText: "Cancel booking" }).click();
  await page.waitForTimeout(800);
  check("Booking removed after cancel", !(await page.getByText(bookingTitle).first().isVisible().catch(() => false)));

  // ---------------------------------------------------------------- Site Visits
  out.push("\n[Site Visits]");
  await page.goto(BASE + "/site-visits", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Schedule Visit" }).first().click();
  check("Schedule Visit modal opens", await visible(page.getByText("Book a property viewing")));
  await page.getByPlaceholder("e.g. Arjun Mehta").fill(visitMarker);
  await page.getByRole("button", { name: "Schedule Visit" }).nth(1).click();
  check("New site visit appears", await visible(page.getByText(visitMarker)));
  await page.reload({ waitUntil: "networkidle" });
  check("Site visit PERSISTS after reload", await visible(page.getByText(visitMarker)));

  // ---------------------------------------------------------------- Deals
  out.push("\n[Deals]");
  await page.goto(BASE + "/deals", { waitUntil: "networkidle" });
  check("Deals KPIs (Closed Revenue)", await visible(page.getByText("Closed Revenue")));
  check("Seeded deal (Vertex Capital)", await visible(page.getByText("Vertex Capital")));
  // Add a deal
  await page.getByRole("button", { name: "Add Deal" }).first().click();
  check("Add Deal modal opens", await visible(page.getByText("Record a closed deal — won or lost")));
  await page.getByPlaceholder("e.g. Vertex Capital").fill(dealMarker);
  await page.getByPlaceholder("9600000").fill("5000000");
  await page.getByPlaceholder("480000").fill("250000");
  await page.getByRole("button", { name: "Add Deal" }).nth(1).click();
  check("New deal appears", await visible(page.getByText(dealMarker)));
  await page.reload({ waitUntil: "networkidle" });
  check("Deal PERSISTS after reload", await visible(page.getByText(dealMarker)));
  // Delete the deal via the table row
  await page.locator("tr", { hasText: dealMarker }).getByLabel("Delete deal").click();
  check("Delete-deal confirm opens", await visible(page.getByText("Delete deal?")));
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await page.waitForTimeout(800);
  await page.reload({ waitUntil: "networkidle" });
  check("Deal removed after delete (persisted)", !(await page.getByText(dealMarker).first().isVisible().catch(() => false)));

  // ---------------------------------------------------------------- Activities
  out.push("\n[Activities]");
  await page.goto(BASE + "/activities", { waitUntil: "networkidle" });
  check("Activity timeline renders", await visible(page.getByText("Activity Timeline")));

  // ---------------------------------------------------------------- Reports
  out.push("\n[Reports]");
  await page.goto(BASE + "/reports", { waitUntil: "networkidle" });
  check("Reports KPI Pipeline Value", await visible(page.getByText("Pipeline Value")));
  check("Employee Workload panel", await visible(page.getByText("Employee Workload")));

  // ---------------------------------------------------------------- Topbar: search
  out.push("\n[Topbar: global search]");
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.getByPlaceholder("Search leads, properties, localities…").fill("Prestige");
  await page.waitForTimeout(400);
  check("Search shows property hit", await visible(page.getByText("Prestige Tech Park").first()));
  await page.keyboard.press("Escape");

  // ---------------------------------------------------------------- Topbar: notifications
  out.push("\n[Topbar: notifications]");
  const bell = page.locator("header button").filter({ has: page.locator("svg.lucide-bell") });
  await bell.click();
  check("Notifications panel opens", await visible(page.getByText("Notifications")));
  const markRead = page.getByRole("button", { name: "Mark all read" });
  if (await markRead.isVisible().catch(() => false)) {
    await markRead.click();
    await page.waitForTimeout(300);
    check("Mark all read clears unread", !(await markRead.isVisible().catch(() => false)));
  } else out.push("  note: no unread notifications to clear");
  await page.keyboard.press("Escape");

  // ---------------------------------------------------------------- Mobile nav
  out.push("\n[Mobile navigation]");
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  const burger = page.getByRole("button", { name: "Open menu" });
  check("Hamburger visible on mobile", await visible(burger, 5000));
  await burger.click();
  check("Drawer shows nav link", await visible(page.getByRole("link", { name: "Properties" })));
  await page.getByRole("link", { name: "Properties" }).click();
  await page.waitForTimeout(600);
  check("Mobile nav navigates to /properties", page.url().includes("/properties"));
  await page.setViewportSize({ width: 1400, height: 900 });

  // ---------------------------------------------------------------- Sign out
  out.push("\n[Sign out]");
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.locator("header button", { hasText: "Neha Gupta" }).click();
  await page.getByText("Sign out").click();
  await page.waitForURL((u) => u.toString().includes("/login"), { timeout: 10000 }).catch(() => {});
  check("Signed out -> /login", page.url().includes("/login"));

} catch (err) {
  out.push(`\nFATAL: ${err.message}\n${err.stack}`);
  fail++;
} finally {
  await browser.close();
  // Remove everything this run created so the DB stays pristine.
  await cleanup("leads", "name", marker);
  await cleanup("leads", "name", editedName);
  await cleanup("properties", "name", propMarker);
  await cleanup("properties", "name", propMarker + " B");
  await cleanup("site_visits", "client", visitMarker);
  await cleanup("room_bookings", "title", bookingTitle);
  await cleanup("deals", "client", dealMarker);
  out.push("\n  cleanup: removed this run's QA records");
  if (pageErrors.length) {
    out.push("\n[Browser runtime errors]");
    for (const e of [...new Set(pageErrors)]) out.push("  ERR  " + e);
  }
  console.log(out.join("\n"));
  console.log(`\n------------------------------\n  RESULT: ${pass} passed, ${fail} failed`);
  process.exit(fail > 0 ? 1 : 0);
}
