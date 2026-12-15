import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// read, not imported: header.json is synced from CMS › Settings › Navigation
const header = JSON.parse(readFileSync("src/content/header.json", "utf8"));

test("Products sits in the top menu and Partners lives under Company", () => {
  const top = header.items.filter((i) => i.type === "link").map((i) => i.href);
  assert.ok(top.includes("/products"));
  assert.ok(!top.includes("/partner-program"));
  const company = header.items.find((i) => i.type === "group" && i.label === "Company");
  assert.deepEqual(company.links.map((l) => l.href), ["/company/about", "/partner-program", "/contact"]);
});

test("the partner page lives at /partner-program and nothing links to the old address", async () => {
  const { existsSync, readdirSync } = await import("node:fs");
  const path = await import("node:path");
  assert.ok(existsSync("src/app/partner-program/page.tsx"));
  assert.ok(!existsSync("src/app/partners"));
  const files = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(d, e.name)) : /\.(tsx?|json)$/.test(e.name) ? [path.join(d, e.name)] : []));
  const stale = files("src").filter((f) => /["'`]\/partners(["'`?#/])/.test(readFileSync(f, "utf8")));
  assert.deepEqual(stale, []);
});
