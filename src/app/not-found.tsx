import type { Metadata } from "next";
import Link from "next/link";
import SiteShell from "@/components/system/SiteShell";
import { SectionDescription, SectionTitle } from "@/components/system/SectionHeading";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    // no newsletter or footer: this page's data ships inside every page (SiteShell)
    <SiteShell footer={false}>
      <div className="theme-light flex min-h-svh flex-col bg-gradient-to-b from-card from-30% to-light-surface px-3 pb-3 sm:px-4 sm:pb-4">
        <section className="flex min-h-[70svh] flex-1 flex-col items-center justify-center rounded-b-[28px] bg-canvas sm:rounded-b-[32px] px-6 py-32 text-center">
          <p className="font-urbanist text-sm font-semibold text-aurora-violet">404</p>
          <SectionTitle as="h1" size="lg">This page does not exist.</SectionTitle>
          <SectionDescription className="mt-4 max-w-md">It may have moved. These are good places to continue.</SectionDescription>
          <div className="mt-8 flex flex-wrap justify-center gap-3 max-sm:mt-6 max-sm:w-full max-sm:max-w-sm max-sm:grid max-sm:grid-cols-[repeat(auto-fit,minmax(0,1fr))] max-sm:items-stretch max-sm:gap-2 max-sm:[&_svg]:hidden">
            <Link href="/" className="rounded-full bg-ink px-3 py-2.5 font-urbanist text-[12.5px] max-sm:justify-center max-sm:text-center max-sm:leading-tight sm:px-7 sm:py-3.5 sm:text-sm font-semibold text-canvas">Home</Link>
            <Link href="/services" className="rounded-full border border-hairline-light px-3 py-2.5 font-urbanist text-[12.5px] max-sm:justify-center max-sm:text-center max-sm:leading-tight sm:px-7 sm:py-3.5 sm:text-sm font-semibold text-ink">Services</Link>
            <Link href="/contact" className="rounded-full border border-hairline-light px-3 py-2.5 font-urbanist text-[12.5px] max-sm:justify-center max-sm:text-center max-sm:leading-tight sm:px-7 sm:py-3.5 sm:text-sm font-semibold text-ink">Contact</Link>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
