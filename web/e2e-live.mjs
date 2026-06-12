import { chromium } from "playwright";

const BASE = "http://localhost:3000";
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const EMAIL = "sa@blockland.ae";
const PASSWORD = "Estatein@2026";

let pass = 0, fail = 0;
const out = [];
const check = (name, cond, extra = "") => {
  if (cond) { pass++; out.push(`  ✅ ${name}`); }
  else { fail++; out.push(`  ❌ ${name} ${extra}`); }
};
// Poll for a locator to become visible (robust against async Supabase loads).
const visible = async (loc, t = 10000) => {
  try { await loc.first().waitFor({ state: "visible", timeout: t }); return true; }
  catch { return false; }
};

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
page.on("pageerror", (e) => out.push(`  ⚠️  PAGE ERROR: ${e.message}`));

try {
  // ---------------------------------------------------------------- Auth gate
  out.push("[Auth]");
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  check("Unauthed redirected to /login", page.url().includes("/login"));

  await page.getByPlaceholder("you@company.in").fill(EMAIL);
  await page.getByPlaceholder("••••••••").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((u) => !u.toString().includes("/login"), { timeout: 15000 });
  check("Signed in → left /login", !page.url().includes("/login"));

  // ----------------------------------------------------- Data from Supabase
  // (We're already on the dashboard after the post-login redirect — assert in
  //  place rather than re-navigating, which would race the session settling.)
  out.push("\n[Dashboard — live data from Supabase]");
  await page.waitForLoadState("networkidle");
  check("Seeded lead loads (Ahuja Industries)", await visible(page.getByText("Ahuja Industries")));
  check("Top performer from profiles (Priya Sharma)", await visible(page.getByText("Priya Sharma")));

  out.push("\n[Employees — from profiles table]");
  await page.goto(BASE + "/employees", { waitUntil: "networkidle" });
  await visible(page.getByText("Rahul Verma"));
  for (const n of ["Neha Gupta", "Priya Sharma", "Rahul Verma", "Ananya Iyer", "Vikram Singh"]) {
    check(`Team member ${n}`, await visible(page.getByText(n), 4000));
  }

  out.push("\n[Properties — live]");
  await page.goto(BASE + "/properties", { waitUntil: "networkidle" });
  check("Seeded property (Prestige Tech Park)", await visible(page.getByText("Prestige Tech Park")));

  out.push("\n[Rooms — live bookings]");
  await page.goto(BASE + "/rooms", { waitUntil: "networkidle" });
  check("Room loaded (Logix Cyber Park)", await visible(page.getByText("Logix Cyber Park")));
  check("Seeded booking on timeline", await visible(page.getByText("Team pipeline review")));

  // ------------------------------------------------ Create + persist a lead
  out.push("\n[Create lead → persists in DB]");
  const marker = "LIVE-DB-" + Math.floor(Math.random() * 100000);
  await page.goto(BASE + "/leads", { waitUntil: "networkidle" });
  await visible(page.getByText("Ahuja Industries")); // wait for board (and employees) to load
  await page.getByRole("button", { name: "New Lead" }).first().click();
  await page.getByPlaceholder("e.g. Ahuja Industries").fill(marker);
  await page.getByPlaceholder("e.g. Noida Sector 62").fill("Gurgaon Cyber City");
  await page.getByPlaceholder("4800000").fill("8800000");
  await page.getByRole("button", { name: "Create Lead" }).click();
  check("New lead visible after create", await visible(page.getByText(marker)));

  // Hard reload (re-fetches from Supabase) — proves it persisted server-side.
  await page.reload({ waitUntil: "networkidle" });
  check("Lead PERSISTS after reload (DB write confirmed)", await visible(page.getByText(marker)));

  // ------------------------------------------------ Drag stage → persists
  out.push("\n[Drag stage → persists in DB]");
  const qualified = () => page.locator("div.w-72", { has: page.getByRole("heading", { name: "Qualified" }) });
  await page.getByText(marker).first().dragTo(qualified()).catch((e) => out.push(`  ⚠️ drag: ${e.message}`));
  await page.waitForTimeout(1500);
  await page.reload({ waitUntil: "networkidle" });
  check("Stage change persists after reload", await visible(qualified().getByText(marker)));

  // ------------------------------------------------ Booking conflict (live)
  out.push("\n[Booking conflict detection — live]");
  await page.goto(BASE + "/rooms", { waitUntil: "networkidle" });
  await visible(page.getByText("Logix Cyber Park"));
  await page.getByRole("button", { name: "New Booking" }).click();
  await page.getByPlaceholder("e.g. Client proposal walkthrough").fill("Live conflict test");
  await page.locator('input[type="time"]').first().fill("11:15");
  await page.locator('input[type="time"]').nth(1).fill("11:45");
  check("Conflict detected vs seeded booking", await visible(page.getByText(/Conflicts with/), 4000));
  check("Confirm disabled on conflict", await page.getByRole("button", { name: "Confirm Booking" }).isDisabled());

  // ------------------------------------------------ Sign out
  out.push("\n[Sign out]");
  // Close the booking modal opened above (Cancel) so its backdrop won't block.
  await page.getByRole("button", { name: "Cancel" }).click().catch(() => {});
  await page.waitForTimeout(400);
  await page.locator("header button", { hasText: "Neha Gupta" }).click();
  await page.getByText("Sign out").click();
  await page.waitForURL((u) => u.toString().includes("/login"), { timeout: 10000 }).catch(() => {});
  check("Signed out → /login", page.url().includes("/login"));

  await page.screenshot({ path: "e2e-live.png" });
} catch (err) {
  out.push(`\n💥 FATAL: ${err.message}`);
  fail++;
} finally {
  console.log(out.join("\n"));
  console.log(`\n──────────────────────────────\n  LIVE RESULT: ${pass} passed, ${fail} failed`);
  await browser.close();
  process.exit(fail > 0 ? 1 : 0);
}
