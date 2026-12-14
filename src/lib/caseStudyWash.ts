/**
 * The soft gradient behind a case study's picture or film, per project: the
 * same washes as the homepage "Case studies" cards (CaseStudiesFeatured), so
 * the two read as one family. A case study without its own wash gets the
 * default violet one.
 */
export const DEFAULT_WASH =
  "radial-gradient(90% 100% at 100% 100%, #8676ff 0%, #c08aff 24%, #dcc6ff 44%, rgba(238,230,255,0.55) 62%, rgba(255,255,255,0) 82%)";

const WASHES: Record<string, string> = {
  essentialist:
    "radial-gradient(85% 95% at 0% 100%, rgba(255,162,108,0.55) 0%, rgba(255,201,112,0.28) 35%, rgba(255,255,255,0) 70%), radial-gradient(60% 70% at 100% 0%, rgba(192,138,255,0.28) 0%, rgba(255,255,255,0) 70%)",
  fennec: DEFAULT_WASH,
  "toi-coin": "radial-gradient(90% 100% at 100% 100%, rgba(68,229,185,0.4) 0%, rgba(167,244,221,0.25) 40%, rgba(255,255,255,0) 80%)",
  acculance:
    "radial-gradient(90% 100% at 100% 100%, #4f9be0 0%, #8cc1f2 24%, #bfddfb 44%, rgba(227,239,253,0.55) 62%, rgba(255,255,255,0) 82%)",
};

export const caseStudyWash = (slug: string) => WASHES[slug] ?? DEFAULT_WASH;
