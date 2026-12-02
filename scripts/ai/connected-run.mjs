/**
 * Connected run (Phase 01D.1, A16 / N3): drives the real conversation screen against the local
 * website gateway and the CMS, with the FAKE provider, and checks the money before and after.
 *
 *   node scripts/ai/connected-run.mjs [--rounds 3] [--sizes 390x844,1440x900] [--url http://localhost:3000] [--out DIR]
 *
 * Needs `playwright-core` (like screenshot.mjs; set PLAYWRIGHT_CORE to its folder if it is not
 * installed here) and the CMS running (`docker compose up -d` in ../codeshaper-cms) with AI on.
 * Synthetic text only. Each run is its own "client" (x-real-ip), so per-client limits of one run
 * cannot leak into the next. Nothing is reset or deleted; evidence is written BEFORE ai:recover.
 */
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, appendFileSync } from "node:fs";
import { resolve } from "node:path";

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : fallback;
};
const ROUNDS = Number(arg("rounds", "3"));
const SIZES = arg("sizes", "390x844,1440x900").split(",").map((s) => s.split("x").map(Number));
const SHARED = process.argv.includes("--shared-client"); // every run from one address: shows how per-client limits leak between runs
const URL_BASE = arg("url", "http://localhost:3000");
const OUT = resolve(arg("out", `.ai-shots/connected-run-${new Date().toISOString().replace(/[:.]/g, "-")}`));
const CMS = resolve(process.cwd(), "../codeshaper-cms");
mkdirSync(OUT, { recursive: true });

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE ?? "playwright-core");

const dc = (...args) => spawnSync("docker", ["compose", "exec", "-T", ...args], { cwd: CMS, encoding: "utf8" });
const artisan = (...a) => dc("app", "php", "artisan", ...a);
const sql = (q) => dc("mysql", "sh", "-c", `mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE" -N -e '${q}' 2>/dev/null`).stdout.trim();
const num = (q) => Number(sql(q) || 0);

/** the facts the money checks need, read straight from the ledger */
function ledger() {
  const status = artisan("ai:status");
  return {
    ok: status.status === 0 && !/does not add up/.test(status.stdout + status.stderr),
    open: num("select count(*) from ai_attempts where status in (\"reserved\",\"dispatched\")"),
    reserved: num("select coalesce(sum(reserved_microusd),0) from ai_budget_periods"),
    requests: num("select count(*) from ai_requests"),
    attempts: num("select count(*) from ai_attempts"),
    settled: num("select count(*) from ai_attempts where status=\"settled\""),
    assumed: num("select count(*) from ai_attempts where status=\"assumed\""),
    spent: num("select coalesce(sum(spent_microusd),0) from ai_budget_periods where kind=\"month\""),
    activeSessions: num("select count(*) from ai_sessions where ended_at is null"),
    text: status.stdout,
  };
}

function evidence(label, extra) {
  const dir = resolve(OUT, label);
  mkdirSync(dir, { recursive: true });
  writeFileSync(resolve(dir, "status.txt"), artisan("ai:status").stdout);
  writeFileSync(resolve(dir, "attempts.tsv"), sql("select id,ai_request_id,number,status,reserved_microusd,cost_microusd,outcome,created_at,expires_at,settled_at from ai_attempts order by id desc limit 20"));
  writeFileSync(resolve(dir, "requests.tsv"), sql("select id,status,error_code,created_at,completed_at from ai_requests order by id desc limit 20"));
  writeFileSync(resolve(dir, "turns.tsv"), sql("select id,ai_session_id,status,created_at,completed_at from ai_turns order by id desc limit 20"));
  writeFileSync(resolve(dir, "log.txt"), dc("app", "sh", "-c", "grep -h 'ai\\.' storage/logs/laravel.log | tail -40").stdout);
  writeFileSync(resolve(dir, "extra.json"), JSON.stringify(extra ?? {}, null, 2));
  return dir;
}

const results = [];
const browser = await chromium.launch({ headless: true });
let n = 0;
for (let round = 1; round <= ROUNDS; round++) {
  for (const [width, height] of SIZES) {
    n++;
    const label = `r${round}-${width}`;
    const checks = [];
    const check = (name, ok, detail) => checks.push({ name, ok: !!ok, detail });
    const consoleErrors = [];

    // BEFORE: recovery, then the books must be at rest
    artisan("ai:recover");
    const before = ledger();
    check("before: ledger adds up", before.ok);
    check("before: no open call", before.open === 0, before.open);
    check("before: nothing reserved", before.reserved === 0, before.reserved);

    const context = await browser.newContext({ viewport: { width, height }, extraHTTPHeaders: { "x-real-ip": SHARED ? "10.77.0.1" : `10.77.${round}.${width % 250}` } });
    const page = await context.newPage();
    const badResponses = [];
    page.on("response", (r) => {
      const u = new URL(r.url());
      // 401 on the restore call is the designed answer to "no session yet"; anything else on /api/ai that is not 2xx is a finding
      if (u.pathname.startsWith("/api/ai") && r.status() >= 400 && !(r.status() === 401 && r.request().method() === "GET")) badResponses.push(`${r.request().method()} ${u.pathname} ${r.status()}`);
    });
    page.on("console", (m) => m.type() === "error" && !/Failed to load resource.*401/.test(m.text()) && consoleErrors.push(m.text().slice(0, 200)));
    page.on("pageerror", (e) => consoleErrors.push(String(e).slice(0, 200)));
    let step = "start";
    try {
      await page.goto(`${URL_BASE}/?intro=off`, { waitUntil: "domcontentloaded" });
      step = "hero";
      // typing before the page has hydrated is wiped by React: wait, type, and make sure it stayed
      await page.waitForTimeout(3000);
      const hero = page.getByPlaceholder(/What would you like to build/).first();
      await hero.fill("Synthetic test: a small booking app for a made-up clinic");
      if (!(await hero.inputValue())) await hero.fill("Synthetic test: a small booking app for a made-up clinic");
      await page.getByRole("button", { name: /Start the AI consultation/ }).click();
      step = "agree";
      await page.getByRole("button", { name: /Agree and start|Send my message/ }).click();
      step = "first answer";
      await page.getByText(/test answer from the fake provider/).first().waitFor({ timeout: 25000 });
      step = "second message";
      const box = page.getByPlaceholder("Write a message");
      await box.fill("Synthetic follow-up: how long does a first version take?");
      await box.press("Enter");
      await page.waitForFunction(() => (document.body.innerText.match(/test answer from the fake provider/g) ?? []).length >= 2, null, { timeout: 25000 });
      step = "settle";
      await page.waitForTimeout(1500);
      check("the visitor saw two answers", true);
      check("no browser-made 'simulated' extras on screen", !/simulated here in your browser|not sent by the AI service/i.test(await page.locator("body").innerText()));
      check("the screen did not overflow sideways", await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
      await page.screenshot({ path: resolve(OUT, `${label}.png`) });
      step = "new conversation";
      await page.getByRole("button", { name: "More options" }).click();
      await page.getByRole("button", { name: /New conversation/ }).click();
      await page.waitForTimeout(1500);
    } catch (e) {
      check(`reached "${step}"`, false, String(e).split("\n")[0]);
      await page.screenshot({ path: resolve(OUT, `${label}-FAILED.png`) }).catch(() => {});
    }
    check("no console errors", consoleErrors.length === 0, consoleErrors.slice(0, 3));
    check("no unexpected failing /api/ai response", badResponses.length === 0, badResponses.slice(0, 5));
    await context.close();

    // AFTER, before any clean-up: what the run itself left behind
    const after = ledger();
    check("after: exactly two requests, two attempts", after.requests - before.requests === 2 && after.attempts - before.attempts === 2, `${after.requests - before.requests}/${after.attempts - before.attempts}`);
    check("after: both settled, none assumed", after.settled - before.settled === 2 && after.assumed === before.assumed);
    check("after: no open call left by this run", after.open === 0, after.open);
    check("after: nothing reserved", after.reserved === 0, after.reserved);
    check("after: ledger adds up", after.ok);
    check("after: the session was ended (words erased)", after.activeSessions <= before.activeSessions, `${before.activeSessions}->${after.activeSessions}`);
    const failed = checks.filter((c) => !c.ok);
    const dir = failed.length ? evidence(label, { checks, before, after, consoleErrors }) : null;
    artisan("ai:recover");
    results.push({ run: n, round, size: `${width}x${height}`, passed: checks.length - failed.length, total: checks.length, failed, evidence: dir, cost_microusd: after.spent - before.spent });
    appendFileSync(resolve(OUT, "summary.jsonl"), JSON.stringify(results.at(-1)) + "\n");
    console.log(`${label}: ${checks.length - failed.length}/${checks.length}${failed.length ? "  FAILED: " + failed.map((f) => `${f.name} (${JSON.stringify(f.detail)})`).join("; ") : ""}`);
  }
}
await browser.close();
const bad = results.filter((r) => r.failed.length);
console.log(`\n${results.length} runs, ${bad.length} with failures. Output: ${OUT}`);
process.exit(bad.length ? 1 : 0);
