import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { bodyFont } from "@/lib/fonts";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { COMPANY_POSITIONING } from "@/data/services";
import { SITE } from "@/lib/siteSettings";
import { DEFAULT_SHARE_IMAGE } from "@/lib/share";
import { contactChannels, PUBLISHED } from "@/lib/publishedContact";
import { OFFICE_LIST } from "@/lib/offices";
import JsonLd from "@/components/system/JsonLd";
import AiHost from "@/components/ai-host/AiHost";
import { bothFounders } from "@/lib/founders";
import { THEME_SCRIPT } from "@/lib/themeScript";

// development only: a production build renders nothing here
const AI = process.env.NEXT_PUBLIC_AI_PROTOTYPE === "1" && (process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_AI_BACKEND === "gateway");

/**
 * Typography — Urbanist, self-hosted through next/font/local so Next emits
 * <link rel="preload"> and a metric-matched fallback (size-adjust). That
 * keeps font swap from shifting layout. File lives in src/fonts and comes
 * from the @fontsource/urbanist package.
 *
 * Two families: Urbanist for headings and the wordmark (character), DM Sans
 * for reading (paragraphs, descriptions, menus, buttons: low stroke contrast,
 * open shapes, clear at 12-14px). DM Sans is self-hosted too (next/font/google
 * downloads it at build time); its variable is --font-body (lib/fonts.ts).
 * The split itself is in globals.css ("Typography split").
 */
const urbanist = localFont({
  src: [
    { path: "../fonts/urbanist-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/urbanist-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../fonts/urbanist-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../fonts/urbanist-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  display: "swap",
  variable: "--font-urbanist",
  preload: true,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
  adjustFontFallback: "Arial",
});

// SEO decision (Pass 1 §2): visible H1 stays short/human; keyword line lives here.
const TITLE = SITE.seo.title ?? `${COMPANY_POSITIONING} | ${SITE_NAME}`;
// REVIEW
const DESCRIPTION =
  SITE.seo.description ??
  "CodeShaper is an AI engineering & software development company building reliable, production-ready AI and software that integrates with your existing tools.";

// viewport-fit=cover lets the mobile tab bar and sheet pad themselves with
// env(safe-area-inset-bottom), clear of the iPhone home indicator.
export const viewport: Viewport = {
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // site icon (owner, 25 Nov 2026): the one uploaded in CMS › Search and sharing, else the CodeShaper mark.
  // Google shows a favicon in results only from 48 × 48 up, hence 48 and 512 (the old icon was 32).
  icons: SITE.seo.favicon
    ? { icon: [{ url: SITE.seo.favicon }], apple: [{ url: SITE.seo.favicon }] }
    : {
        icon: [
          { url: "/brand/icon-48.png", sizes: "48x48", type: "image/png" },
          { url: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
        ],
        apple: [{ url: "/brand/apple-touch-icon.png", sizes: "180x180" }],
      },
  title: {
    default: TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE_NAME,
    title: TITLE,
    description: DESCRIPTION,
    images: [DEFAULT_SHARE_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    ...(SITE.seo.xHandle ? { site: `@${SITE.seo.xHandle}` } : {}),
    images: [DEFAULT_SHARE_IMAGE],
  },
  // search console codes from CMS › Settings › Search and sharing › Verification
  verification: {
    ...(SITE.seo.google ? { google: SITE.seo.google } : {}),
    ...(SITE.seo.yandex ? { yandex: SITE.seo.yandex } : {}),
    other: {
      ...(SITE.seo.bing ? { "msvalidate.01": SITE.seo.bing } : {}),
      ...(SITE.seo.facebook ? { "facebook-domain-verification": SITE.seo.facebook } : {}),
    },
  },
};

/**
 * Organization + WebSite JSON-LD. Only facts that are actually true are
 * asserted here: name, the real logo (public/brand/logo.png, supplied
 * directly by the client), the URL, and the same contact details, social
 * profiles and office addresses the footer shows (CMS › Settings › Contact
 * and social, else the facts published on codeshaper.net). Offices without
 * an address yet are left out. No `SearchAction` (there's no on-site search
 * to back that claim up).
 */
const CHANNELS = contactChannels();
const PROFILES = Object.keys(SITE.contact.social ?? {}).length ? SITE.contact.social! : PUBLISHED.social;
const ORG_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/brand/logo.png`,
  image: DEFAULT_SHARE_IMAGE.startsWith("/") ? `${SITE_URL}${DEFAULT_SHARE_IMAGE}` : DEFAULT_SHARE_IMAGE,
  description: DESCRIPTION,
  ...(SITE.seo.legalName ? { legalName: SITE.seo.legalName } : {}),
  ...(SITE.seo.founded ? { foundingDate: String(SITE.seo.founded) } : {}),
  email: CHANNELS.email,
  telephone: CHANNELS.phone,
  address: OFFICE_LIST.filter((o) => !o.pending && o.lines?.length).map((o) => ({
    "@type": "PostalAddress",
    streetAddress: o.lines!.join(" "),
    addressLocality: o.city,
    addressCountry: o.country,
  })),
  sameAs: Object.values(PROFILES),
};

const WEBSITE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: SITE_URL,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // data-theme and color-scheme are set by THEME_SCRIPT before paint, so React must not fight them
    <html lang="en" className={`${urbanist.variable} ${bodyFont.variable}`} data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      {/*
        suppressHydrationWarning is scoped to this element's own attributes
        only (not descendants) — it's the standard Next.js/React mitigation
        for browser extensions (Grammarly, etc.) that inject attributes like
        data-gr-ext-installed onto <body> before React hydrates, which would
        otherwise always mismatch server vs. client markup. It does not hide
        any other hydration issues elsewhere in the tree.
      */}
      <body suppressHydrationWarning>
        {children}
        {AI ? <AiHost founders={bothFounders()} /> : null}
        <JsonLd data={ORG_JSON_LD} />
        <JsonLd data={WEBSITE_JSON_LD} />
      </body>
    </html>
  );
}
