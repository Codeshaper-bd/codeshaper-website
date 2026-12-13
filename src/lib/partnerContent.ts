import type { Faq } from "@/components/system/FaqAccordion";
import type { PartnerProgram } from "@/lib/partnerApplication";

/**
 * Words for /partner-program (design: docs/superpowers/specs/2026-12-13-partner-program-design.md).
 * Rewards are negotiated per partnership: never put an amount, rate or tier here.
 */

/**
 * Partner terms the page states. Owner, 13 Dec 2026: "use the standard" (decisions.md).
 * null shows a labelled placeholder (components/partners/OwnerInput) and blocks launch.
 */
export const PARTNER_OWNER_INPUTS: { payoutDays: number | null; protectionMonths: number | null; replyBusinessDays: number | null } = {
  payoutDays: 30,
  protectionMonths: 12,
  replyBusinessDays: 2,
};

export const PARTNER_HERO = {
  eyebrow: "Partner program",
  title: "Bring the client. We'll build the software.",
  lede: "Refer clients or white-label our engineering. Your terms are agreed with you, under NDA, before anything is shared.",
};

export type Program = { id: PartnerProgram; name: string; tagline: string; forWho: string; youDo: string; weDo: string; owner: string; earn: string; cta: string };
export const PROGRAMS: Program[] = [
  {
    id: "referral",
    name: "Referral",
    tagline: "Introduce a client. We take it from there.",
    forWho: "Individuals, companies and organizations with clients who need software.",
    youDo: "Introduce the client by email or on a call.",
    weDo: "Scope, contract, design, build and launch, and keep you updated.",
    owner: "Shared: the client contracts with CodeShaper.",
    earn: "A reward agreed in writing: a flat fee or a share of revenue.",
    cta: "Apply as referral partner",
  },
  {
    id: "white-label",
    name: "White-label",
    tagline: "Sell under your brand. We build behind it.",
    forWho: "Agencies, design studios and consultancies that sell software to their own clients.",
    youDo: "Own the client, the contract and the brand.",
    weDo: "Design and engineer under your name, under NDA, to your process.",
    owner: "Yours alone: your client never sees our brand.",
    earn: "Your margin on top of our partner rate.",
    cta: "Apply as white-label partner",
  },
];

export const AUDIENCES: { title: string; icon: string; examples: string[]; fit: string }[] = [
  { title: "Individuals", icon: "user", examples: ["Consultants and advisors", "Freelancers", "Fractional CTOs", "Past clients"], fit: "Usually Referral" },
  { title: "Companies", icon: "building-2", examples: ["Digital and marketing agencies", "Design studios", "SaaS and cloud vendors", "IT and consulting firms"], fit: "Referral or White-label" },
  { title: "Organizations", icon: "users", examples: ["Accelerators and incubators", "Investors and VCs", "Chambers and trade bodies", "Founder communities"], fit: "Usually Referral" },
];

/** note: a short text, or which owner value to show. */
export const REWARD_RULES: { rule: string; note: string | { days: true } | { months: true } }[] = [
  { rule: "Agreed in writing before your first introduction", note: "always" },
  { rule: "A flat fee or a share of revenue", note: "set by deal size, your role and length of work" },
  { rule: "Paid after the client pays us", note: { days: true } },
  { rule: "Your introduction is protected once we accept it", note: { months: true } },
  { rule: "The first registered, accepted introduction owns the client", note: "if they already talk to us, we tell you first" },
  { rule: "A statement with every payout", note: "full view" },
];

export const NDA_STEPS: { title: string; body: string }[] = [
  { title: "Apply", body: "A two-minute form. Tell us who your clients are and which program fits." },
  { title: "Fit call", body: "30 minutes to see if our work suits your clients." },
  { title: "Mutual NDA", body: "Signed before any terms, rates or client names are shared." },
  { title: "Partnership terms", body: "Reward, scope and client ownership, agreed in writing." },
  { title: "First introduction", body: "Or your first white-label brief. Protected from the day we accept it." },
  { title: "Delivery and payout", body: "We deliver; you are paid after each client payment." },
];

export const LOCKED_TERMS: { title: string; icon: string }[] = [
  { title: "Commercial terms", icon: "briefcase" },
  { title: "Reward rules", icon: "percent" },
  { title: "Client ownership", icon: "handshake" },
  { title: "White-label operating model", icon: "tag" },
];

export const HOLDS: { row: string; referral: string; whiteLabel: string }[] = [
  { row: "Client relationship", referral: "Shared", whiteLabel: "Yours alone" },
  { row: "Contract with the client", referral: "CodeShaper", whiteLabel: "You" },
  { row: "Branding the client sees", referral: "CodeShaper", whiteLabel: "Your brand only" },
  { row: "Who delivers", referral: "CodeShaper", whiteLabel: "CodeShaper, behind you" },
  { row: "Who the client talks to", referral: "CodeShaper, with you informed", whiteLabel: "You, or us as your team" },
  { row: "Who owns the IP", referral: "The client", whiteLabel: "The client" },
  { row: "How you earn", referral: "Agreed reward", whiteLabel: "Your margin on our partner rate" },
  { row: "Confidentiality", referral: "Mutual NDA", whiteLabel: "Mutual NDA" },
];

export const GOOD_FIT = [
  "Agencies and studios that turn down development work",
  "Consultants and advisors trusted by founders",
  "SaaS, cloud and platform vendors whose clients need custom work",
  "Accelerators, investors and communities with growing startups",
  "Past clients who know how we work",
];

export const NOT_A_FIT = [
  "Unverified introductions or bought lead lists",
  "Anyone asking for fees upfront",
  "Introductions the client has not agreed to",
  "Partners unwilling to sign a mutual NDA",
];

export function partnerFaqs(v: typeof PARTNER_OWNER_INPUTS): Faq[] {
  const days = v.payoutDays ? `within ${v.payoutDays} days` : "within the days set in your terms";
  const months = v.protectionMonths ? `${v.protectionMonths} months` : "the period set in your terms";
  return [
    { q: "How is my reward decided?", a: "We agree it with you, in writing, before your first introduction. It is a flat fee or a share of revenue, depending on the size of the work, your role and how long the engagement runs." },
    { q: "When am I paid?", a: `After the client pays us: ${days} of each client payment we receive, with a statement showing what it covers.` },
    { q: "How is a referral attributed?", a: `Register the introduction with us. Once we accept it, it is yours for ${months}. If two partners introduce the same client, the first registered and accepted introduction counts.` },
    { q: "What if the client already knows CodeShaper?", a: "We check before you share anything. If the client is already talking to us, we tell you straight away, so nobody wastes an introduction." },
    { q: "Who owns the client relationship?", a: "In Referral, the client contracts with CodeShaper and you stay informed. In White-label, the client is yours alone: your contract, your brand." },
    { q: "Will you contact my client without me?", a: "No. We only contact a client you have introduced, with your agreement. In White-label we never contact your client unless you ask us to join as your team." },
    { q: "Does my white-label client ever see your brand?", a: "No. We work under your name, in your tools if you prefer, and the confidentiality is part of the mutual NDA." },
    { q: "Do I need to sign an NDA?", a: "Yes, a mutual NDA, before any terms, rates or client names are shared. It protects you as much as us." },
    { q: "Can I join both programs?", a: "Yes. You can refer some clients and white-label others; we agree terms for each." },
    { q: "Is there a minimum number of introductions?", a: "No. One good introduction is enough to start." },
  ];
}
