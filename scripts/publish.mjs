/**
 * "Update website" in the CMS ends here (started by /api/cms/publish).
 *
 * Development: only syncs the content; the dev server reloads by itself.
 * Production:  syncs, builds into a spare folder, swaps it in, restarts.
 *              If anything fails before the swap, the running site is not
 *              touched; after the swap a failed health check puts the
 *              previous build back.
 *
 * Surviving its own restart (the production bug this guards against):
 * the route spawns this script with `--launcher`; the launcher spawns the
 * real worker detached and exits at once, so the worker is reparented to
 * init. `detached: true` alone is not enough under PM2: it gives the
 * worker its own session, but its parent is still the website process,
 * and PM2's restart walks the pid/ppid tree (TreeKill) sending SIGINT to
 * every descendant and SIGKILL after the kill timeout. That killed the
 * worker between `pm2 restart` and its "live" callback — publish stayed
 * "running" and the lock stayed behind. An orphaned worker is not a
 * descendant of the website process, so PM2 cannot see it.
 *
 * The worker also ignores SIGINT/SIGTERM once the swap has begun (the
 * restart it just asked for is the likely sender), verifies the restarted
 * website answers healthily before it reports "live", retries the report
 * to the CMS, and releases the lock in `finally` — guarded so it can
 * never remove a lock a later worker has taken.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, openSync } from "node:fs";
import { copyFile, cp, mkdir, open, readdir, readFile, rename, rm, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { loadEnv, sync } from "./sync-content.mjs";
import { redact, tokenFor } from "../src/lib/credentials.mjs";

loadEnv();
// Windows: a lower-case drive letter (c:\…) makes webpack load some Next.js modules twice under two spellings,
// and the production build then crashes in the browser ("invariant expected layout router to be mounted").
// Always build from the upper-case spelling.
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..").replace(/^[a-z]:/, (d) => d.toUpperCase());
const CONTENT = path.join(ROOT, "src", "content");
const BACKUP_DIR = path.join(ROOT, ".content-backup");
const LOCK = path.join(BACKUP_DIR, "lock");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const envInt = (name, fallback) => {
  const n = Number(process.env[name]);
  return Number.isInteger(n) && n > 0 ? n : fallback;
};

/** One update at a time. A lock older than 30 minutes belongs to a run that died. */
async function lock() {
  await mkdir(path.dirname(LOCK), { recursive: true });
  for (let i = 0; i < 2; i++) {
    try {
      const h = await open(LOCK, "wx");
      await h.write(String(process.pid));
      await h.close();
      return true;
    } catch {
      const s = await stat(LOCK).catch(() => null);
      if (s && Date.now() - s.mtimeMs < 30 * 60_000) return false;
      await unlink(LOCK).catch(() => {});
    }
  }
  return false;
}

/** Release the lock only if it is still ours: a stale takeover may have given it to a later worker. */
async function releaseLock() {
  try {
    const owner = (await readFile(LOCK, "utf8")).trim();
    if (owner && owner !== String(process.pid)) return;
  } catch {
    /* the lock is already gone */
  }
  await unlink(LOCK).catch(() => {});
}

/**
 * Report a status to the CMS, retrying with backoff. Returns true only
 * when the CMS accepted it: the caller must not assume delivery.
 */
export async function deliverReport({ base, id, token, status, message, attempts = 8, timeoutMs = 10_000, fetchImpl = fetch, sleepImpl = sleep } = {}) {
  const root = (base ?? "").replace(/\/$/, "");
  const numId = Number(id);
  if (!root || !Number.isInteger(numId) || numId < 1 || !status) return false;
  for (let i = 1; i <= attempts; i++) {
    try {
      const r = await fetchImpl(`${root}/api/intake/publishes/${numId}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ status, message: message ? redact(message) : undefined }),
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (r && typeof r.text === "function") await r.text().catch(() => {});
      if (r?.ok) return true;
      console.error(`[publish] CMS report "${status}" for update ${numId} answered ${r?.status ?? "without a status"} (attempt ${i}/${attempts})`);
    } catch (e) {
      if (i === attempts) console.error(`[publish] CMS report "${status}" for update ${numId} could not be delivered: ${e?.message ?? e}`);
    }
    if (i < attempts) await sleepImpl(Math.min(2000 * i, 15_000));
  }
  return false;
}

/**
 * Poll the website until it answers with a redirect or a page (never a
 * 5xx, never a refused connection). False means: do not report "live".
 */
export async function waitForSiteHealthy(origin, { timeoutMs = 180_000, intervalMs = 1_000, requestTimeoutMs = 10_000, fetchImpl = fetch, sleepImpl = sleep } = {}) {
  const target = (origin ?? "").replace(/\/$/, "");
  if (!target) return false;
  const deadline = Date.now() + timeoutMs;
  let delay = intervalMs;
  for (;;) {
    try {
      const r = await fetchImpl(`${target}/`, { signal: AbortSignal.timeout(requestTimeoutMs), redirect: "follow" });
      if (r && typeof r.text === "function") await r.text().catch(() => {});
      if (r?.status >= 200 && r.status < 400) return true;
    } catch {
      /* the restarted site is not up yet */
    }
    const remaining = deadline - Date.now();
    if (remaining <= 0) return false;
    await sleepImpl(Math.min(delay, remaining));
    delay = Math.min(delay * 2, 5_000);
  }
}

/** Where health is checked: the address the CMS used to reach us, then the configured fallbacks. */
export async function resolveHealthOrigin(originArg) {
  for (const candidate of [originArg, process.env.SITE_HEALTH_URL, process.env.NEXT_PUBLIC_SITE_URL]) {
    if (candidate) return candidate.replace(/\/$/, "");
  }
  try {
    const site = JSON.parse(await readFile(path.join(CONTENT, "site.json"), "utf8"));
    if (site?.url) return String(site.url).replace(/\/$/, "");
  } catch {
    /* fall through to the default below */
  }
  return "http://127.0.0.1:3000";
}

export const pendingReportFile = (dir, id) => path.join(dir, `live-pending-${id}.json`);

/** Remember "this build is live" before reporting it, so a worker killed mid-report can be replayed. */
export async function writePendingReport(dir, id, message) {
  await mkdir(dir, { recursive: true });
  await writeFile(pendingReportFile(dir, id), JSON.stringify({ id: Number(id), message: message ?? null }) + "\n");
}

/** Deliver any "live" reports a previous worker left undelivered. Returns how many were delivered. */
export async function flushPendingReports(dir, { base, token, attempts, fetchImpl = fetch, sleepImpl = sleep } = {}) {
  let names;
  try {
    names = await readdir(dir);
  } catch {
    return 0;
  }
  let flushed = 0;
  for (const name of names.sort()) {
    const m = name.match(/^live-pending-(\d+)\.json$/);
    if (!m) continue;
    const file = path.join(dir, name);
    let data = {};
    try {
      data = JSON.parse(await readFile(file, "utf8"));
    } catch {
      continue;
    }
    const id = Number(data?.id ?? m[1]);
    const delivered = await deliverReport({ base, id, token, status: "live", message: data?.message ?? undefined, attempts, fetchImpl, sleepImpl });
    if (delivered) {
      await unlink(file).catch(() => {});
      flushed++;
    }
  }
  return flushed;
}

/**
 * Spawn `entry` through a one-shot launcher (this same script with
 * `--spawn`) that exits immediately, orphaning the real worker to init
 * so it is outside the website process's tree. See the header note.
 */
export function spawnDetached(entry, args = [], { cwd = ROOT, env = process.env } = {}) {
  const child = spawn(process.execPath, [fileURLToPath(import.meta.url), "--spawn", entry, ...args], { cwd, env, detached: true, stdio: "ignore", windowsHide: true });
  child.unref();
  return child;
}

/** `--spawn` mode: start the real worker detached (logging to PUBLISH_LOG_FILE when set) and exit. */
function spawnWorkerNow(entry, args) {
  let stdio = "ignore";
  const logFile = process.env.PUBLISH_LOG_FILE;
  if (logFile) {
    try {
      mkdirSync(path.dirname(logFile), { recursive: true });
      const fd = openSync(logFile, "a");
      stdio = ["ignore", fd, fd];
    } catch {
      stdio = "ignore";
    }
  }
  const child = spawn(process.execPath, [entry, ...args], { cwd: ROOT, detached: true, stdio, windowsHide: true, env: process.env });
  child.unref();
}

/**
 * IndexNow (indexnow.org): after a live update, hand the page list from the
 * live sitemap to Bing, Yandex and Seznam so new and changed pages are crawled
 * within minutes (Bing also feeds ChatGPT search and Copilot). Turned on in
 * CMS › Settings › AI and search engines. Never fails the update.
 */
async function indexNow() {
  try {
    const site = JSON.parse(await readFile(path.join(CONTENT, "site.json"), "utf8"));
    const key = site.crawlers?.indexnow;
    const origin = (process.env.NEXT_PUBLIC_SITE_URL || site.url || "").replace(/\/$/, "");
    if (!key || !/^https:\/\//.test(origin)) return;
    const xml = await (await fetch(`${origin}/sitemap.xml`, { signal: AbortSignal.timeout(30_000) })).text();
    const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim()).filter((u) => u.startsWith(origin)).slice(0, 10_000);
    if (!urlList.length) return;
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: new URL(origin).host, key, keyLocation: `${origin}/indexnow-key.txt`, urlList }),
      signal: AbortSignal.timeout(30_000),
    });
    console.log(`[publish] IndexNow: ${urlList.length} pages, answer ${res.status}`);
  } catch (e) {
    console.warn("[publish] IndexNow skipped:", e.message ?? e);
  }
}

async function main(args) {
  const id = Number(args[0]);
  const originArg = args[1];
  const production = process.env.SITE_MODE === "production";
  const base = (process.env.CMS_URL ?? "").replace(/\/$/, "");
  const BACKUP = path.join(BACKUP_DIR, `${id}-${process.pid}`); // never shared with another run
  const report = (status, message) => deliverReport({ base, id, token: tokenFor("publish_status"), status, message });
  const run = (cmd, env = {}) =>
    new Promise((resolve, reject) => {
      const p = spawn(cmd, { cwd: ROOT, shell: true, env: { ...process.env, ...env } });
      activeChild = p;
      let out = "";
      const keep = (d) => (out = (out + d).slice(-6000));
      p.stdout.on("data", keep);
      p.stderr.on("data", keep);
      p.on("error", (e) => {
        if (activeChild === p) activeChild = null;
        reject(e);
      });
      p.on("close", (code) => {
        if (activeChild === p) activeChild = null;
        return code === 0 ? resolve(out) : reject(new Error(out.slice(-2500) || `${cmd} stopped with ${code}`));
      });
    });

  if (!Number.isInteger(id) || id < 1) {
    console.error("[publish] no update id given");
    process.exitCode = 1;
    return;
  }

  // A previous worker may have died (SIGKILL cannot be caught) after the
  // site was already verified live but before its report got through.
  await flushPendingReports(BACKUP_DIR, { base, token: tokenFor("publish_status") }).catch(() => 0);

  let critical = false; // true once the swap begins: signals must not stop the finish
  let aborted = "";
  let activeChild = null;
  const onSignal = (signal) => {
    if (critical) {
      console.error(`[publish] ${signal} ignored: the website is being restarted and this update must finish reporting`);
      return;
    }
    aborted = signal;
    console.error(`[publish] ${signal}: stopping this update`);
    activeChild?.kill("SIGTERM");
  };
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, onSignal);
  const throwIfAborted = () => {
    if (aborted) throw new Error(`Update stopped by ${aborted}`);
  };

  if (!(await lock())) {
    await report("failed", "Another update is still running. Try again in a few minutes.");
    process.exitCode = 1;
    for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.off(signal, onSignal);
    return;
  }

  let swapped = false;
  let liveDir = "";
  let oldDir = "";
  const rollback = async () => {
    if (!swapped || !existsSync(oldDir)) return;
    console.error("[publish] putting the previous build back");
    await rm(liveDir, { recursive: true, force: true });
    await rename(oldDir, liveDir);
    if (process.env.SITE_RESTART) await run(process.env.SITE_RESTART);
    const healthy = await waitForSiteHealthy(await resolveHealthOrigin(originArg), {
      timeoutMs: envInt("SITE_HEALTH_TIMEOUT_MS", 180_000),
      intervalMs: envInt("SITE_HEALTH_INTERVAL_MS", 1_000),
    });
    console.error(healthy ? "[publish] previous build is serving again" : "[publish] previous build restored, but it did not answer healthily either");
  };

  try {
    throwIfAborted();
    await report("running");
    throwIfAborted();
    if (existsSync(CONTENT)) await cp(CONTENT, BACKUP, { recursive: true });
    const { warnings } = await sync();
    throwIfAborted();
    if (production) {
      const live = path.join(ROOT, process.env.NEXT_DIST_DIR || ".next");
      const next = path.join(ROOT, ".next-update");
      const old = path.join(ROOT, ".next-old");
      liveDir = live;
      oldDir = old;
      const tsconfig = await readFile(path.join(ROOT, "tsconfig.json"), "utf8");
      await rm(next, { recursive: true, force: true });
      try {
        await run("npx next build", { NEXT_DIST_DIR: ".next-update", NODE_ENV: "production" });
      } finally {
        await writeFile(path.join(ROOT, "tsconfig.json"), tsconfig); // next rewrites it for the folder name
      }
      if (!existsSync(path.join(next, "BUILD_ID"))) throw new Error("The build did not finish.");
      // Point of no return: from here a signal (very likely our own
      // `pm2 restart` tree-kill, if it ever reaches us) must not stop the
      // health check, the report, or the lock cleanup below.
      critical = true;
      await rm(old, { recursive: true, force: true });
      await mkdir(path.dirname(live), { recursive: true });
      if (existsSync(live)) await rename(live, old);
      swapped = true; // the old build is in .next-old now: a failure can still put it back
      await rename(next, live);
      if (process.env.SITE_RESTART) await run(process.env.SITE_RESTART);
      const healthOrigin = await resolveHealthOrigin(originArg);
      const healthy = await waitForSiteHealthy(healthOrigin, {
        timeoutMs: envInt("SITE_HEALTH_TIMEOUT_MS", 180_000),
        intervalMs: envInt("SITE_HEALTH_INTERVAL_MS", 1_000),
      });
      if (!healthy) throw new Error(`The restarted website did not answer at ${healthOrigin} within ${Math.round(envInt("SITE_HEALTH_TIMEOUT_MS", 180_000) / 1000)}s, so this update is not reported live.`);
      // Healthy: remember "live" before reporting it, so even a SIGKILL in
      // the next few lines leaves a report the next worker can replay.
      await writePendingReport(BACKUP_DIR, id, warnings.join("\n") || undefined).catch(() => {});
    }
    // the dev server remembers which addresses exist: ask twice so new pages show at once
    if (!production && originArg) {
      await new Promise((r) => setTimeout(r, 1500));
      for (let i = 0; i < 2; i++) for (const p of ["", "/blog", "/blog/category", "/blog/tag", "/services", "/case-studies", "/products", "/industries"]) await fetch(`${originArg}${p}/x-refresh`, { signal: AbortSignal.timeout(60_000) }).catch(() => {});
    }
    const delivered = await report("live", warnings.join("\n") || undefined);
    if (!delivered) {
      // The website is live; only the telling failed. The pending report
      // (production) is kept and replayed by the next worker.
      console.error(`[publish] website is live but the CMS could not be told; the report for update ${id} will be retried by the next update`);
      process.exitCode = 1;
    } else if (production) {
      await unlink(pendingReportFile(BACKUP_DIR, id)).catch(() => {});
    }
    if (production) await indexNow();
  } catch (e) {
    console.error("[publish]", redact(String(e.stack ?? e)));
    if (swapped) await rollback().catch((rb) => console.error("[publish] rollback failed:", redact(String(rb?.message ?? rb))));
    // put the last good content back, file by file, so the next build is not broken
    if (existsSync(BACKUP)) for (const file of await readdir(BACKUP)) await copyFile(path.join(BACKUP, file), path.join(CONTENT, file)).catch(() => {});
    await report("failed", String(e.message ?? e).slice(-3000));
    process.exitCode = 1;
  } finally {
    for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.off(signal, onSignal);
    await rm(BACKUP, { recursive: true, force: true }).catch(() => {});
    await releaseLock();
  }
}

// Run only as a script, so the tests can import the helpers above.
const isScript = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isScript) {
  const args = process.argv.slice(2);
  if (args[0] === "--spawn") {
    // One-shot launcher: start the real worker and exit, orphaning it.
    if (args[1]) spawnWorkerNow(args[1], args.slice(2));
  } else if (args.includes("--launcher")) {
    // Started by the website process: hand over to an orphaned worker whose
    // output lands in .content-backup/publish-<id>.log for diagnosis.
    const rest = args.filter((a) => a !== "--launcher");
    const logFile = path.join(BACKUP_DIR, `publish-${rest[0] ?? "unknown"}.log`);
    spawnDetached(fileURLToPath(import.meta.url), rest, { env: { ...process.env, PUBLISH_LOG_FILE: logFile } });
  } else {
    await main(args);
  }
}
