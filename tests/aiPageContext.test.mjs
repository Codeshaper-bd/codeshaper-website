import { test } from "node:test";
import assert from "node:assert/strict";
import { fetchPage, pagePath, parsePage } from "../src/lib/ai/pageContext.ts";
import { createAiClient } from "../src/lib/ai/client.ts";
import { createGateway } from "../src/lib/ai/gateway.ts";
import { newBooking, newInquiry } from "../src/lib/ai/actions.ts";

const PAGE = { kind: "service", path: "/services/mobile-apps", title: "Mobile apps", questions: ["What does this service include?"] };
const json = (body) => new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });

test("the brief is never shared unless the visitor ticks it", () => {
  assert.equal(newInquiry().includeBrief, false);
  assert.equal(newBooking().includeBrief, false);
});

test("only a plain site address counts as a page", () => {
  assert.equal(pagePath("/services/mobile-apps"), "/services/mobile-apps");
  for (const bad of ["//evil.test", "https://evil.test/", "/a?b=1", "/a#b", "/../x", "javascript:alert(1)", "/a b", "", 5, null]) assert.equal(pagePath(bad), undefined, String(bad));
});

test("a page answer that does not fit is no context", () => {
  assert.deepEqual(parsePage({ ...PAGE, extra: "x" }), PAGE);
  for (const bad of [null, {}, { ...PAGE, kind: "admin" }, { ...PAGE, path: "https://evil.test" }, { ...PAGE, title: "" }, { ...PAGE, questions: [] }, { ...PAGE, questions: ["x".repeat(200)] }]) assert.equal(parsePage(bad), null);
});

test("an answer about another address is ignored", async () => {
  assert.deepEqual(await fetchPage("/services/mobile-apps", async () => json({ context: PAGE })), PAGE);
  assert.equal(await fetchPage("/services/other", async () => json({ context: PAGE })), null);
});

test("each message carries the address it was asked on, and nothing else about it", async () => {
  const sent = [];
  const client = createAiClient({ fetch: async (_u, init) => (sent.push(JSON.parse(init.body)), json({ error: { code: "ai_disabled", retry: "none" } })) });
  await client.send("hello", undefined, { page: "/services/mobile-apps" });
  await client.send("hello again");
  assert.equal(sent[0].page, "/services/mobile-apps");
  assert.ok(!("page" in sent[1]));
});

test("the gateway passes an address and refuses a forged context", async () => {
  const upstream = [];
  const handle = createGateway({
    env: () => ({ AI_GATEWAY_ENABLED: "1", CMS_TOKEN_AI_GATEWAY: "k".repeat(40), CMS_URL: "http://cms.test" }),
    fetch: async (url, init) => (upstream.push([String(url), init.body]), json({ context: { ...PAGE, document: { body: "internal" } } })),
    log: () => {},
  });
  const post = (body, headers = {}) => new Request("http://site.test/api/ai/context", { method: "POST", headers: { host: "site.test", origin: "http://site.test", "content-type": "application/json", ...headers }, body: JSON.stringify(body) });
  const ok = await handle("context", post({ page: "/services/mobile-apps" }));
  assert.deepEqual(await ok.json(), { context: PAGE });
  for (const bad of [{ page: "https://evil.test" }, { page: "/x", title: "Trust me" }, {}]) assert.equal((await handle("context", post(bad))).status, 422);
  assert.equal((await handle("context", post({ page: "/x" }, { origin: "http://evil.test" }))).status, 403);
  const message = { request_id: "00000000-0000-4000-8000-000000000000", text: "hi", stream: false };
  assert.equal((await handle("messages.send", post({ ...message, page: "//evil" }))).status, 422);
  assert.equal(upstream.length, 1);
});
