import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, PhoneCall } from "lucide-react";
import { Icon } from "@/lib/icons";
import { servicePath, servicesInGroup, type ServiceGroup } from "@/data/services";
import ServiceIllustration, { hasServiceIllustration } from "./ServiceIllustration";

/** A photo per group, from the photos already used on the service pages (public/media/services). */
const GROUP_PHOTOS: Record<string, string> = {
  "ai-agents-automation": "/media/services/planning.jpg",
  "ai-software-development": "/media/services/developer.jpg",
  "ai-integration-infrastructure": "/media/services/code-review.jpg",
  "ui-ux-product-design": "/media/services/wireframes.jpg",
  "websites-commerce": "/media/services/what-we-deliver-bg.jpg",
};

/**
 * One service group on /services (owner, 14 Dec 2026, after a reference):
 * the name and focus line stay at the top, the photo stays on the left, and
 * the group's services scroll past on the right in one ruled grid, ending
 * with a "not sure" card. Phones: no photo, nothing sticks.
 */
export default function ServiceGroupShowcase({ group, first = false }: { group: ServiceGroup; first?: boolean }) {
  const services = servicesInGroup(group.slug).filter((s) => !s.hidden);
  const photo = GROUP_PHOTOS[group.slug];
  const headingId = `pillar-${group.slug}-heading`;
  // the groups sit inside the page's rounded white card (owner, 14 Dec 2026); the sticky bar needs the same white
  const bg = "bg-canvas";

  return (
    <section id={`pillar-${group.slug}`} aria-labelledby={headingId} className={`scroll-mt-20 ${first ? "lg:-mt-16" : "border-t border-hairline-light"} ${bg}`}>
      {/* a size container, so the photo's height (half the width minus the gap, at 4:3) can be used below */}
      <div className="mx-auto max-w-7xl px-6 pb-14 [container-type:inline-size] lg:px-10 lg:pb-20">
        {/*
          The title bar is held until this box ends. The grid pulls the box's end up by one photo
          height, so the bar lets go when the photo does and the two scroll away together
          (owner, 14 Dec 2026: the photo was sliding up under the bar and getting cut).
        */}
        {/* flow-root: stops the grid's pull collapsing through this box */}
        <div className="flow-root">
        {/* the name and focus line, held at the top while the services scroll under it */}
        <div className={`z-10 grid gap-3 pb-8 pt-14 lg:sticky lg:top-0 lg:grid-cols-2 lg:gap-14 lg:pb-8 lg:pt-28 ${bg}`}>
          <h2 id={headingId} className="font-urbanist text-[28px] font-bold leading-tight tracking-tight text-ink sm:text-[34px]">
            {group.name}
          </h2>
          <p className="font-urbanist text-[15.5px] leading-relaxed text-ink-dim lg:pt-2">{group.focus}</p>
        </div>

        <div className="grid gap-14 lg:mb-[calc((100cqw_-_3.5rem)_*_-0.375)] lg:grid-cols-2">
          {/* the photo stays in place while the services scroll */}
          <div className="relative hidden lg:block">
            {photo && (
              <div className="sticky top-[13.5rem] aspect-[4/3] overflow-hidden rounded-2xl bg-light-raised">
                <Image src={photo} alt="" fill sizes="(min-width: 1280px) 580px, 45vw" className="object-cover" />
              </div>
            )}
          </div>

          {/* the services in one ruled grid (hairlines between cells) */}
          <ul className="grid gap-px overflow-hidden rounded-2xl border border-hairline-light bg-hairline-light sm:grid-cols-2">
            {services.map((svc) => (
              <li key={svc.slug} className="bg-light-raised">
                <Link href={servicePath(svc.slug)} className="group flex h-full flex-col p-6 transition-colors duration-300 hover:bg-light-surface">
                  {hasServiceIllustration(svc.slug) ? (
                    <ServiceIllustration slug={svc.slug} className="-ml-0.5 h-[56px] w-[66px] transition-transform duration-300 group-hover:-translate-y-0.5" />
                  ) : (
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand-text">
                      <Icon name={svc.icon} size={18} />
                    </span>
                  )}
                  <h3 className="mt-4 font-urbanist text-[17px] font-bold leading-snug text-ink">{svc.menuLabel}</h3>
                  <p className="mt-2 flex-1 font-urbanist text-[14px] leading-relaxed text-ink-dim">{svc.summary}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 font-urbanist text-[14px] font-semibold text-brand-text">
                    View details
                    <ArrowUpRight size={15} strokeWidth={1.75} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>
            ))}
            {/* the last cell: for anyone still unsure (spans both columns when the services fill a row) */}
            <li className={services.length % 2 === 0 ? "sm:col-span-2" : ""}>
              {/* a slight gradient: brand violet easing into the drawings' sky tone (owner, 14 Dec 2026) */}
              <Link
                href="/contact"
                className="group flex h-full min-h-[220px] flex-col bg-brand p-6 text-white transition-[filter] duration-300 hover:brightness-110"
                style={{ backgroundImage: "linear-gradient(135deg, var(--color-brand) 0%, color-mix(in srgb, var(--color-brand) 55%, #4ba3f5) 100%)" }}
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                  <PhoneCall size={18} />
                </span>
                <h3 className="mt-4 font-urbanist text-[19px] font-bold leading-snug">Not sure which service fits your project?</h3>
                <p className="mt-2 flex-1 font-urbanist text-[14px] leading-relaxed text-white/85">Tell us where you are and we&apos;ll recommend the right approach.</p>
                <span className="mt-5 inline-flex items-center gap-1.5 font-urbanist text-[14px] font-semibold">
                  Book a free call
                  <ArrowUpRight size={15} strokeWidth={1.75} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </Link>
            </li>
          </ul>
        </div>
        </div>
        {/* gives back the space the grid's pull took */}
        <div aria-hidden className="hidden lg:block lg:h-[calc((100cqw_-_3.5rem)_*_0.375)]" />
      </div>
    </section>
  );
}
