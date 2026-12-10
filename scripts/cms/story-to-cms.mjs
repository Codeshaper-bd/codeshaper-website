/**
 * The other direction of storyPage() in transform.mjs: a built-in industry page
 * (src/lib/industryStory.ts) → the CMS's Industry `data` fields, so it can be
 * loaded into CMS › Industries › Page sections once. Photos are given as the
 * website file path (`photo_path`); the CMS import turns them into images.
 *
 *   node --experimental-strip-types scripts/cms/story-to-cms.mjs healthcare > healthcare.json
 */

const screenFields = (sc) => {
  const base = { screen_kind: sc.kind, screen_app: sc.app, action: sc.action };
  switch (sc.kind) {
    case "inbox": return { ...base, inbox_rows: sc.rows.map((r) => ({ ...r })) };
    case "extract": return { ...base, extract_file: sc.file, extract_lines: sc.lines.join("\n"), extract_fields: sc.fields.map((f) => ({ label: f.label, value: f.value, check: !!f.check })) };
    case "draft": return { ...base, draft_title: sc.title, draft_meta: sc.meta, draft_parts: sc.parts.map((p) => ({ label: p.label, text: p.text, check: p.check ?? "" })) };
    case "risk": return { ...base, risk_day: sc.day, risk_rows: sc.rows.map((r) => ({ ...r })) };
  }
};

const block = (s) => {
  const on = { on: true, title: s.title ?? "" };
  switch (s.type) {
    case "cost": return { ...on, question: s.question, answer: s.answer, day_label: s.dayLabel, evidence: s.evidence.map((e) => ({ value: e.value, label: e.label, source_label: e.source.label, source_url: e.source.url })) };
    case "segments": return { ...on, items: s.items.map((g) => ({ name: g.name, text: g.text, start: g.start + 1, photo_path: g.photo ?? null, alt: g.alt ?? "" })) };
    case "build": return { ...on, modules: s.modules.map((m) => ({ time: m.time, moment: m.moment, pain: m.pain, title: m.title, fix: m.fix, ...screenFields(m.screen) })) };
    case "flow": return { ...on, lane_1: s.lanes[0], lane_2: s.lanes[1], lane_3: s.lanes[2], steps: s.steps.map((x) => ({ lane: x.lane + 1, title: x.title, text: x.text })) };
    case "value": return { ...on, unit: s.unit, per_day: s.perDay, minutes: s.minutes, share: s.share };
    case "plan": return { ...on, first_task: s.firstTask, phases: s.phases ?? [] };
    case "trust": return { ...on, always: s.always.join("\n"), never: s.never.join("\n"), rules: s.rules.join("\n") };
    default: return on;
  }
};

/** @param {import("../../src/lib/industryStory.ts").StoryPage} page */
export function storyToCms(page) {
  return { headline: page.headline, intro: page.intro, faqs: page.faqs.map((f) => ({ q: f.q, a: f.a })), sections: page.sections.map((s) => ({ type: s.type, data: block(s) })) };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { INDUSTRY_STORY } = await import("../../src/lib/industryStory.ts");
  const page = INDUSTRY_STORY[process.argv[2]];
  if (!page) {
    console.error(`No built-in page for "${process.argv[2]}". Known: ${Object.keys(INDUSTRY_STORY).join(", ")}`);
    process.exit(1);
  }
  console.log(JSON.stringify(storyToCms(page), null, 1));
}
