import { Inter, Space_Grotesk } from "next/font/google";

/** The two faces of the owner's reference (13 Dec 2026), used by this section only. */
export const gridDisplay = Space_Grotesk({ subsets: ["latin"], display: "swap", variable: "--font-grid-display" });
export const gridBody = Inter({ subsets: ["latin"], display: "swap", variable: "--font-grid-body" });
