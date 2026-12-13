# Partner Program Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship `/partners`: a light, NDA-led Partner Program page with Referral and White-label programs, an application form that lands in the CMS as a lead, and the header change (Partners replaces Products; Products moves into Company).

**Architecture:** A server-rendered page (`src/app/partners/page.tsx`) built from small section components in `src/components/partners/`, with all copy in `src/lib/partnerContent.ts`. Two client islands: the hero's deal-flow switch and the application form. The form posts to a new `/api/partner` route that validates with a pure function and reuses the existing lead intake (`submit({ kind: "leads" })`), so the CMS needs no schema change.

**Tech Stack:** Next.js 15 App Router, React 19, Tailwind v4 with semantic tokens (`theme-light`), TypeScript, `node:test` with `--experimental-strip-types`.

**Spec:** `docs/superpowers/specs/2026-12-13-partner-program-design.md` (read it with this plan; mockup: `.superpowers/brainstorm/*/content/partner-directions-v2.html`).

## Global Constraints

- No dark sections or dark cards; every section and white card carries `theme-light`; sections alternate default (D) and white card (W) in the spec's order.
- Inner-page hero = `HeroBackdrop` + frosted `Breadcrumbs`, content left-aligned on `max-w-7xl lg:px-10`, text `max-w-3xl`.
- No reward amount, calculator, tiers or invented figures anywhere. Hero figures come from the CMS hero figures already used on the site (years, brands, reviews) and the real Clutch badge.
- Unconfirmed owner values render through one `OwnerInput` component as a visibly labelled placeholder (`[X] days`, `[X] months`, `[X] business days`) and are listed in `PARTNER_OWNER_INPUTS`; launch is blocked while any is `null`.
- Headline exactly: "Bring the client. We'll build the software." Lede exactly: "Refer clients or white-label our engineering. Your terms are agreed with you, under NDA, before anything is shared."
- Lead fields: `reason` = `"Partner application"`; `service` = `"Referral partner"` | `"White-label partner"`.
- Motion: `Reveal` only, plus the deal-flow dash; everything static under `prefers-reduced-motion`.
- Never run `pnpm build`, `pnpm build:check` or `pnpm check` (hangs the owner's PC). Use port 3100+ for your own server; never stop port 3000.
- Never commit, push or deploy unless the owner asks in this task. Commit steps below run only with that go-ahead (branch is `staging`).
- Contrast ≥4.5:1 for text; keyboard reachable switch and form; visible focus.

## Review Focus

1. An **Individual** applicant has no company: the form must not require it and the route must accept it; a Company/Organization applicant without a company name must be refused. (Task 1 test)
2. `?type=` with an unknown value (or `?type=WHITE-LABEL`) must fall back to Referral, not crash or select nothing. (Task 5 test)
3. A double click / network retry must not create two leads: the form sends one `submission_id` per attempt and reuses it on retry. (Task 1 test + Task 5 step)
4. CMS down: the route returns 503 with the existing friendly message and the form keeps the typed values. (Task 2 test)
5. Very long or script-laden text in the textarea is trimmed to limits and never echoed back in the response. (Task 1 test)

---

### Task 1: Partner application validation (pure)

**Files:**
- Create: `src/lib/partnerApplication.ts`
- Test: `tests/partnerApplication.test.mjs`

**Interfaces:**
- Consumes: `isEmail`, `text` from `src/lib/intake.ts`.
- Produces:
  - `export const PARTNER_PROGRAMS = ["referral", "white-label"] as const; export type PartnerProgram = (typeof PARTNER_PROGRAMS)[number];`
  - `export const PARTNER_KINDS = ["Individual", "Company", "Organization"] as const; export type PartnerKind = ...;`
  - `export const programFromParam(value: string | null | undefined): PartnerProgram` (case-insensitive; anything else → `"referral"`)
  - `export function parsePartnerApplication(body: unknown, pageUrl: string, newId: () => string): { ok: true; data: Record<string, string> } | { ok: false; error: string }`

- [ ] **Step 1: Write the failing tests** (`tests/partnerApplication.test.mjs`)

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { parsePartnerApplication, programFromParam } from "../src/lib/partnerApplication.ts";

const ID = "11111111-1111-4111-8111-111111111111";
const base = { program: "referral", kind: "Individual", name: "Ana Ruiz", email: "ana@example.test", country: "Spain", clients: "Fintech startups in Madrid", consent: true, submission_id: ID };
const parse = (b) => parsePartnerApplication(b, "https://codeshaper.net/partners", () => "22222222-2222-4222-8222-222222222222");

test("a referral individual becomes a partner lead without a company", () => {
  const r = parse(base);
  assert.equal(r.ok, true);
  assert.equal(r.data.reason, "Partner application");
  assert.equal(r.data.service, "Referral partner");
  assert.equal(r.data.submission_id, ID);
  assert.equal(r.data.company, undefined);
  assert.equal(r.data.brief, "Partner as: Individual\nCountry: Spain\nClients and sectors: Fintech startups in Madrid");
});

test("white-label maps to its service and companies must name themselves", () => {
  assert.equal(parse({ ...base, program: "white-label", kind: "Company", company: "Studio X" }).data.service, "White-label partner");
  assert.deepEqual(parse({ ...base, kind: "Company" }), { ok: false, error: "Please add your company or organization." });
});

test("required fields, consent and choices are enforced", () => {
  assert.equal(parse({ ...base, name: " " }).ok, false);
  assert.equal(parse({ ...base, email: "nope" }).ok, false);
  assert.equal(parse({ ...base, consent: false }).ok, false);
  assert.equal(parse({ ...base, program: "reseller" }).ok, false);
  assert.equal(parse({ ...base, kind: "Robot" }).ok, false);
  assert.equal(parse({ ...base, clients: "" }).ok, false);
});

test("a bad submission id is replaced, long text is trimmed, website is kept", () => {
  const r = parse({ ...base, submission_id: "x", clients: "a".repeat(9000), website: "https://ana.example" });
  assert.equal(r.data.submission_id, "22222222-2222-4222-8222-222222222222");
  assert.ok(r.data.brief.length <= 5000);
  assert.match(r.data.brief, /Website: https:\/\/ana\.example/);
});

test("the ?type= value falls back to referral", () => {
  assert.equal(programFromParam("white-label"), "white-label");
  assert.equal(programFromParam("WHITE-LABEL"), "white-label");
  for (const v of ["reseller", "", null, undefined]) assert.equal(programFromParam(v), "referral");
});
```

- [ ] **Step 2: Run to verify it fails**
Run: `node --experimental-strip-types --no-warnings --test tests/partnerApplication.test.mjs`
Expected: FAIL (module not found).

- [ ] **Step 3: Implement `src/lib/partnerApplication.ts`**
Limits: name 120, email 255, company 160, country 80, website 300, clients 4000, brief 5000 (trim after composing). Brief lines in this order, omitting empty ones: `Partner as:`, `Country:`, `Website:`, `Clients and sectors:`, joined with `\n`. Error copy: name → "Name is required."; email → "A valid email is required."; program/kind → "Please choose a partner program."; company → "Please add your company or organization."; country → "Please add your country."; clients → "Tell us who your clients are."; consent → "Please agree so we can contact you.". `page_url` included only when non-empty. Same UUID regex as `src/app/api/contact/route.ts`.

- [ ] **Step 4: Run to verify it passes** (same command) → PASS.
- [ ] **Step 5: Commit** (owner go-ahead only): `git add src/lib/partnerApplication.ts tests/partnerApplication.test.mjs && git commit -m "feat(partners): validate partner applications"`

### Task 2: `/api/partner` route

**Files:**
- Create: `src/app/api/partner/route.ts`
- Modify: `src/lib/rateLimit.ts` (add `partner: { perVisitor: 6, overall: 100, windowMs: TEN_MINUTES }` to `POLICIES`)
- Modify: `tests/publicForms.test.mjs` (add `"partner"` to the guard-order route list)

**Interfaces:**
- Consumes: `parsePartnerApplication` (Task 1); `refuseJsonPost`, `tooMany`, `submit`, `text`, `cleanPageUrl`.
- Produces: `POST /api/partner` → `{ ok: true }` | `{ ok: false, error: string }` with 400 / 429 / 503, same as `/api/contact`.

- [ ] **Step 1: Extend the test** — change `for (const route of ["contact", "newsletter"])` to `["contact", "newsletter", "partner"]`.
- [ ] **Step 2: Run** `node --experimental-strip-types --no-warnings --test tests/publicForms.test.mjs` → FAIL (file missing).
- [ ] **Step 3: Implement the route** mirroring `src/app/api/contact/route.ts`: `refuseJsonPost(request)` first, then `tooMany(request, "partner")`, JSON parse, honeypot `company_website` → silent `{ ok: true }`, `parsePartnerApplication(body, cleanPageUrl(referer), randomUUID)`, then `submit({ kind: "leads", data })` and the same three result mappings and messages as the contact route.
- [ ] **Step 4: Run** the test again → PASS; `npx tsc --noEmit -p .` → no errors.
- [ ] **Step 5: Commit** (owner go-ahead only).

### Task 3: Content module and page shell with the hero

**Files:**
- Create: `src/lib/partnerContent.ts`
- Create: `src/components/partners/OwnerInput.tsx`
- Create: `src/components/partners/PartnerHero.tsx` (server)
- Create: `src/components/partners/DealFlow.tsx` (`"use client"`)
- Create: `src/app/partners/page.tsx`

**Interfaces:**
- Produces from `partnerContent.ts`:
  - `PARTNER_OWNER_INPUTS: { payoutDays: number | null; protectionMonths: number | null; replyBusinessDays: number | null }` (set: `{ payoutDays: 30, protectionMonths: 12, replyBusinessDays: 2 }`, owner-delegated industry standard, 2026-12-13)
  - `PROGRAMS: { id: PartnerProgram; name: string; forWho: string; youDo: string; weDo: string; owner: string; earn: string; cta: string }[]`
  - `AUDIENCES`, `REWARD_RULES: { rule: string; note: string | "payoutDays" | "protectionMonths" }[]`, `NDA_STEPS: { title: string; body: string }[]` (6), `LOCKED_TERMS: string[]` (4), `HOLDS: { row: string; referral: string; whiteLabel: string }[]`, `GOOD_FIT: string[]`, `NOT_A_FIT: string[]`, `PARTNER_FAQS: Faq[]`
  - All strings copied from the spec's "Page structure" and "Visual direction" sections.
- `OwnerInput({ value, unit }: { value: number | null; unit: string })` → the number + unit, or a dashed amber `[X] {unit}` chip with `title="Owner to confirm"`.
- `DealFlow()` — no props; local state `"referral" | "white-label"`; segmented control is a `role="radiogroup"` with two `role="radio"` buttons and arrow-key support.

- [ ] **Step 1:** Write `partnerContent.ts` and `OwnerInput.tsx`.
- [ ] **Step 2:** Build `DealFlow.tsx` to the spec's "Visual direction" bullet 1 (node labels, tag texts, footer line, white-label caption "Behind your brand"); lines are an inline SVG; the live path uses a CSS dash animation disabled by `motion-reduce:`; below `md` the three nodes stack and the SVG is hidden.
- [ ] **Step 3:** Build `PartnerHero.tsx` (breadcrumb Home › Partners, eyebrow "Partner program", headline, lede, primary "Apply to partner" → `#apply`, outline "How it works" → `#how-it-works`, proof row: `SITE.proof` (`import { SITE } from "@/lib/siteSettings"`) years, brands and reviews with the same fallbacks as `INTRO_STATS` in `src/components/hero/Hero.tsx:103-108` (CMS › Clients & trust indicators), plus the Clutch badge from `public/media/badges/`) with `DealFlow` on the right from `xl` up, below the text otherwise.
- [ ] **Step 4:** `page.tsx`: `metadata = mainMeta("partners", { title: "Partner Program", description: "Refer clients or white-label our engineering. Terms agreed with you under NDA; rewards paid after the client pays.", alternates: { canonical: "/partners" } })`, BreadcrumbList JSON-LD, `SiteShell`, hero only for now.
- [ ] **Step 5: Verify:** `npx tsc --noEmit -p .`; start `pnpm dev --port 3100`; `node scripts/ai/screenshot.mjs --url "/partners"` at 1440 / 768 / 390; toggle the switch with keyboard and confirm labels change. Look at the screenshots.
- [ ] **Step 6: Commit** (owner go-ahead only).

### Task 4: Body sections

**Files:**
- Create in `src/components/partners/`: `Programs.tsx` (W), `Audiences.tsx` (D), `RewardRules.tsx` (W), `NdaProcess.tsx` (D, `id="how-it-works"`), `WhoHoldsWhat.tsx` (W), `ForYourClients.tsx` (D), `FitLists.tsx` (W)
- Modify: `src/app/partners/page.tsx` (add sections + FAQ (D) via `FaqAccordion` with `PARTNER_FAQS` and FAQPage JSON-LD)

**Interfaces:**
- Consumes: Task 3 content exports, `OwnerInput`; `SERVICE_GROUPS` and `ENGAGEMENT_MODELS` from `src/data/services.ts` for `ForYourClients`.
- Program card buttons link to `/partners?type=referral#apply` and `/partners?type=white-label#apply`.

- [ ] **Step 1:** Build each section with `SectionEyebrow` + `SectionTitle` (no subheading line), `Reveal`, and `theme-light`. `NdaProcess` follows the spec's "Visual direction" bullet 2: vertical steps 1–3 brand-filled, sticky panel "Shared after the NDA" with the four locked rows and "Request NDA & terms" → `#apply`. `WhoHoldsWhat` is a table that scrolls sideways under `md`. `RewardRules` renders `OwnerInput` for the two timing rules.
- [ ] **Step 2: Verify:** type check; screenshots at 1440 / 768 / 390 of each section; confirm D/W alternation matches the spec; confirm no element uses an ink/black fill other than buttons.
- [ ] **Step 3: Commit** (owner go-ahead only).

### Task 5: Application form

**Files:**
- Create: `src/components/partners/PartnerForm.tsx` (`"use client"`)
- Create: `src/components/partners/Apply.tsx` (W, `id="apply"`: left "What happens next" with `OwnerInput` for reply days; right the form)
- Modify: `src/app/partners/page.tsx`
- Test: `tests/partnerApplication.test.mjs` (already covers `programFromParam`)

**Interfaces:**
- Consumes: `PARTNER_PROGRAMS`, `PARTNER_KINDS`, `programFromParam` (Task 1); `POST /api/partner` (Task 2).
- `PartnerForm()` reads `useSearchParams().get("type")` through `programFromParam` for the initial program (wrap in `Suspense`).

- [ ] **Step 1:** Fields per spec section 10; company field label switches to "Organization" for Organization and is hidden plus not required for Individual; hidden `company_website` honeypot; consent checkbox text "Codeshaper may contact me about the partner program and an NDA".
- [ ] **Step 2:** One `submission_id` (`crypto.randomUUID()`) created when the visitor first submits and reused for retries until success; button disabled while sending; on error show the route's message inline and keep values; on success replace the form with "Thanks, we'll reply within" + `OwnerInput` reply days.
- [ ] **Step 3: Verify:** type check; with the CMS down, submit and confirm the 503 message shows and values remain; with Docker up (`cd ../codeshaper-cms && docker compose up -d`), submit once and confirm one lead in CMS › Leads with reason "Partner application"; open `/partners?type=white-label#apply` and `/partners?type=bogus#apply`.
- [ ] **Step 4: Commit** (owner go-ahead only).

### Task 6: Navigation and site wiring

**Files:**
- CMS: Settings › Navigation (owner's CMS, Docker must be running): replace link "Products" with link "Partners" → `/partners`; add Products (`/products`, icon `package`) to the Company group between About and Contact. Then `pnpm content:sync`.
- Modify (only if the CMS cannot be reached; tell the owner it will revert on next sync until done in the CMS): `src/content/header.json`
- Modify: `src/components/sections/Footer.tsx` (`COMPANY_LINKS`: add `{ label: "Partner program", href: "/partners" }` after "Client reviews")
- Modify: `src/app/sitemap.ts` (`/partners`, monthly, 0.6; add `"partners"` to the noindex key list), `src/app/site-map/page.tsx` (Company group, after About), `src/app/llms.txt/route.ts` (`line("Partner program", "/partners", "refer clients or white-label our engineering")`), `src/lib/ogPages.ts` (`"/partners": { eyebrow: "Partners", title: "Bring the client. We'll build the software." }`)
- Test: `tests/navigation.test.mjs`

- [ ] **Step 1: Write the failing test**

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import header from "../src/content/header.json" with { type: "json" };

test("Partners sits in the top menu and Products lives under Company", () => {
  const top = header.items.filter((i) => i.type === "link").map((i) => i.href);
  assert.ok(top.includes("/partners"));
  assert.ok(!top.includes("/products"));
  const company = header.items.find((i) => i.type === "group" && i.label === "Company");
  assert.deepEqual(company.links.map((l) => l.href), ["/company/about", "/products", "/contact"]);
});
```

- [ ] **Step 2: Run** `node --experimental-strip-types --no-warnings --test tests/navigation.test.mjs` → FAIL.
- [ ] **Step 3:** Make the CMS change and sync (or the fallback JSON edit), then the footer, sitemap, site-map, llms.txt and og entries.
- [ ] **Step 4: Run** the test → PASS; `pnpm typecheck && pnpm lint && pnpm test` → all pass. Screenshot the desktop header with the Company menu open, and the mobile menu.
- [ ] **Step 5: Commit** (owner go-ahead only).

### Task 7: QA and hand-over

- [ ] **Step 1:** Run the `design-review` project skill on `/partners` (1440 / 768 / 390) and fix every Blocker and Major.
- [ ] **Step 2:** Walk `ai/knowledge/design/09-design-qa-checklist.md`; check keyboard order (switch → buttons → form), visible focus, reduced motion (dash still, no `Reveal` motion).
- [ ] **Step 3:** `pnpm typecheck && pnpm lint && pnpm test` → pass. Stop your port-3100 server.
- [ ] **Step 4:** Add a decisions line in `ai/context/decisions.md` if anything changed during the build, and report to the owner: what shipped, the open `PARTNER_OWNER_INPUTS`, the NDA template, and that they need to run the production build.
