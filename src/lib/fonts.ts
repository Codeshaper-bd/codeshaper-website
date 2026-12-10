import { DM_Sans } from "next/font/google";

/**
 * DM Sans (variable): the reading font site-wide — paragraphs, descriptions,
 * menus, buttons and other small text — and the homepage hero copy. Headings
 * stay on Urbanist (globals.css "Typography split").
 *
 * next/font downloads the font at build time and self-hosts it, so visitors
 * never request it from Google. layout.tsx exposes --font-body on <html>;
 * body text inherits it, so no class is needed in components.
 */
export const bodyFont = DM_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-body",
});
