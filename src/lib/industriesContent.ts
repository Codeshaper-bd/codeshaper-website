import type { IndustryLink } from "@/lib/navigation";
import industries from "@/content/industries.json";
import industryServices from "@/content/industryServices.json";
import saas from "@/content/saas.json";

/**
 * Rich content for the Industries Hub (/industries) and the bespoke SaaS
 * detail page (/industries/saas) — everything the thin `IndustryLink` type
 * in navigation.ts doesn't carry (it only holds what the mega menu + the
 * generic DetailPage template need). Kept in its own file rather than
 * bloated onto navigation.ts, the same separation caseStudies.ts already
 * has from navigation.ts.
 *
 * Testimonial personas below are explicit placeholders (invented names/
 * companies), the same convention already used by the homepage's
 * Testimonials.tsx — not real client quotes. Swap for real ones as they're
 * collected.
 */

export type FeaturedIndustry = IndustryLink & {
  challenge: string;
  ctaLabel: string;
  accent: string;
};

/** All industries, each with a challenge line, a CTA, and its own accent — the hub page shows every one, not a "featured 6 + more" split. */
export const FEATURED_INDUSTRIES: FeaturedIndustry[] = industries;

export type UseCase = { icon: string; title: string; description: string };

/**
 * The hub's "what we build" grid, told as the visitor's problem first (owner,
 * 10 Dec 2026). Each problem comes from the industries' own `challenge` lines;
 * `seenIn` lists the industry slugs whose line it is.
 */
export type Bottleneck = { icon: string; problem: string; build: string; seenIn: string[] };

export const BOTTLENECKS: Bottleneck[] = [
  { icon: "users", problem: "People drop off before they finish", build: "Onboarding, booking and checkout flows rebuilt around the step where users give up.", seenIn: ["saas", "travel", "ecommerce"] },
  { icon: "plug", problem: "Your systems don't talk to each other", build: "CRM, payments, ordering and ERP wired together, so data stops living in five places.", seenIn: ["restaurant-food", "real-estate", "enterprise"] },
  { icon: "layout-dashboard", problem: "Operations still run on spreadsheets", build: "Live dashboards for dispatch, production and stock that your team actually opens.", seenIn: ["logistics", "rmg"] },
  { icon: "shield", problem: "Compliance slows every release", build: "Roles, approval steps and audit trails designed in from the first sprint.", seenIn: ["healthcare", "fintech"] },
  { icon: "bar-chart-2", problem: "Nobody quite trusts the numbers", build: "Reporting and AI answers people can check back to the source.", seenIn: ["fintech", "ai", "edtech"] },
  { icon: "refresh-cw", problem: "Your old platform holds you back", build: "Step-by-step migration to something your team isn't afraid to change, with live data intact.", seenIn: ["ecommerce", "enterprise"] },
];

export type VerticalExpertiseCard = { n: string; title: string; description: string; accent: string };

export const VERTICAL_EXPERTISE: VerticalExpertiseCard[] = [
  {
    n: "01",
    title: "Fewer expensive assumptions",
    description: "We already know where SaaS trials leak or where logistics dispatch breaks down — so early decisions start closer to right.",
    accent: "#8a7bff",
  },
  {
    n: "02",
    title: "Vocabulary that matches your team's",
    description: "Discovery moves faster when we already understand your workflows, compliance constraints, and the metrics your team is measured on.",
    accent: "#5b9bdb",
  },
  {
    n: "03",
    title: "Patterns proven under real usage",
    description: "Billing, dispatch, and booking systems we've shipped before, adapted to your specifics instead of built from a blank page.",
    accent: "#3fae82",
  },
  {
    n: "04",
    title: "Honest scoping from day one",
    description: "We'll tell you what's a 6-week sprint and what genuinely needs a bigger engagement — before you commit budget either way.",
    accent: "#d99a4e",
  },
];

export type PillarMapping = { industry: string; industryHref: string; icon: string; accent: string; pillars: { title: string; href: string }[] };

export const INDUSTRY_SERVICE_MAP: PillarMapping[] = industryServices;

export type Quote = { quote: string; name: string; role: string; accent: string };

export const HUB_TESTIMONIALS: Quote[] = [
  {
    quote: "They understood our onboarding funnel faster than vendors we'd worked with for a year.",
    name: "Elena Marsh",
    role: "VP Product, Northlake SaaS",
    accent: "#8a7bff",
  },
  {
    quote: "The dispatch dashboard they built is the first system our ops team actually opens every morning.",
    name: "Ravi Kapoor",
    role: "Ops Director, Freightline Logistics",
    accent: "#5b9bdb",
  },
  {
    quote: "Compliance sign-off used to be our slowest step. It isn't anymore.",
    name: "Dana Whitfield",
    role: "Head of Engineering, Vaultric",
    accent: "#3fae82",
  },
];

export const SAAS_TESTIMONIALS: Quote[] = [
  {
    quote: "Our activation rate moved within the first month of the new onboarding flow shipping.",
    name: "Marcus Lin",
    role: "Founder, Ledgerly",
    accent: "#8a7bff",
  },
  {
    quote: "They rebuilt our billing system without a single day of downtime for existing customers.",
    name: "Priya Chandrasekaran",
    role: "CTO, Northwind Analytics",
    accent: "#d97fc4",
  },
  {
    quote: "Weekly demos meant we never got a surprise — just steady, visible progress.",
    name: "Tobias Reyes",
    role: "Head of Product, Fieldstack",
    accent: "#d99a4e",
  },
];

export type Faq = { q: string; a: string };

export const HUB_FAQS: Faq[] = [
  {
    q: "Which industries do you work with?",
    a: "SaaS, eCommerce, FinTech, real estate, logistics, travel and more. You'll find them all on this page, each with its own page showing what we build there.",
  },
  {
    q: "My industry isn't listed. Can you still help?",
    a: "Most likely. Tell us what your company does and we'll tell you honestly whether we're a good fit.",
  },
  {
    q: "Why does industry experience matter?",
    a: "Every industry has its own weak spots, like bookings, deliveries or sign-ups. We start from what already works in your industry, so you don't pay for us to learn from scratch.",
  },
  {
    q: "What can AI actually do in my industry?",
    a: "It takes over repeated work: reading documents, answering common questions, sorting requests and spotting problems early. Each industry page shows four places to use it and the best one to start with.",
  },
  {
    q: "Where should we start?",
    a: "With one task your team repeats every day. We build for that first, run it next to how you work now, and add more only once it works.",
  },
  {
    q: "Can you share a case study from my industry?",
    a: "We'll show you our closest real project and tell you plainly what's the same and what's different.",
  },
  {
    q: "What about the rules of my industry?",
    a: "We list them before we start building, for example where data must be kept and who can see what, so they're built in from day one.",
  },
  {
    q: "Is our data safe if we use AI?",
    a: "Before we build anything, we agree together what data the system can see, where it's kept, and which outside AI service, if any, can use it.",
  },
  {
    q: "Who owns the code?",
    a: "You do, always. At the end of the project we hand over all the code, designs and documents.",
  },
];

export const HUB_FAQ_STATS = [
  { value: industries.length, label: "Industries served" },
  { value: 6, label: "Real, global collaboration hubs" },
];

export const HUB_FAQ_CTA = {
  title: "Still not sure where you fit?",
  description: "Tell us about your industry and we'll point you to the right fit — honestly, even if it's not us.",
  label: "Book a Call",
  href: "/contact",
};

export const SAAS_FAQS: Faq[] = saas.faqs;

const SNAPSHOT_ACCENTS = ["#8a7bff", "#5b9bdb", "#3fae82"];
export const SAAS_SNAPSHOT = saas.snapshot.map((s, i) => ({ ...s, accent: SNAPSHOT_ACCENTS[i % SNAPSHOT_ACCENTS.length] }));

export const SAAS_PROBLEMS: string[] = saas.problems;

export const SAAS_OUTCOMES: string[] = saas.outcomes;

export type SolutionPillar = { title: string; href: string; items: string[]; icon: string; accent: string };

export const SAAS_SOLUTIONS: SolutionPillar[] = saas.solutions;

export const SAAS_USE_CASES: UseCase[] = saas.useCases;

export type ProcessStep = { n: string; title: string; description: string };

export const SAAS_PROCESS: ProcessStep[] = saas.process;

export type ToolCategory = { category: string; tools: string[]; icon: string; accent: string };

function faqJsonLd(faqs: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export const HUB_FAQ_JSON_LD = faqJsonLd(HUB_FAQS);
export const SAAS_FAQ_JSON_LD = faqJsonLd(SAAS_FAQS);

const STACK_ACCENTS = ["#8a7bff", "#5b9bdb", "#3fae82", "#d99a4e", "#db5a89"];
export const SAAS_STACK: ToolCategory[] = saas.stack.map((s, i) => ({ ...s, accent: STACK_ACCENTS[i % STACK_ACCENTS.length] }));

export const SAAS_FAQ_STATS = [
  { value: 6, label: "Typical weeks to a scoped MVP" },
  { value: 40, suffix: "+", label: "SaaS features shipped to date" },
];

export const SAAS_FAQ_CTA = {
  title: "Not sure where your product stands?",
  description: "Tell us your stage — MVP, growth, or mid-rebuild — and we'll recommend a starting point.",
  label: "Book a Call",
  href: "/contact",
};
