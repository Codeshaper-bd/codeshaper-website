import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import Reveal from "@/components/system/Reveal";
import { PRODUCTS, brandLineup, type BrandEntry } from "@/lib/products";
import ProductIndex from "./ProductIndex";
import { homeCopy, type CopyOf } from "@/lib/homeCopy";
import DotField from "@/components/sections/human-ai-flow/DotField";

/**
 * Homepage › our products, right after the case studies: once the visitor has
 * seen client work, "they build and run their own software too" lands as proof
 * of depth. One card; the products take turns as the page scrolls, in the
 * footer's order (see ProductIndex). Products
 * come from the CMS; the words above from Pages › Home. Hidden when there are
 * no products.
 */

/** Up to three true things: sales figures, then the CMS features; a product with neither shows its tags. */
function points(b: BrandEntry): string[] {
  const product = PRODUCTS.find((p) => p.title.toLowerCase() === b.title.toLowerCase());
  const figures = b.stats.map((s) => `${s.value} ${s.label.charAt(0).toLowerCase()}${s.label.slice(1)}`);
  // a feature that repeats a figure ("5 framework versions" / "Five versions in one") is left out
  const said = figures.join(" ").toLowerCase().match(/[a-z]{6,}/g) ?? [];
  const features = (product?.features ?? []).map((f) => f.title).filter((t) => !said.some((w) => t.toLowerCase().includes(w)));
  const real = [...figures, ...features];
  return (real.length ? real : (b.tags ?? [])).slice(0, 3);
}

export default function ProductsShowcase({ copy }: { copy?: CopyOf<"products"> }) {
  const c = homeCopy("products", copy);
  // the first five here (owner, 25 Nov 2026: "up to Dashcode"); every product is on /products
  const items = brandLineup().slice(0, 5).map((b) => ({ ...b, points: points(b) }));
  if (!items.length) return null;

  return (
    <section aria-labelledby="products-heading" className="theme-light relative overflow-clip bg-light-surface pb-8 pt-8 sm:pb-16 sm:pt-16 lg:py-24">
      {/* the shared dotted background (as Human + AI), fading out at the top and bottom */}
      <DotField className="[mask-image:linear-gradient(to_bottom,transparent,black_22%,black_78%,transparent)]" />
      <div className="relative mx-auto max-w-7xl px-3 sm:px-6 lg:px-10">
        <ProductIndex
          items={items}
          header={
            <Reveal>
              <div className="flex flex-col gap-6 px-4 sm:px-0 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <SectionEyebrow>{c.eyebrow}</SectionEyebrow>
                  <SectionTitle id="products-heading" className="text-balance sm:max-w-[16ch] lg:max-w-none">
                    {/* phones: break after the first comma ("Software we build," / "own and run.") */}
                    {c.title.includes(", ") ? (
                      <>
                        {c.title.slice(0, c.title.indexOf(", ") + 1)}
                        <br className="sm:hidden" /> {c.title.slice(c.title.indexOf(", ") + 2)}
                      </>
                    ) : (
                      c.title
                    )}
                  </SectionTitle>
                </div>
                <Link
                  href="/products"
                  className="hidden w-fit shrink-0 items-center gap-2 rounded-full border sm:inline-flex border-fg/10 bg-card px-4 py-2.5 font-urbanist text-[13px] font-semibold text-ink transition-colors hover:bg-[#f6f6f4] dark:hover:bg-surface-soft"
                >
                  {c.button}
                  <ArrowRight size={14} strokeWidth={1.9} aria-hidden />
                </Link>
              </div>
            </Reveal>
          }
        />

        {/* phones: the way to every product sits under the cards */}
        <div className="mt-6 flex justify-center sm:hidden">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-full border border-fg/10 bg-card px-4 py-2 font-urbanist text-[13px] font-semibold text-ink transition-colors hover:bg-[#f6f6f4] dark:hover:bg-surface-soft"
          >
            {c.button}
            <ArrowRight size={15} strokeWidth={1.9} aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
