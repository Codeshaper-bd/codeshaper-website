import type { IndustryLink } from "@/lib/navigation";
import { MORE_INDUSTRIES } from "@/lib/moreIndustries";

/**
 * EXPERIMENT (owner, 10 Dec 2026): name industries "AI for …" in the menu and
 * in page titles. Set to false to go back to the old names everywhere.
 */
export const AI_NAMING = true;

// one concrete job per industry, shown under its name in the menu
const LINES: Record<string, string> = {
  ai: "Copilots and agents people trust",
  healthcare: "Bookings and forms without the typing",
  crypto: "Spot risky activity sooner",
  saas: "See who is about to cancel",
  ecommerce: "Show each shopper what fits",
  fintech: "Check the riskiest payments first",
  "real-estate": "Answer every lead at once",
  logistics: "Hear about delays before customers do",
  travel: "Draft trip quotes in minutes",
  edtech: "A study helper for every learner",
  luxury: "Know each client before the call",
  rmg: "Catch fabric faults on the line",
  "restaurant-food": "Know how much to prepare",
  enterprise: "Find any company answer in seconds",
};

const slugOf = (ind: IndustryLink) => ind.href.split("/").pop()!;

export function menuName(ind: IndustryLink): string {
  if (!AI_NAMING) return ind.label;
  return slugOf(ind) === "ai" ? "AI Products" : `AI for ${ind.label}`;
}

export function menuLine(ind: IndustryLink): string {
  return (AI_NAMING && LINES[slugOf(ind)]) || ind.desc;
}

/** The Google title, or undefined to keep the one written for the page. */
export function aiTitle(ind: IndustryLink): string | undefined {
  if (!AI_NAMING || slugOf(ind) === "ai") return undefined;
  // the newer pages also target "website" searches
  const what = MORE_INDUSTRIES.some((m) => m.href === ind.href) ? "AI, Software & Website Development" : "AI & Software Development";
  return `${what} for ${ind.label}`;
}
