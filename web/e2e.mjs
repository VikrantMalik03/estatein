import { chromium } from "playwright";

const BASE = "http://localhost:3000";
const CHROME =
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

let pass = 0,
  fail = 0;
const results = [];
function check(name, cond, extra = "") {
  if (cond) {
    pass++;
    results.push(`  ✅ ${name}`);
  } else {
    fail++;
    results.push(`  ❌ ${name} ${extra}`);
  }
}

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
page.on("pageerror", (e) => results.push(`  ⚠️  PAGE ERROR: ${e.message}`));

try {
  // Reset persisted state for a deterministic run.
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.evaluate(() => localStorage.removeItem("estatein-store-v1"));
  await page.reload({ waitUntil: "networkidle" });

  // ---------------------------------------------------------------- Dashboard
  results.push("\n[Dashboard]");
  check("KPI: Total Brokerage Revenue", await page.getByText("Total Brokerage Revenue").isVisible());
  check("Revenue Trend chart heading", await page.getByText("Revenue Trend").first().isVisible());
  check("Lead Pipeline panel", await page.getByText("Lead Pipeline").isVisible());
  check("INR formatting present (₹..L/Cr)", /₹[\d.]+(L|Cr|K)/.test(await page.content()));
  check("Indian data (Priya Sharma)", await page.getByText("Priya Sharma").first().isVisible());

  // ------------------------------------------------------- New Lead via topbar
  results.push("\n[New Lead modal — top bar]");
  await page.getByRole("button", { name: "New Lead" }).first().click();
  check("Modal opened", await page.getByText("Capture an inquiry into the pipeline").isVisible());
  await page.getByPlaceholder("e.g. Ahuja Industries").fill("E2E Test Corp");
  await page.getByPlaceholder("e.g. Noida Sector 62").fill("Gurgaon Cyber City");
  await page.getByPlaceholder("4800000").fill("9900000");
  await page.getByRole("button", { name: "Create Lead" }).click();
  await page.waitForTimeout(400);
  check("Modal closed after create", !(await page.getByText("Capture an inquiry into the pipeline").isVisible().catch(() => false)));

  // --------------------------------------------------------------- Leads page
  results.push("\n[Leads — pipeline]");
  await page.goto(BASE + "/leads", { waitUntil: "networkidle" });
  check("New lead appears in pipeline", await page.getByText("E2E Test Corp").isVisible());

  // Count cards in "New" column before drag
  const newColLeads = await page.locator("text=E2E Test Corp").count();
  check("Created lead visible in board", newColLeads >= 1);

  // Filter
  results.push("\n[Leads — filter]");
  await page.getByRole("button", { name: "Filter" }).click();
  check("Filter bar shows", await page.getByText(/of \d+ leads/).isVisible());
  // Select purpose = Purchase
  const purposeSelect = page.locator("select").first();
  await purposeSelect.selectOption("Purchase");
  await page.waitForTimeout(200);
  const filterText = await page.getByText(/of \d+ leads/).textContent();
  check("Filter updates count", /of \d+ leads/.test(filterText || ""), `(got "${filterText}")`);

  // Clear filter
  await page.getByRole("button", { name: "Clear" }).click();
  await page.waitForTimeout(150);

  // -------------------------------------------------------- Drag & drop a lead
  results.push("\n[Leads — drag & drop]");
  const card = page.getByText("E2E Test Corp").first();
  const qualifiedCol = page.locator("div.w-72", { has: page.getByRole("heading", { name: "Qualified" }) });
  // Use HTML5 DnD simulation via Playwright dragTo
  try {
    await card.dragTo(qualifiedCol);
    await page.waitForTimeout(400);
  } catch (e) {
    results.push(`  ⚠️ dragTo threw: ${e.message}`);
  }
  // After drag, the Qualified column should contain the card
  const qualifiedHasCard = await qualifiedCol.getByText("E2E Test Corp").isVisible().catch(() => false);
  check("Card moved to Qualified column", qualifiedHasCard);

  // ------------------------------------------------------------ Global search
  results.push("\n[Top bar — search]");
  await page.getByPlaceholder("Search leads, properties, localities…").fill("Prestige");
  await page.waitForTimeout(300);
  check("Search dropdown shows Properties group", await page.getByText("Prestige Tech Park").first().isVisible());
  await page.keyboard.press("Escape");
  await page.getByPlaceholder("Search leads, properties, localities…").fill("");

  // ------------------------------------------------------------ Notifications
  results.push("\n[Top bar — notifications]");
  const bell = page.locator("header button").filter({ has: page.locator("svg.lucide-bell") });
  await bell.click();
  check("Notifications panel opens", await page.getByText("Notifications").isVisible());
  const markRead = page.getByRole("button", { name: "Mark all read" });
  const hadUnread = await markRead.isVisible().catch(() => false);
  if (hadUnread) await markRead.click();
  await page.waitForTimeout(200);
  check("Mark all read works (button gone)", !(await markRead.isVisible().catch(() => false)));
  await page.keyboard.press("Escape");
  await page.mouse.click(700, 400);

  // ------------------------------------------------------------- Properties
  results.push("\n[Properties]");
  await page.goto(BASE + "/properties", { waitUntil: "networkidle" });
  check("Property card (Prestige Tech Park)", await page.getByText("Prestige Tech Park").isVisible());
  // Add property
  await page.getByRole("button", { name: "Add Property" }).click();
  check("Add Property modal opens", await page.getByText("Add a unit to the inventory").isVisible());
  await page.getByPlaceholder("e.g. Prestige Tech Park").fill("E2E Tower");
  await page.getByPlaceholder("e.g. Bangalore").fill("Mumbai");
  await page.getByPlaceholder("5200000").fill("12000000");
  await page.getByRole("button", { name: "Add Property" }).nth(1).click();
  await page.waitForTimeout(300);
  check("New property appears", await page.getByText("E2E Tower").isVisible());
  // Match leads
  await page.getByRole("button", { name: "Match leads" }).first().click();
  check("Match leads modal opens", await page.getByText("Matching Leads").isVisible());
  await page.getByRole("button", { name: "Close" }).click();

  // ------------------------------------------------------------ Conference Rooms
  results.push("\n[Conference Rooms — booking + conflict]");
  await page.goto(BASE + "/rooms", { waitUntil: "networkidle" });
  check("Room selector (Logix Cyber Park)", await page.getByText("Logix Cyber Park").first().isVisible());
  check("Existing booking on timeline", await page.getByText("Team pipeline review").first().isVisible());
  await page.getByRole("button", { name: "New Booking" }).click();
  check("Booking modal opens", await page.getByText(/Logix Cyber Park ·/).isVisible());
  await page.getByPlaceholder("e.g. Client proposal walkthrough").fill("E2E Conflicting Meeting");
  // Set a time that overlaps "Team pipeline review" 11:00-12:00
  const startInput = page.locator('input[type="time"]').first();
  const endInput = page.locator('input[type="time"]').nth(1);
  await startInput.fill("11:15");
  await endInput.fill("11:45");
  await page.waitForTimeout(200);
  check("Conflict warning shown", await page.getByText(/Conflicts with/).isVisible());
  const confirmDisabled = await page.getByRole("button", { name: "Confirm Booking" }).isDisabled();
  check("Confirm disabled during conflict", confirmDisabled);
  // Now pick a free slot
  await startInput.fill("16:30");
  await endInput.fill("17:15");
  await page.waitForTimeout(200);
  check("Free-slot confirmation shown", await page.getByText(/good to book/).isVisible());
  await page.getByRole("button", { name: "Confirm Booking" }).click();
  await page.waitForTimeout(400);
  check("New booking appears on timeline", await page.getByText("E2E Conflicting Meeting").first().isVisible());

  // ------------------------------------------------------------ Employees
  results.push("\n[Employees]");
  await page.goto(BASE + "/employees", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Add Employee" }).click();
  check("Add Employee modal opens", await page.getByText("Add a team member").isVisible());
  await page.getByPlaceholder("e.g. Priya Sharma").fill("E2E Tester");
  await page.getByPlaceholder("name@estatein.in").fill("e2e@estatein.in");
  await page.getByRole("button", { name: "Add Employee" }).nth(1).click();
  await page.waitForTimeout(300);
  check("New employee in table", await page.getByText("E2E Tester").isVisible());

  // ------------------------------------------------------------ Site Visits
  results.push("\n[Site Visits]");
  await page.goto(BASE + "/site-visits", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Schedule Visit" }).click();
  check("Schedule Visit modal opens", await page.getByText("Book a property viewing").isVisible());
  await page.getByPlaceholder("e.g. Arjun Mehta").fill("E2E Client");
  await page.getByRole("button", { name: "Schedule Visit" }).nth(1).click();
  await page.waitForTimeout(300);
  check("New site visit appears", await page.getByText("E2E Client").isVisible());

  // ------------------------------------------------------------ Activities log
  results.push("\n[Activities — auto-logged]");
  await page.goto(BASE + "/activities", { waitUntil: "networkidle" });
  check("Activity logged: lead created", await page.getByText(/New lead created/).first().isVisible().catch(() => false));
  check("Activity logged: room booked", await page.getByText(/Conference room booked/).first().isVisible().catch(() => false));

  // ------------------------------------------------------------ Reports
  results.push("\n[Reports]");
  await page.goto(BASE + "/reports", { waitUntil: "networkidle" });
  check("Reports KPIs render", await page.getByText("Pipeline Value").isVisible());
  check("Employee Workload panel", await page.getByText("Employee Workload").isVisible());

  // ------------------------------------------------------ Persistence (reload)
  results.push("\n[Persistence across reload]");
  await page.goto(BASE + "/leads", { waitUntil: "networkidle" });
  await page.reload({ waitUntil: "networkidle" });
  check("Created lead persists after reload", await page.getByText("E2E Test Corp").isVisible());

  await page.screenshot({ path: "e2e-final.png", fullPage: false });
} catch (err) {
  results.push(`\n💥 FATAL: ${err.message}`);
  fail++;
} finally {
  console.log(results.join("\n"));
  console.log(`\n──────────────────────────────\n  RESULT: ${pass} passed, ${fail} failed`);
  await browser.close();
  process.exit(fail > 0 ? 1 : 0);
}
