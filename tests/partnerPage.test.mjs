import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PARTNER_OWNER_INPUTS, partnerFaqs } from "../src/lib/partnerContent.ts";

test("autofill cannot fill the partner form's bot trap", () => {
  // a real "company" field sits beside it, so the trap must not look like a company field to the browser
  const form = readFileSync("src/components/partners/PartnerForm.tsx", "utf8");
  const route = readFileSync("src/app/api/partner/route.ts", "utf8");
  assert.ok(!form.includes('name="company_website"'));
  assert.match(form, /name="hp_note"[^>]*autoComplete="new-password"/);
  assert.ok(route.includes(".hp_note"));
  assert.ok(!route.includes("company_website"));
});

test("the hero names the Clutch award exactly", () => {
  const hero = readFileSync("src/components/partners/PartnerHero.tsx", "utf8");
  assert.match(hero, /Auckland 2026/);
  assert.doesNotMatch(hero, /"Clutch Top Software Developers 2026"/);
});

test("the FAQ claims no partners we do not have", () => {
  const text = partnerFaqs(PARTNER_OWNER_INPUTS).map((f) => f.a).join(" ");
  assert.doesNotMatch(text, /\bmany (agencies|partners)\b/i);
});

test("the hero shows the hairline illustration, labelled, and it holds still for reduced motion", () => {
  const hero = readFileSync("src/components/partners/PartnerHero.tsx", "utf8");
  assert.ok(hero.includes("<PartnerIllustration"));
  assert.ok(!hero.includes("DealFlow"));
  // DealFlow (S2 "The deal") is a different, later illustration; it must also hold still for reduced motion
  const flow = readFileSync("src/components/partners/DealFlow.tsx", "utf8");
  assert.match(flow, /usePrefersReducedMotion/);
  assert.match(flow, /\{!reduced &&/);
  const art = readFileSync("src/components/partners/PartnerIllustration.tsx", "utf8");
  assert.match(art, /role="img"/);
  assert.match(art, /aria-label="[^"]{20,}"/);
  const css = readFileSync("src/app/globals.css", "utf8");
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{[^}]*\.pi-/);
  assert.ok(!css.includes(".deal-wire"));
});

test("the hero is as plain as a service hero but keeps its figures", () => {
  const hero = readFileSync("src/components/partners/PartnerHero.tsx", "utf8");
  assert.ok(!hero.includes("SectionEyebrow"), "no eyebrow above the title");
  assert.match(hero, /from-card/, "same hero wash as the service pages (works in both themes)");
  for (const label of ["years building", "brands served", "client reviews", "Auckland 2026"]) assert.ok(hero.includes(label), label);
});
