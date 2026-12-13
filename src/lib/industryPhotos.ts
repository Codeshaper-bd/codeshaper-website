/**
 * The industries with a photo the owner supplied (10 Dec 2026). Each has a
 * portrait cut for cards (<name>-home.jpg) and a wide one for the page banner
 * (<slug>-wide.jpg) in public/media/industries. The rest use <slug>-hero.jpg.
 */
const OWNER: Record<string, string> = {
  ai: "ai",
  healthcare: "healthcare",
  fintech: "fintech",
  crypto: "crypto",
  travel: "hospitality",
  "real-estate": "real-estate",
  ecommerce: "ecommerce",
  saas: "saas",
};

export const industryCardPhoto = (slug: string) => `/media/industries/${OWNER[slug] ? `${OWNER[slug]}-home` : `${slug}-hero`}.jpg`;
export const industryBannerPhoto = (slug: string) => `/media/industries/${slug}-${OWNER[slug] ? "wide" : "hero"}.jpg`;
