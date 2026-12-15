import Image from "next/image";
import Reveal from "@/components/system/Reveal";
import { SectionTitle } from "@/components/system/SectionHeading";

/**
 * About › mission & vision (owner, 14 Dec 2026), right under the hero:
 * title + intro, then Mission and Vision side by side on the left; a real
 * team photo on the right. Mission/Vision wording is a DRAFT built from the
 * site's existing statements: replace with the owner's words.
 */
const POINTS = [
  {
    title: "Our Mission",
    body: "To solve complex business challenges through intelligent technology, building reliable, production-ready software and AI that fits the tools our clients already use.",
  },
  {
    title: "Our Vision",
    body: "To be the engineering partner growing companies in the USA, Europe and the Middle East trust to innovate and lead in the digital age.",
  },
];

export default function AboutMissionVision() {
  return (
    <div className="theme-light bg-light-surface p-3 sm:p-4">
      <section className="flex min-h-[80vh] flex-col justify-center rounded-section bg-canvas px-6 py-20 lg:py-28" aria-labelledby="mission-heading">
        <div className="mx-auto grid w-full max-w-[1200px] items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,500px)] lg:gap-16">
          <div>
            <Reveal>
              <SectionTitle as="h2" id="mission-heading" className="max-w-xl text-balance">
                Building software that works, since 2017.
              </SectionTitle>
              <p className="mt-5 max-w-xl font-urbanist text-[16px] leading-[1.7] text-ink-dim sm:text-[17px]">
                CodeShaper is an AI engineering &amp; software development company. We help startups and enterprises turn
                ideas into reliable, scalable products, and stay with them as they grow.
              </p>
            </Reveal>

            <div className="mt-10 grid gap-8 sm:grid-cols-2 sm:gap-10 lg:mt-12">
              {POINTS.map((p, i) => (
                <Reveal key={p.title} delay={80 + i * 80}>
                  <h3 className="font-urbanist text-[19px] font-bold leading-snug text-ink">{p.title}</h3>
                  <p className="mt-3 font-urbanist text-[15px] leading-[1.7] text-ink-dim">{p.body}</p>
                </Reveal>
              ))}
            </div>
          </div>

          <Reveal delay={120}>
            <div className="relative aspect-[4/4.2] overflow-hidden rounded-[24px] border border-hairline-light bg-light-surface">
              <Image
                src="/media/studio/team-hoodies.webp"
                alt="The CodeShaper team in matching hoodies in front of the office mural"
                fill
                sizes="(min-width: 1024px) 500px, 100vw"
                className="object-cover object-[50%_40%]"
              />
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
