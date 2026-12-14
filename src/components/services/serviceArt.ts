/** The hero picture of a service page: files in public/media/services/art (see LICENSE.txt there). */
export type ServiceArt = { file: string; alt: string };

const AGENTS = { file: "agents", alt: "One lead AI agent passing tasks to four smaller agents" };
const SOFTWARE = { file: "software", alt: "A product dashboard with cards" };

/** /services itself: our own drawing (not from Liniqo). */
export const ALL_SERVICES_ART: ServiceArt = { file: "services", alt: "CodeShaper connected to design, engineering, commerce and AI automation" };

/** /case-studies: our own drawing too (scripts/ai/art-case-studies.mjs). */
export const CASE_STUDIES_ART: ServiceArt = { file: "case-studies", alt: "A shipped project report with a rising chart, backed by client feedback" };

/** /engagement/mvp-sprint: our own drawing (scripts/ai/art-mvp-sprint.mjs). */
export const MVP_SPRINT_ART: ServiceArt = { file: "mvp-sprint", alt: "A sprint board moving work week by week to done, with weekly demos and a launch flag" };

const BY_SLUG: Record<string, ServiceArt> = {
  "ai-agents-automation": AGENTS,
  "ai-software-development": SOFTWARE,
  "ai-integration-infrastructure": { file: "infrastructure", alt: "A server rack" },
  "ai-security-governance": { file: "security", alt: "A shield with a padlock" },
  "ui-ux-product-design": { file: "design", alt: "A drawing tablet with a stylus" },
  "websites-commerce": { file: "commerce", alt: "A shop front with an awning" },
  "agentic-commerce": { file: "commerce", alt: "A shop front with an awning" },
};

/** A service's own picture, else its group's. */
export const serviceArt = (slug: string, groupSlug: string = slug): ServiceArt => BY_SLUG[slug] ?? BY_SLUG[groupSlug] ?? SOFTWARE;
