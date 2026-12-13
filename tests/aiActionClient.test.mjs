import { test } from "node:test";
import assert from "node:assert/strict";
import { createActionClient } from "../src/lib/ai/actionClient.ts";
import { parseAction, parseActionError } from "../src/lib/ai/actionContract.ts";
import { createGateway } from "../src/lib/ai/gateway.ts";

const ID = "11111111-1111-4111-8111-111111111111";
const done = { id: ID, kind: "inquiry", status: "done", reference: "CS-ABCDEF12", simulated: false };
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const client = (fetch) => createActionClient({ fetch, wait: async () => {} });

test("success is only a done action with a server reference", () => {
  assert.ok(parseAction(done));
  for (const bad of [{ ...done, reference: "x" }, { ...done, reference: undefined }, { id: ID, kind: "booking", status: "done", reference: "CS-ABCDEF12", simulated: true }, { ...done, kind: "other" }]) assert.equal(parseAction(bad), null);
  assert.equal(parseAction({ id: ID, kind: "inquiry", status: "prepared" })?.reference, undefined, "prepared is never success");
  assert.equal(parseAction({ ...done, handoff: { message: "Please wait here." } })?.handoff?.message, "Please wait here.", "the waiting words survive the check");
  assert.equal(parseAction({ ...done, handoff: { message: 42 } })?.handoff, undefined, "words that do not fit are dropped, the send still counts");
});

test("a lost reply is asked again with the same id and approval, and shows one result", async () => {
  const bodies = [];
  let n = 0;
  const c = client(async (url, init) => {
    bodies.push([url, init.body]);
    if (++n < 3) throw new Error("network");
    return json({ action: done });
  });
  const r = await c.confirm(ID, "a".repeat(64));
  assert.ok(r.ok);
  assert.equal(bodies.length, 3);
  assert.equal(new Set(bodies.map((b) => b.join())).size, 1, "every try is identical");
});

test("a failure the CMS reports is shown at once, not retried blindly", async () => {
  let n = 0;
  const c = client(async () => (n++, json({ error: { code: "submission_failed", retryable: true, retry: "same_id" } }, 503)));
  const r = await c.confirm(ID, "a".repeat(64));
  assert.equal(r.ok, false);
  assert.equal(r.error.code, "submission_failed");
  assert.equal(n, 1);
});

test("an answer that does not fit is never success", async () => {
  const r = await client(async () => json({ action: { ...done, reference: "fake" } })).confirm(ID, "a".repeat(64));
  assert.deepEqual([r.ok, r.error.code], [false, "invalid_response"]);
});

test("refusals carry fields and fresh times, and drop anything unknown", () => {
  const e = parseActionError({ error: { code: "invalid_contact", retryable: false, retry: "none", fields: { email: "Enter an email", evil: "x" } } });
  assert.deepEqual(e.fields, { email: "Enter an email" });
  assert.equal(parseActionError({ error: { code: "made_up", retryable: false, retry: "none" } }), null);
});

// the gateway: the visitor's browser cannot reach an action with a forged shape or from another site
const env = { AI_GATEWAY_ENABLED: "1", CMS_TOKEN_AI_GATEWAY: "k".repeat(40), AI_CMS_URL: "http://cms.test" };
const gw = (fetch) => createGateway({ env: () => env, fetch, now: () => 1_800_000_000_000, log: () => {} });
const post = (path, body, headers = {}) => new Request(`http://site.test/api/ai/${path}`, { method: "POST", headers: { "content-type": "application/json", host: "site.test", origin: "http://site.test", "sec-fetch-site": "same-origin", ...headers }, body: JSON.stringify(body) });
const CONTACT = { name: "A", email: "a@example.test", phone: "", message: "" };

test("the gateway passes a valid prepare through signed and refuses forged shapes before the CMS sees them", async () => {
  const seen = [];
  const g = gw(async (url) => (seen.push(url), json({ action: { id: ID, kind: "inquiry", status: "prepared" } })));
  assert.equal((await g("actions.prepare", post("actions", { action_id: ID, kind: "inquiry", contact: CONTACT, include_brief: true }))).status, 200);
  for (const body of [
    { action_id: ID, kind: "inquiry", contact: { ...CONTACT, role: "admin" }, include_brief: true },
    { action_id: "nope", kind: "inquiry", contact: CONTACT, include_brief: true },
    { action_id: ID, kind: "inquiry", contact: CONTACT, include_brief: true, slot: "2031-01-06T09:00:00Z" },
    { action_id: ID, kind: "booking", contact: CONTACT, include_brief: false, slot: "tomorrow", timezone: "UTC" },
    { action_id: ID, kind: "inquiry", contact: CONTACT },
  ]) assert.equal((await g("actions.prepare", post("actions", body))).status, 422, JSON.stringify(body));
  assert.equal((await g("actions.prepare", post("actions", { action_id: ID, kind: "inquiry", contact: CONTACT, include_brief: true }, { origin: "http://evil.test" }))).status, 403);
  assert.equal(seen.length, 1);
});

test("the gateway only accepts a 64-hex approval, and passes the CMS's refusal details on", async () => {
  const g = gw(async () => json({ error: { code: "stale_brief", retryable: false, retry: "none" } }, 409));
  assert.equal((await g("actions.confirm", post(`actions/${ID}/confirm`, { approval: "short" }), ID)).status, 422);
  const r = await g("actions.confirm", post(`actions/${ID}/confirm`, { approval: "a".repeat(64) }), ID);
  assert.equal(r.status, 409);
  assert.equal((await r.json()).error.code, "stale_brief");
});
