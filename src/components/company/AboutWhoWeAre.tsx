import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/system/Reveal";
import { SectionTitle } from "@/components/system/SectionHeading";

/**
 * About › Who we are (owner, 14 Dec 2026), right under the hero, after a
 * reference the owner shared: pill label, large title, Book a Call; a device
 * picture on the right that floats gently up and down (still under reduced
 * motion). Photo: 2H Media on Unsplash (Unsplash License),
 * unsplash.com/photos/mrRMMN3XgB0.
 */
export default function AboutWhoWeAre() {
  return (
    <div className="theme-light bg-light-surface p-3 sm:p-4">
      <section className="flex min-h-[80vh] flex-col justify-center rounded-section bg-canvas px-6 py-24 lg:py-40" aria-labelledby="who-we-are-heading">
        <div className="mx-auto grid w-full max-w-[1200px] items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] lg:gap-16">
          <Reveal>
            <span className="inline-flex items-center rounded-full border border-brand-text/40 px-4 py-1.5 font-urbanist text-[13px] font-semibold text-brand-text">
              Who We Are
            </span>
            <SectionTitle as="h2" id="who-we-are-heading" className="mt-6 max-w-2xl text-balance">
              Your go-to partner for <span className="text-brand-text">AI &amp; software</span> that moves your business
              forward.
            </SectionTitle>
            <p className="mt-5 max-w-xl font-urbanist text-[16px] leading-[1.7] text-ink-dim sm:text-[17px]">
              We build reliable, production-ready AI and software systems that integrate with the tools you already use,
              from first idea to a clean handover.
            </p>
            <div className="mt-8">
              {/* without JavaScript it still goes to the contact page */}
              <Link
                href="/contact"
                data-booking=""
                className="inline-flex items-center gap-2 rounded-full bg-fg px-6 py-3 font-urbanist text-sm font-semibold text-on-fg transition-colors hover:bg-fg-hover"
              >
                Book a Call
                <ArrowRight size={15} strokeWidth={1.75} aria-hidden />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="about-float relative mx-auto aspect-[16/10] w-full max-w-[520px] overflow-hidden rounded-[24px] border border-hairline-light bg-light-surface shadow-[0_30px_60px_-30px_rgba(30,27,75,0.35)]">
              <Image
                src="/media/about/who-we-are-devices.webp"
                alt="A tablet showing a website, resting on a closed laptop"
                fill
                sizes="(min-width: 1024px) 520px, 100vw"
                className="object-cover"
              />
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
