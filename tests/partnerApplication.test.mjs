import { test } from "node:test";
import assert from "node:assert/strict";
import { parsePartnerApplication, programFromParam } from "../src/lib/partnerApplication.ts";

const ID = "11111111-1111-4111-8111-111111111111";
const base = { program: "referral", kind: "Individual", name: "Ana Ruiz", email: "ana@example.test", country: "Spain", clients: "Fintech startups in Madrid", consent: true, submission_id: ID };
const parse = (b) => parsePartnerApplication(b, "https://codeshaper.net/partner-program", () => "22222222-2222-4222-8222-222222222222");

test("a referral individual becomes a partner lead without a company", () => {
  const r = parse(base);
  assert.equal(r.ok, true);
  assert.equal(r.data.reason, "Partner application");
  assert.equal(r.data.service, "Referral partner");
  assert.equal(r.data.submission_id, ID);
  assert.equal(r.data.company, undefined);
  assert.equal(r.data.page_url, "https://codeshaper.net/partner-program");
  assert.equal(r.data.brief, "Partner as: Individual\nCountry: Spain\nClients and sectors: Fintech startups in Madrid");
});

test("white-label maps to its service and companies must name themselves", () => {
  const r = parse({ ...base, program: "white-label", kind: "Company", company: "Studio X" });
  assert.equal(r.data.service, "White-label partner");
  assert.equal(r.data.company, "Studio X");
  assert.deepEqual(parse({ ...base, kind: "Company" }), { ok: false, error: "Please add your company or organization." });
  assert.deepEqual(parse({ ...base, kind: "Organization", company: "  " }), { ok: false, error: "Please add your company or organization." });
});

test("an individual's stray company field is not sent", () => {
  assert.equal(parse({ ...base, company: "Leftover Ltd" }).data.company, undefined);
});

test("required fields, consent and choices are enforced", () => {
  assert.deepEqual(parse({ ...base, name: " " }), { ok: false, error: "Name is required." });
  assert.deepEqual(parse({ ...base, email: "nope" }), { ok: false, error: "A valid email is required." });
  assert.deepEqual(parse({ ...base, consent: false }), { ok: false, error: "Please agree so we can contact you." });
  assert.deepEqual(parse({ ...base, program: "reseller" }), { ok: false, error: "Please choose a partner program." });
  assert.deepEqual(parse({ ...base, kind: "Robot" }), { ok: false, error: "Please choose a partner program." });
  assert.deepEqual(parse({ ...base, country: "" }), { ok: false, error: "Please add your country." });
  assert.deepEqual(parse({ ...base, clients: "" }), { ok: false, error: "Tell us who your clients are." });
  assert.deepEqual(parse(null), { ok: false, error: "Invalid request body." });
});

test("a bad submission id is replaced, long text is trimmed, website is kept", () => {
  const r = parse({ ...base, submission_id: "x", clients: "a".repeat(9000), website: "https://ana.example" });
  assert.equal(r.data.submission_id, "22222222-2222-4222-8222-222222222222");
  assert.ok(r.data.brief.length <= 5000);
  assert.match(r.data.brief, /Website: https:\/\/ana\.example/);
});

test("an empty page url is left out", () => {
  assert.equal(parsePartnerApplication(base, "", () => ID).data.page_url, undefined);
});

test("the ?type= value falls back to referral", () => {
  assert.equal(programFromParam("white-label"), "white-label");
  assert.equal(programFromParam("WHITE-LABEL"), "white-label");
  assert.equal(programFromParam("team-extension"), "team-extension");
  for (const v of ["reseller", "", null, undefined]) assert.equal(programFromParam(v), "referral");
});
