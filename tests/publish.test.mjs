import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import http from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { deliverReport, flushPendingReports, pendingReportFile, resolveHealthOrigin, spawnDetached, waitForSiteHealthy, writePendingReport } from "../scripts/publish.mjs";

const noSleep = async () => {};

function startServer(handler) {
  return new Promise((resolve) => {
    const s = http.createServer(handler);
    s.listen(0, "127.0.0.1", () => resolve({ server: s, origin: `http://127.0.0.1:${s.address().port}` }));
  });
}

test("site health: not live until the restarted site actually answers", async () => {
  let hits = 0;
  const { server, origin } = await startServer((req, res) => {
    hits++;
    res.statusCode = hits < 3 ? 503 : 200;
    res.end("x");
  });
  try {
    assert.equal(await waitForSiteHealthy(origin, { timeoutMs: 5_000, intervalMs: 5 }), true);
    assert.ok(hits >= 3, `expected retries, got ${hits} hits`);
  } finally {
    server.close();
  }
});

test("site health: a site that keeps failing is never reported healthy", async () => {
  const { server, origin } = await startServer((req, res) => {
    res.statusCode = 500;
    res.end("x");
  });
  try {
    assert.equal(await waitForSiteHealthy(origin, { timeoutMs: 80, intervalMs: 10 }), false);
  } finally {
    server.close();
  }
  // nothing listening at all (e.g. PM2 has not brought it back yet)
  const probe = await startServer((req, res) => res.end("x"));
  const { origin: deadOrigin } = probe;
  await new Promise((r) => probe.server.close(r));
  assert.equal(await waitForSiteHealthy(deadOrigin, { timeoutMs: 80, intervalMs: 10 }), false);
  assert.equal(await waitForSiteHealthy("", { timeoutMs: 10, intervalMs: 1 }), false);
});

test("health origin: the address the CMS used wins, trailing slash trimmed", async () => {
  assert.equal(await resolveHealthOrigin("http://127.0.0.1:3001/"), "http://127.0.0.1:3001");
});

test("report delivery: retries until the CMS accepts, then stops", async () => {
  const calls = [];
  const script = [new Error("connection refused"), { ok: false, status: 503 }, { ok: true, status: 200 }];
  const fetchImpl = async (url, opts) => {
    calls.push({ url, opts });
    const next = script.shift();
    if (next instanceof Error) throw next;
    return { ...next, text: async () => "" };
  };
  const ok = await deliverReport({ base: "http://cms.test/", id: 8, token: "t", status: "live", message: "done", attempts: 5, fetchImpl, sleepImpl: noSleep });
  assert.equal(ok, true);
  assert.equal(calls.length, 3);
  assert.match(calls[2].url, /\/api\/intake\/publishes\/8$/);
  assert.equal(JSON.parse(calls[2].opts.body).status, "live");
  assert.equal(calls[2].opts.headers.Authorization, "Bearer t");
});

test("report delivery: gives up honestly instead of pretending", async () => {
  let calls = 0;
  const fetchImpl = async () => {
    calls++;
    return { ok: false, status: 500, text: async () => "" };
  };
  assert.equal(await deliverReport({ base: "http://cms.test", id: 8, token: "t", status: "live", attempts: 3, fetchImpl, sleepImpl: noSleep }), false);
  assert.equal(calls, 3);
  assert.equal(await deliverReport({}), false);
});

test("pending live report: written before reporting, replayed and cleared after", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "publish-pending-"));
  try {
    await writePendingReport(dir, 8, "all good");
    await writePendingReport(dir, 9, undefined);
    assert.equal(existsSync(pendingReportFile(dir, 8)), true);

    const seen = [];
    const fetchImpl = async (url, opts) => {
      seen.push(JSON.parse(opts.body));
      return { ok: true, status: 200, text: async () => "" };
    };
    assert.equal(await flushPendingReports(dir, { base: "http://cms.test", token: "t", fetchImpl, sleepImpl: noSleep }), 2);
    assert.deepEqual(seen.map((b) => b.status), ["live", "live"]);
    assert.equal(existsSync(pendingReportFile(dir, 8)), false);

    // undelivered reports stay behind for the next worker
    await writePendingReport(dir, 10, "later");
    const down = async () => {
      throw new Error("cms down");
    };
    assert.equal(await flushPendingReports(dir, { base: "http://cms.test", token: "t", attempts: 1, fetchImpl: down, sleepImpl: noSleep }), 0);
    assert.equal(existsSync(pendingReportFile(dir, 10)), true);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("spawn: the worker is orphaned, so a website restart cannot kill it", async () => {
  // This is the production bug in miniature: a worker spawned directly by
  // the PM2-managed website process still has that process as its parent,
  // and PM2's restart tree-kills by walking ppid — detached or not.
  // spawnDetached goes through --spawn, whose launcher exits immediately,
  // so by the time the worker writes anything its parent is init.
  const dir = await mkdtemp(path.join(tmpdir(), "publish-spawn-"));
  let workerPid = 0;
  try {
    const beat = path.join(dir, "beat.json");
    const worker = path.join(dir, "worker.mjs");
    await writeFile(worker, `import { writeFileSync } from "node:fs";\nwriteFileSync(process.argv[2], JSON.stringify({ pid: process.pid, ppid: process.ppid }));\nsetInterval(() => {}, 1000);\n`);
    const launcher = spawnDetached(worker, [beat]);
    const launcherPid = launcher.pid;

    const exited = new Promise((r) => launcher.once("exit", (code) => r(code)));
    assert.equal(await Promise.race([exited, new Promise((r) => setTimeout(() => r("timeout"), 10_000))]), 0, "launcher should exit at once");

    let data = null;
    for (let i = 0; i < 100 && !data; i++) {
      try {
        data = JSON.parse(await readFile(beat, "utf8"));
      } catch {
        await new Promise((r) => setTimeout(r, 50));
      }
    }
    assert.ok(data, "worker never reported in");
    workerPid = data.pid;
    assert.notEqual(data.ppid, process.pid, "worker must not be a child of the website process anymore");
    assert.notEqual(data.ppid, launcherPid, "nor of the launcher that already exited");
    // and it really is still running after its launcher died
    process.kill(workerPid, 0);
  } finally {
    if (workerPid) {
      try {
        process.kill(workerPid, "SIGKILL");
      } catch {
        /* already gone */
      }
    }
    await rm(dir, { recursive: true, force: true });
  }
});

test("spawn: a direct child keeps the website as parent (the old, broken way)", async () => {
  // Documents the contrast: plain spawn from this process leaves ppid here,
  // which is exactly what PM2's tree-kill walks on restart.
  const dir = await mkdtemp(path.join(tmpdir(), "publish-direct-"));
  let child;
  try {
    const beat = path.join(dir, "beat.json");
    const worker = path.join(dir, "worker.mjs");
    await writeFile(worker, `import { writeFileSync } from "node:fs";\nwriteFileSync(process.argv[2], JSON.stringify({ pid: process.pid, ppid: process.ppid }));\nsetInterval(() => {}, 1000);\n`);
    child = spawn(process.execPath, [worker, beat], { detached: true, stdio: "ignore" });
    child.unref();
    let data = null;
    for (let i = 0; i < 100 && !data; i++) {
      try {
        data = JSON.parse(await readFile(beat, "utf8"));
      } catch {
        await new Promise((r) => setTimeout(r, 50));
      }
    }
    assert.ok(data, "worker never reported in");
    assert.equal(data.ppid, process.pid);
    process.kill(data.pid, "SIGKILL");
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
