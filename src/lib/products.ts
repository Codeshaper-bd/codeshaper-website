import "server-only";
import data from "@/content/products.json";
import type { Review } from "@/data/reviews";
import type { Card, Cta, Seo, Step } from "@/lib/details";

export type Product = {
  slug: string; title: string; stage: string; tagline: string; summary: string; html?: string; category?: string; image: string; imageAlt?: string; logo?: string; accent?: string; platforms?: string[]; featured?: boolean;
  features?: (Card & { image?: string })[]; benefits?: string[]; for?: string[]; useCases?: Card[]; process?: Step[]; stats?: { value: string; label: string }[]; screens?: { src: string; alt?: string; caption?: string }[]; video?: { url: string; poster?: string };
  pricing?: { mode?: string; from?: string; note?: string; plans?: { title: string; price: string; period?: string; highlight?: boolean; features?: string[]; button?: string; href?: string }[] };
  faqs?: { q: string; a: string }[]; integrations?: { title: string; logo?: string }[]; changelog?: { title: string; date?: string; text?: string }[]; requirements?: string[]; links?: Record<string, string>; technologies?: string[];
  reviews?: Review[]; caseStudies?: string[]; related?: string[]; cta?: Cta; seo?: Seo;
};
export const PRODUCTS = data as unknown as Product[];
export const getProduct = (slug: string) => PRODUCTS.find((p) => p.slug === slug);
export const STAGE: Record<string, string> = { live: "Live", beta: "Beta", soon: "Coming soon", retired: "Retired" };

/**
 * The product line-up, in order (owner, 25 Nov 2026), shared by the footer and the homepage index:
 * CMS › Settings › Footer › Products when it has any, else this list. Each links to the product's own site.
 */
import siteData from "@/content/site.json";
/** image: a real screenshot of the product's own site (public/media/products), taken 25 Nov 2026 */
export type ProductLink = { label: string; href: string; note?: string; image?: string };
const DEFAULT_LINEUP: ProductLink[] = [
  // notes are each site's own words
  { label: "Banizo", href: "https://banizo.com", image: "/media/products/banizo.png" },
  { label: "ViteERP", href: "http://viteerp.com", note: "Cloud ERP that automates your business processes.", image: "/media/products/viteerp.png" },
  { label: "ClientBees", href: "https://clientbees.com", note: "Client portal infrastructure for agencies.", image: "/media/products/clientbees.png" },
  // real screens of their own sites, taken 10 Dec 2026 (they replace the CMS mock-ups)
  { label: "Acculance", href: "https://acculance.codeshaper.net", image: "/media/products/acculance.jpg" },
  { label: "Dashcode", href: "https://dashcode.codeshaper.tech", image: "/media/products/dashcode.jpg" },
  { label: "Dashtail", href: "https://dash-tail.vercel.app/en", note: "Tailwind, React and Next.js admin dashboard template.", image: "/media/products/dashtail.png" },
  { label: "CS Size Chart", href: "https://wordpress.org/plugins/cs-size-chart", note: "AI-driven size recommendations for WordPress stores.", image: "/media/products/cs-size-chart.png" },
];
const cmsLineup = (siteData as { footer?: { products?: ProductLink[] } }).footer?.products;
const builtIn = new Map(DEFAULT_LINEUP.map((d) => [d.label.toLowerCase(), d]));
export const PRODUCT_LINEUP: ProductLink[] = cmsLineup?.length
  ? cmsLineup.map((l) => { const d = builtIn.get(l.label.toLowerCase()); return { ...l, note: l.note ?? d?.note, image: l.image ?? d?.image }; })
  : DEFAULT_LINEUP;

export type LineupCard = { title: string; href: string; external: boolean; image?: string; line?: string; badge: string };

/**
 * Each product as its own brand on /products: its mark (from its own site) and
 * colour, and what kind of thing it is. ClientBees has no mark because
 * clientbees.com shows a different logo (owner to confirm).
 */
export type Brand = { kind: string; accent: string; mark?: string; tags?: string[] };
const BRANDS: Record<string, Brand> = {
  banizo: { kind: "Business software", accent: "#5b45e0", mark: "/media/products/marks/banizo.png", tags: ["Inventory", "Point of sale", "Accounting"] },
  viteerp: { kind: "Cloud ERP", accent: "#8b4dff", mark: "/media/products/marks/viteerp.png" },
  clientbees: { kind: "Client portal", accent: "#e8552d", tags: ["For agencies"] },
  acculance: { kind: "POS and accounting", accent: "#7a22e0", mark: "/media/products/marks/acculance.svg" },
  dashcode: { kind: "Admin template", accent: "#3b82f6", mark: "/media/products/marks/dashcode.png" },
  dashtail: { kind: "Admin template", accent: "#7c66f0", mark: "/media/products/marks/dashtail.png", tags: ["Next.js", "Tailwind CSS"] },
  "cs size chart": { kind: "WordPress plugin", accent: "#4f6bff", mark: "/media/products/marks/cs-size-chart.png", tags: ["On WordPress.org"] },
};

/** A sales figure without the marketplace's name: "Copies sold on ThemeForest" reads "Copies sold" (owner, 10 Dec 2026). */
export const soldLabel = (label: string) => label.replace(/ on (ThemeForest|CodeCanyon)$/i, "");

export type BrandEntry = Brand & { title: string; site: string; image?: string; line?: string; stage?: string; stats: { value: string; label: string }[] };

/** The line-up, in order, with everything /products shows. Figures come only from the CMS. */
export function brandLineup(): BrandEntry[] {
  const byTitle = new Map(PRODUCTS.map((p) => [p.title.toLowerCase(), p]));
  return PRODUCT_LINEUP.map((l) => {
    const key = l.label.toLowerCase();
    const p = byTitle.get(key);
    const brand = BRANDS[key] ?? { kind: p?.category ?? "Product", accent: p?.accent ?? "#667eea" };
    return {
      ...brand,
      title: l.label,
      site: l.href,
      image: l.image ?? p?.image,
      line: p?.tagline ?? l.note,
      stage: p && p.stage !== "live" ? STAGE[p.stage] : undefined,
      // a figure reads as proof; "Laravel" or "Tailwind" in the value slot does not
      stats: (p?.stats ?? []).filter((s) => /\d/.test(s.value)).slice(0, 2).map((s) => ({ ...s, label: soldLabel(s.label) })),
    };
  });
}

/**
 * The product's own website, when the line-up has one. Such a product has no page here any more
 * (owner, 10 Dec 2026): /products/<slug> redirects there. One without its own site keeps its page.
 */
export const ownSite = (p: Product) => PRODUCT_LINEUP.find((l) => l.label.toLowerCase() === p.title.toLowerCase())?.href;
export const productHref = (p: Product) => ownSite(p) ?? `/products/${p.slug}`;

/** A CMS product as a card (the "You may also like" row on a product page). */
export const productCard = (p: Product): LineupCard => ({ title: p.title, href: productHref(p), external: Boolean(ownSite(p)), image: p.image, line: p.tagline, badge: STAGE[p.stage] ?? p.stage });
