/**
 * Case study facts the CMS has no field for yet (client markets, where the
 * work can be seen). Real values only: a slot that is not filled stays
 * hidden on the site. Move these into the CMS when the fields exist.
 */
export type CaseLinkKind =
  | "website"
  | "appStore"
  | "playStore"
  | "dribbble"
  | "behance"
  | "figma"
  | "youtube"
  | "github";

export type CaseMeta = {
  /** Who the client sells to, e.g. ["US", "EU"] */
  markets?: string[];
  /** Client logo (light background version) */
  logo?: string;
  links?: Partial<Record<CaseLinkKind, string>>;
  /** Where the client's review was posted (Clutch, Google, Envato…), linked under the quote */
  reviewSource?: { label: string; href: string };
  /** EXPERIMENT (owner, 14 Dec 2026): a picture from the project blended into the fact sheet header */
  backdrop?: { src: string; position?: string; size?: string };
};

const META: Record<string, CaseMeta> = {
  // the CMS summary: "for high-income travelers in the US & EU"
  essentialist: {
    markets: ["US", "EU"],
    // the canal from Essentialist's own homepage (our screenshot), upper part only (buildings and sky): no site text
    backdrop: { src: "/cms/75b8db192a02-essentialist-home-web.webp", size: "250% auto", position: "42% 17%" },
  },
  "toi-coin": {
    // the TOI Coin film poster (repo asset in /public/media, not the CMS), cropped across the top
    backdrop: { src: "/media/case-studies/toi-poster.jpg" },
  },
  acculance: {
    // the product dashboard screenshot (repo asset in /public/media), cropped across the top
    backdrop: { src: "/media/products/acculance.jpg" },
  },
  fennec: {
    // the Fennec film poster (repo asset in /public/media, not the CMS), cropped across the top
    backdrop: { src: "/media/case-studies/fennec-poster.jpg" },
  },
};

export const caseMeta = (slug: string): CaseMeta => META[slug] ?? {};

export const LINK_LABEL: Record<CaseLinkKind, string> = {
  website: "Live site",
  appStore: "App Store",
  playStore: "Google Play",
  dribbble: "Dribbble",
  behance: "Behance",
  figma: "Figma",
  youtube: "YouTube",
  github: "GitHub",
};

export const LINK_ORDER: CaseLinkKind[] = [
  "website",
  "appStore",
  "playStore",
  "dribbble",
  "behance",
  "figma",
  "youtube",
  "github",
];
