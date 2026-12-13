# Partner Program page: design

Date: 2026-12-13 · Status: approved by owner · Route: `/partner-program` (renamed by the owner, 2026-12-13)

## Intent

Codeshaper wants a second growth channel: people and businesses who already have client relationships bring those clients to Codeshaper and earn from it. Two programs:

- **Referral:** an individual, company or organization introduces a client. Codeshaper contracts, delivers and invoices. The referrer earns an agreed reward.
- **White-label:** an agency or studio sells to its own client under its own brand; Codeshaper builds behind it. The partner earns its margin on top of Codeshaper's partner rate.

Rewards are **negotiated per partnership** (flat fee or percentage), so the page publishes **no amount**. It publishes the **rules** instead, and puts everything commercial behind an **NDA-protected process** (owner decision, 2026-12-13, following Musemind's approach).

Who reads it: consultants, freelancers, past clients, agencies, studios, SaaS and cloud vendors, accelerators, chambers and communities, mostly the same regions as Codeshaper's buyers. What they need to decide: *is this worth my reputation, will I get paid, will my client be safe, and do I keep the relationship?*

## Goals

- A partner understands both programs, the rules and the process in one read, and applies.
- Every claim on the page is something Codeshaper will honour. No invented figures.
- Applications land in the CMS as leads, with the existing lead email, without a new backend.
- Header: **Products moves into the Company dropdown; "Partners" takes its slot.**

## Non-goals (now)

- Partner portal, referral links, tracking dashboards, automated payouts.
- Earnings calculator, tiers or published commission rates.
- Co-sell, technology/strategic alliances and ecosystem programs (add later, each only when real).
- CMS-editable copy for this page (copy lives in code, as `engagementContent.ts` does; can move to the CMS later).

## Anti-goals (failure even if it "works")

- A number or calculator that partners later quote back as a promise.
- A dark section, glow blobs or generic AI art (owner rules).
- The Partner page competing with "Book a Call" for buyers: it must read clearly as *for partners*, not a sales page for clients.
- Promising white-label confidentiality, NDA or payout timing that the business cannot deliver.

## Constraints (from `ai/context/decisions.md` and `ai/rules/design.md`)

- No dark sections sitewide; each section carries `theme-light`; sections alternate default page background and white card.
- One page hero for every inner page: `HeroBackdrop`, left-aligned on the site grid, frosted breadcrumb pill.
- Semantic tokens; existing `SectionEyebrow` / `SectionTitle`, `FaqAccordion`, `Reveal`, `Breadcrumbs`, `JsonLd`.
- One primary action per view; real proof only; placeholders visibly labelled; WCAG AA; reduced motion respected.
- Major visual changes: two directions shown to the owner before building (see Visual direction).
- Port 3000 is the owner's dev server; use 3100+ for checks.

## Approaches considered

| | Approach | Trade-off | Verdict |
|---|---|---|---|
| A | **Two programs (Referral + White-label), rules-not-numbers, NDA-protected process** | Launchable now; every line backed; less "big alliance" feel | **Chosen** (owner: NDA process + white-label, rest delegated) |
| B | Full alliance hub (5+ programs, comparison, calculator) like Musemind/Folio3/reference 3 | Looks bigger; oversells programs not yet real; calculator conflicts with negotiated rewards | Rejected for now |
| C | A section on Contact/About with a form | Cheapest; too thin to justify a header slot | Rejected |

## Page structure

Backgrounds alternate: **D** = default page background, **W** = white floating card.

1. **Hero (shared hero).** Breadcrumb Home › Partners. Eyebrow "Partner program". H1: *"Bring the client. We'll build the software."* One line: "Refer clients or white-label our engineering. Terms are agreed with you, under NDA, before anything is shared." Primary: **Apply to partner** (scrolls to the form). Secondary text link: "How it works". Below: real hero figures from CMS › Clients & trust indicators (years, brands, reviews) plus the Clutch badge. Right side (≥1280px): the visual chosen in *Visual direction*.
2. **Two programs (W).** Two equal cards, Referral and White-label. Each: who it's for, what you do, what we do, who owns the client, how you earn ("A reward agreed in writing: flat fee or revenue share" / "Your margin on our partner rate"), button "Apply as referral partner" / "Apply as white-label partner" (preselects the form's type).
3. **Who it's for (D).** Three lanes: **Individuals** (consultants, freelancers, advisors, past clients), **Companies** (agencies, design studios, SaaS and cloud vendors, IT firms), **Organizations** (accelerators, VCs, chambers, communities). Each with 3–4 examples and which program usually fits.
4. **How rewards work (W): the rules, no amount.** Six short rules:
   - Agreed in writing before your first introduction.
   - Flat fee or share of revenue, set by deal size, your role and length of the engagement.
   - Paid after the client pays us, within **[X] days** of each paid invoice.
   - Your introduction is protected for **[X] months** once we accept it.
   - First registered, accepted introduction owns the client; if the client was already talking to us, we tell you before you share anything.
   - Statement with every payout.
5. **NDA-protected process (D): the centrepiece.** Six steps: Apply → Fit call → Mutual NDA → Partnership terms (reward, scope, rules) → First introduction or first white-label project → Delivery and payout. Beside it, a stack of "locked" term cards (Commercial terms, Reward rules, Client ownership, White-label operating model) that read "Shared after NDA". Light treatment, real content labels, no fake document text.
6. **Who holds what (W).** Table, Referral vs White-label: client relationship, contract with the client, branding, who delivers, who the client talks to, IP ownership (client), how you earn, confidentiality. Scrolls sideways on phones.
7. **What your clients get (D).** The five service groups and five engagement models from `data/services.ts`, linking to their pages; real proof strip (case studies, Clutch, reviews). Reuses data, not the Services section design.
8. **Good fit / Not a fit (W).** Two lists. Not a fit: unverified introductions, upfront-fee requests, unwillingness to sign an NDA, spam lead lists.
9. **FAQ (D).** `FaqAccordion` + FAQPage JSON-LD. How is my reward decided · When am I paid · How is a referral attributed · What if the client already knows Codeshaper · Who owns the client relationship · Will you contact my client without me (no; never in white-label) · Does my white-label client ever see your brand · Do I need to sign an NDA · Can I do both programs · Is there a minimum · Which countries and payment methods.
10. **Apply (W).** Left: "What happens next" (3 steps, reply within **[X] business days**). Right: form.
    - Partner program: Referral / White-label (segmented, preselectable via `?type=`).
    - Partner as: Individual / Company / Organization.
    - Name*, work email*, company or organization (required unless Individual), country*, website or LinkedIn, "Who are your clients and which sectors?"* (textarea), consent: "Codeshaper may contact me about the partner program and an NDA"*. Hidden honeypot.
    - Success state replaces the form; errors inline, as the contact form does.

Mobile: every two-column block stacks; the locked-cards visual becomes a single card; table scrolls.

## Data flow

- New route `src/app/api/partner/route.ts`, same guards as `/api/contact` (`refuseJsonPost`, `tooMany`, honeypot, `text()` limits), then `submit({ kind: "leads" })` with:
  - `reason`: `"Partner application"` (≤40 chars, CMS allows free text)
  - `service`: `"Referral partner"` or `"White-label partner"`
  - `company`, `name`, `email`, `page_url`
  - `brief`: composed lines: partner as, country, website, clients and sectors.
- **No CMS schema change.** The CMS already accepts `reason`, `service`, `company`, `brief`; the lead email goes out as today. Optional follow-up: a "Partner applications" filter in CMS › Leads (by `reason`).
- Copy and lists in `src/lib/partnerContent.ts`.

## Navigation and site wiring

- **Header** (CMS › Settings › Navigation, synced to `src/content/header.json`): replace the `Products` link with link `Partners` → `/partners`; add `{ label: "Products", href: "/products", icon: "package" }` to the Company group (order: About, Products, Contact). Do it in the CMS so the next sync doesn't revert it; check the mobile menu and tab bar pick it up.
- Footer Company column: add "Partner program".
- `mainMeta("partners")` SEO entry (title ≤60 incl. brand, description ≤160), share card in `lib/ogPages.ts`, `sitemap.ts`, site-map page, `llms.txt`.

## Visual direction (decided 2026-12-13)

Two directions were mocked up (`.superpowers/brainstorm/*/content/partner-directions-v2.html`); the owner delegated the pick and the **combination** was chosen:

- **Hero visual (superseded 2026-12-13 by the owner: hairline isometric animated illustration, see decisions.md) = Deal flow.** A white card on the hero mist with a Referral / White-label segmented switch and three nodes: *You · Partner* (top left), *Your client* (top right), *CodeShaper* (bottom centre), joined by thin lines; the active path is a moving brand-coloured dash (static under reduced motion). Referral: tags "Introduction", "Agreed reward → you", "Contract & delivery"; client "Signs with CodeShaper". White-label: tags "Your contract, your brand", "Partner rate · NDA", caption "Behind your brand"; client "Signs with you · Sees only your brand". Footer line: client relationship (shared / yours alone) and how you earn. Below 1280px it sits under the hero text; on phones the nodes stack vertically with the lines hidden.
- **NDA section = The agreement.** Left: six vertical steps with numbered dots; steps 1–3 (Apply, Fit call, Mutual NDA) are brand-filled. Right (sticky on desktop): a page-background panel "Shared after the NDA" with four locked rows (Commercial terms, Reward rules, Client ownership, White-label operating model), each with a lock label and blurred bars, and the button "Request NDA & terms" (scrolls to the form).
- Section 4 (How rewards work) shows the six rules as the agreement-style list (check, rule, short note), so the hero no longer needs the document stack.
- No dark cards: the last step uses brand-soft, not ink.

## Owner inputs (set 2026-12-13 from industry standard; owner delegated)

- **Payout:** within 30 days of each client payment we receive (Dakno, Novi Digital, Ecommerce Paradise use the same rule).
- **Introduction protection:** 12 months from our acceptance (between SaaS deal registration, 60–90 days, and ScienceSoft, 18 months; fits service sales cycles).
- **Application reply:** within 2 business days.
- **NDA:** Common Paper Mutual NDA v1.0 (CC BY 4.0) with a Codeshaper cover page; a lawyer must review the cover page (governing law, term) before first use.

Originally open:

- Payout timing after the client pays ([X] days) and payment methods.
- Introduction protection window ([X] months).
- Application reply time ([X] business days).
- NDA template (legal) and who signs it.
- Confirmation that white-label confidentiality (client never sees Codeshaper) is operationally true.

## Risks (red team) and mitigations

- **No number, so fewer applicants.** Mitigated by firm published rules and a fast reply promise; revisit after 3 months of applications.
- **Attribution disputes.** First-registered-and-accepted rule plus a written protection window.
- **Distracts buyers from booking a call.** The page speaks only to partners; its header slot replaces Products, not Book a Call; buyers still reach the products in Company and the footer.
- **White-label brand leaks** (Codeshaper staff or tools visible to the end client). Needs an internal operating checklist before the first white-label deal.
- **Spam applications.** Same rate limit and honeypot as the contact form; CMS triage by `reason`.

## Left to the builder

Component split, exact copy polish within the above, icons from `lib/icons`, animation (subtle `Reveal` only), and QA at 1440/768/390 with `09-design-qa-checklist.md`.
