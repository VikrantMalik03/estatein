/** Tests employee provisioning (creates a real auth user) then cleans it up. */
import { chromium } from "playwright";
import { readFileSync } from "node:fs";

const BASE = "http://localhost:3000";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const EMAIL = "sa@blockland.ae";
const PASSWORD = "Estatein@2026";
const testEmail = `qa-emp-${Math.floor(Math.random() * 1000000)}@estatein.in`;
const testName = "QA Employee " + Math.floor(Math.random() * 100000);

const env = Object.fromEntries(
  readFileSync(new URL("./.env.local", import.meta.url), "utf8")
    .split("\n").filter((l) => l.includes("=") && !l.trim().startsWith("#"))
    .map((l) => { const i = l.indexOf("="); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; })
);
const URL_ = env.NEXT_PUBLIC_SUPABASE_URL, KEY = env.SUPABASE_SERVICE_ROLE_KEY;
const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" };

let pass = 0, fail = 0; const out = [];
const check = (n, c, e = "") => { if (c) { pass++; out.push(`  PASS  ${n}`); } else { fail++; out.push(`  FAIL  ${n} ${e}`); } };
const visible = async (loc, t = 10000) => { try { await loc.first().waitFor({ state: "visible", timeout: t }); return true; } catch { return false; } };

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
try {
  await page.goto(BASE + "/login", { waitUntil: "networkidle" });
  await page.getByPlaceholder("you@company.in").fill(EMAIL);
  await page.getByPlaceholder("••••••••").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((u) => !u.toString().includes("/login"), { timeout: 15000 });

  await page.goto(BASE + "/employees", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Add Employee" }).first().click();
  check("Add Employee modal opens", await visible(page.getByText("Add a team member")));
  await page.getByPlaceholder("e.g. Priya Sharma").fill(testName);
  await page.getByPlaceholder("name@estatein.in").fill(testEmail);
  await page.getByRole("button", { name: "Add Employee" }).nth(1).click();
  check("New employee row appears (optimistic)", await visible(page.getByText(testName), 8000));
  await page.waitForTimeout(1500);
  await page.reload({ waitUntil: "networkidle" });
  check("Employee PERSISTS after reload (real auth user + profile)", await visible(page.getByText(testName), 8000));
  check("Employee email shown", await visible(page.getByText(testEmail), 5000));

  // Edit: change department → Operations
  await page.locator("tr", { hasText: testName }).getByLabel("Edit employee").click();
  check("Edit Employee modal opens", await visible(page.getByText("Update role & department")));
  await page.locator("select").nth(1).selectOption("Operations");
  await page.getByRole("button", { name: "Save Changes" }).click();
  await page.waitForTimeout(1000);
  await page.reload({ waitUntil: "networkidle" });
  check("Employee edit persists (Operations)",
    await visible(page.locator("tr", { hasText: testName }).getByText("Operations"), 8000));

  // Delete via UI (removes the real auth user)
  await page.locator("tr", { hasText: testName }).getByLabel("Delete employee").click();
  check("Delete-employee confirm opens", await visible(page.getByText("Delete employee?")));
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await page.waitForTimeout(1500);
  await page.reload({ waitUntil: "networkidle" });
  check("Employee removed after delete (persisted)",
    !(await page.getByText(testName).first().isVisible().catch(() => false)));
} catch (e) {
  out.push(`FATAL: ${e.message}`); fail++;
} finally {
  await browser.close();
  // ---- cleanup: delete the test auth user so we don't pollute the project ----
  try {
    const list = await fetch(`${URL_}/auth/v1/admin/users?per_page=200`, { headers: H }).then((r) => r.json());
    const u = (list.users || []).find((x) => x.email === testEmail);
    if (u) {
      const del = await fetch(`${URL_}/auth/v1/admin/users/${u.id}`, { method: "DELETE", headers: H });
      out.push(`  cleanup: deleted test user ${testEmail} (${del.status})`);
    } else out.push(`  cleanup: test user not found (nothing to delete)`);
  } catch (e) { out.push(`  cleanup error: ${e.message}`); }
  console.log(out.join("\n"));
  console.log(`\n  RESULT: ${pass} passed, ${fail} failed`);
  process.exit(fail > 0 ? 1 : 0);
}
