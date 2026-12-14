import type { Faq } from "@/components/system/FaqAccordion";
import type { PartnerProgram } from "@/lib/partnerApplication";

/**
 * Words for /partner-program (design: docs/superpowers/specs/2026-12-13-partner-program-design.md).
 * Referral rate published (owner, 14 Dec 2026, supersedes "never an amount"): see PARTNER_DEAL.
 * The white-label rate stays private until the owner sets it.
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

/** The published referral deal (owner, 14 Dec 2026; market standard, see decisions.md). */
export const PARTNER_DEAL = { rate: 10, trustedRate: 12.5, trustedFrom: 3, months: 12 };

/**
 * Team extension terms (owner, 14 Dec 2026: "ha koro" to adding the program; values not given, so the
 * market standard is used, as on 13 Dec: 3-month minimum, 4+ hours overlap, replacement within 2 weeks,
 * 30 days notice to scale). The monthly rate stays private (shared after the NDA).
 */
export const TEAM_TERMS = { minMonths: 3, overlapHours: 4, replaceWeeks: 2, noticeDays: 30 };

export const PARTNER_HERO = {
  title: "Bring the client. We'll build the software.",
  lede: "Refer clients, white-label our engineering, or add our engineers to your team. Your terms are agreed with you, under NDA, before anything is shared.",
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
    earn: "10% of what the client pays us in their first 12 months; 12.5% from your third client.",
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
  {
    id: "team-extension",
    name: "Team extension",
    tagline: "Our engineers. Your team.",
    forWho: "Agencies, software houses and product teams that need more engineers.",
    youDo: "Lead the work: your roadmap, your tools, your stand-ups.",
    weDo: "Add our engineers to your team, with 4+ hours in your working day.",
    owner: "Yours: the client, the code and the roadmap.",
    earn: "A monthly rate per engineer, with no hiring costs.",
    cta: "Apply for team extension",
  },
];

export const AUDIENCES: { title: string; icon: string; examples: string[]; fit: string }[] = [
  { title: "Individuals", icon: "user", examples: ["Consultants and advisors", "Freelancers", "Fractional CTOs", "Past clients"], fit: "Usually Referral" },
  { title: "Companies", icon: "building-2", examples: ["Digital and marketing agencies", "Design studios", "SaaS and cloud vendors", "IT and consulting firms"], fit: "Any of the three" },
  { title: "Organizations", icon: "users", examples: ["Accelerators and incubators", "Investors and VCs", "Chambers and trade bodies", "Founder communities"], fit: "Usually Referral" },
];

export const NDA_STEPS: { title: string; body: string }[] = [
  { title: "Apply", body: "A two-minute form. Tell us who your clients are and which program fits." },
  { title: "Fit call", body: "30 minutes to see if our work suits your clients." },
  { title: "Mutual NDA", body: "Signed before any terms, rates or client names are shared." },
  { title: "Partnership terms", body: "Reward, scope and client ownership, agreed in writing." },
  { title: "First introduction", body: "Or your first white-label brief, or your first engineers. Protected from the day we accept it." },
  { title: "Delivery and payout", body: "We deliver. Referral partners are paid after each client payment." },
];

export const LOCKED_TERMS: { title: string; icon: string }[] = [
  { title: "White-label partner rate", icon: "percent" },
  { title: "Team extension monthly rates", icon: "briefcase" },
  { title: "Client ownership and non-solicit", icon: "handshake" },
  { title: "White-label operating model", icon: "tag" },
];

/** S8 "Who holds what" (owner, 14 Dec 2026): one column per program. */
export const HOLDS: { row: string; referral: string; whiteLabel: string; team: string }[] = [
  { row: "Client relationship", referral: "Shared", whiteLabel: "Yours alone", team: "Yours alone" },
  { row: "Contract with the client", referral: "CodeShaper", whiteLabel: "You", team: "You" },
  { row: "Brand the client sees", referral: "CodeShaper", whiteLabel: "Your brand only", team: "Your brand only" },
  { row: "Who delivers", referral: "CodeShaper", whiteLabel: "CodeShaper, behind you", team: "Your team, with our engineers in it" },
  { row: "Who leads the work", referral: "CodeShaper, with you informed", whiteLabel: "You, or us as your team", team: "You: your roadmap and stand-ups" },
  { row: "Who owns the code", referral: "The client", whiteLabel: "The client", team: "You, or your client" },
  { row: "The money", referral: "10% to you, 12.5% from your third client", whiteLabel: "Your margin on our partner rate", team: "A monthly rate per engineer" },
  { row: "Confidentiality", referral: "Mutual NDA", whiteLabel: "Mutual NDA", team: "Mutual NDA" },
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
    { q: "How much do I earn?", a: "In Referral, 10% of everything the client pays us in their first 12 months, and 12.5% from your third client onwards. It is confirmed in your written partner agreement before your first introduction. In White-label, you earn your own margin on top of our partner rate." },
    { q: "When am I paid?", a: `After the client pays us: ${days} of each client payment we receive, with a statement showing what it covers.` },
    { q: "How is a referral attributed?", a: `Register the introduction with us. Once we accept it, it is yours for ${months}. If two partners introduce the same client, the first registered and accepted introduction counts.` },
    { q: "What if the client already knows CodeShaper?", a: "We check before you share anything. If the client is already talking to us, we tell you straight away, so nobody wastes an introduction." },
    { q: "Who owns the client relationship?", a: "In Referral, the client contracts with CodeShaper and you stay informed. In White-label, the client is yours alone: your contract, your brand." },
    { q: "Will you contact my client without me?", a: "No. We only contact a client you have introduced, with your agreement. In White-label we never contact your client unless you ask us to join as your team." },
    { q: "Does my white-label client ever see your brand?", a: "No. We work under your name, in your tools if you prefer, and the confidentiality is part of the mutual NDA." },
    { q: "Do I need to sign an NDA?", a: "Yes, a mutual NDA, before any terms, rates or client names are shared. It protects you as much as us." },
    { q: "Can I join more than one program?", a: "Yes. You can refer some clients, white-label others and extend your team with our engineers; we agree terms for each." },
    { q: "Is there a fee to join?", a: "No. Joining is free in every program." },
    { q: "Is there a minimum number of introductions?", a: "No. One good introduction is enough to start." },
  ];
}
