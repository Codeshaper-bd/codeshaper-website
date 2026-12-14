import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../src/components/services/ServiceIllustration.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
const grid = readFileSync(new URL("../src/components/services/ServicePageParts.tsx", import.meta.url), "utf8");
const services = JSON.parse(readFileSync(new URL("../src/content/services.json", import.meta.url), "utf8"));
const list = Array.isArray(services) ? services : services.services ?? Object.values(services).flat();

test("every AI Agents & Automation service has its own animated illustration", () => {
  const slugs = list.filter((s) => s.groupSlug === "ai-agents-automation").map((s) => s.slug);
  assert.equal(slugs.length, 6);
  for (const slug of slugs) assert.match(src, new RegExp(`"${slug}":`), `no drawing for ${slug}`);
});

test("the service cards use the illustrations and keep the icon as a fallback", () => {
  assert.match(grid, /ServiceIllustration/);
  assert.match(grid, /<Icon name=\{svc\.icon\}/);
});

test("the illustrations follow the theme and stop under reduced motion", () => {
  assert.doesNotMatch(src, /#[0-9a-f]{3,6}\b/i, "colours come from theme tokens, not hex");
  assert.match(css, /prefers-reduced-motion: reduce\)\s*\{[^}]*\.si-/);
});

test("each drawing builds itself piece by piece, and shows whole under reduced motion", () => {
  for (const name of ["Consulting", "Agent", "Workflow", "Chatbot", "Voice", "Document"]) {
    const body = src.slice(src.indexOf(`function ${name}()`), src.indexOf("\n}\n", src.indexOf(`function ${name}()`)));
    const steps = (body.match(/build\(\d/g) ?? []).length;
    const looped = /\.map\([\s\S]*build\(i\)/.test(body);
    assert.ok(steps >= 3 || looped, `${name} should build in at least 3 steps`);
  }
  assert.match(css, /@keyframes si-build-0/);
  assert.match(css, /prefers-reduced-motion: reduce\)\s*\{[^}]*\.si-b\b/);
});
