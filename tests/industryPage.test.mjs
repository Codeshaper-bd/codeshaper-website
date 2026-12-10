import { test } from "node:test";
import assert from "node:assert/strict";
import { storyPage } from "../scripts/cms/transform.mjs";
import { storyToCms } from "../scripts/cms/story-to-cms.mjs";
import { INDUSTRY_STORY } from "../src/lib/industryStory.ts";

/** What the CMS export does to `photo_id`: it becomes {url, alt}. */
const asExported = (data) => ({
  ...data,
  sections: data.sections.map((s) => (s.type === "segments" ? { ...s, data: { ...s.data, items: s.data.items.map(({ photo_path, ...g }) => ({ ...g, photo: photo_path ? { url: photo_path, alt: g.alt } : null })) } } : s)),
});

test("every built-in industry page survives the trip through the CMS unchanged", () => {
  for (const [slug, page] of Object.entries(INDUSTRY_STORY)) {
    const back = storyPage({ title: slug, data: asExported(storyToCms(page)) });
    assert.deepEqual(JSON.parse(JSON.stringify(back)), JSON.parse(JSON.stringify(page)), slug);
  }
});

test("no sections means the industry keeps its old page", () => {
  assert.equal(storyPage({ title: "X", data: {} }), undefined);
  assert.equal(storyPage({ title: "X", data: { sections: [{ type: "faq", data: { on: false } }] } }), undefined);
});

test("switched-off, unknown and repeated sections are dropped; order is kept", () => {
  const p = storyPage({ title: "X", data: { sections: [
    { type: "cta", data: { on: true, title: "Talk to us" } },
    { type: "proof", data: { on: false } },
    { type: "nope", data: { on: true } },
    { type: "faq", data: { on: true } },
    { type: "cta", data: { on: true } },
  ] } });
  assert.deepEqual(p.sections.map((s) => s.type), ["cta", "faq"]);
  assert.equal(p.sections[0].title, "Talk to us");
});

test("a research number without an https source is never shown", () => {
  const p = storyPage({ title: "X", data: { sections: [{ type: "cost", data: { on: true, title: "T", question: "Q?", answer: "A.", evidence: [
    { value: "23%", label: "missed", source_label: "Journal", source_url: "https://example.org/a" },
    { value: "99%", label: "made up", source_label: "Nobody", source_url: "" },
    { value: "50%", label: "unsafe", source_label: "Bad", source_url: "javascript:alert(1)" },
  ] } }] } });
  assert.deepEqual(p.sections[0].evidence.map((e) => e.value), ["23%"]);
});

test("incomplete sections are left out with a warning, not shown half-empty", () => {
  const warnings = [];
  const p = storyPage({ title: "Logistics", data: { sections: [
    { type: "cost", data: { on: true, title: "T" } },
    { type: "build", data: { on: true, modules: [{ time: "9", moment: "m", pain: "p", title: "Tracker", fix: "f", screen_kind: "inbox", inbox_rows: [] }] } },
    { type: "faq", data: { on: true } },
  ] } }, (w) => warnings.push(w));
  assert.deepEqual(p.sections.map((s) => s.type), ["faq"]);
  assert.equal(warnings.length, 2);
  assert.match(warnings.join(" "), /Tracker/);
});

test("numbers from the CMS are kept in a safe range", () => {
  const p = storyPage({ title: "X", data: { sections: [{ type: "value", data: { on: true, unit: "calls", per_day: "100000", minutes: "-3", share: "abc" } }] } });
  assert.deepEqual(p.sections[0], { type: "value", unit: "calls", perDay: 1000, minutes: 1, share: 50 });
});
