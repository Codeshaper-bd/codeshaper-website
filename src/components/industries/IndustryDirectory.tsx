"use client";

import { industryCardPhoto } from "@/lib/industryPhotos";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Icon } from "@/lib/icons";
import type { IndustryLink } from "@/lib/navigation";

/**
 * /industries "Industries we build for" (owner, 10 Dec 2026): sector tabs down
 * the left (across the top on phones), that sector's industries on the right,
 * all as photo cards. Industries with a page link to it; those in NO_PAGE open
 * the message form. All sectors stay in the HTML (only hidden) so search
 * engines see every link.
 */
const SECTORS = [
  { name: "Energy & Industry", icon: "factory", slugs: ["oil-gas", "renewable-energy", "power-utilities", "manufacturing", "robotics", "mining", "water", "iot"] },
  { name: "Transport & Travel", icon: "plane", slugs: ["aviation", "maritime", "logistics", "automotive", "travel", "aerospace", "events", "restaurant-food"] },
  { name: "Technology & Media", icon: "cpu", slugs: ["ai", "saas", "cybersecurity", "telecom", "gaming", "media", "publishing", "marketing"] },
  { name: "Finance & Business", icon: "landmark", slugs: ["fintech", "crypto", "enterprise", "insurance", "accounting", "legal", "hr", "real-estate"] },
  { name: "Commerce & Lifestyle", icon: "shopping-bag", slugs: ["ecommerce", "rmg", "luxury", "textile", "jewellery", "beauty", "furniture", "food-beverage"] },
  { name: "Health & Public", icon: "heart-pulse", slugs: ["healthcare", "pharma", "sports", "edtech", "government", "nonprofit", "agriculture", "construction"] },
];

/** [slug, name, icon, line]: no page yet, photo is /media/industries/<slug>-card.jpg */
const NO_PAGE = [
  ["mining", "Mining", "hard-hat", "Site operations, equipment and safety"],
  ["water", "Water & Waste", "refresh-cw", "Plant monitoring, routes and billing"],
  ["iot", "IoT", "cpu", "Connected devices and live dashboards"],
  ["aerospace", "Aerospace", "plane", "Engineering tools and part tracking"],
  ["events", "Events", "users", "Ticketing, schedules and check-in"],
  ["cybersecurity", "Cybersecurity", "lock", "Product sites, portals and alerts"],
  ["telecom", "Telecom", "network", "Self-care apps, billing and support"],
  ["gaming", "Gaming", "puzzle", "Game sites, communities and stores"],
  ["media", "Media & Entertainment", "video", "Streaming, content and subscriptions"],
  ["publishing", "Publishing", "book-open", "Editorial workflows and paywalls"],
  ["marketing", "Marketing Agencies", "target", "Client portals, reporting and funnels"],
  ["insurance", "Insurance", "shield", "Quotes, policies and claims"],
  ["accounting", "Accounting", "bar-chart-2", "Client portals, documents and reports"],
  ["legal", "Legal", "landmark", "Case intake, documents and billing"],
  ["hr", "HR & Recruitment", "user-plus", "Job boards, applicants and onboarding"],
  ["textile", "Textile", "shirt", "Mill production, orders and stock"],
  ["jewellery", "Jewellery", "gem", "Online catalogues and custom orders"],
  ["beauty", "Beauty & Wellness", "sparkles", "Bookings, memberships and shops"],
  ["furniture", "Furniture & Interiors", "home", "Catalogues, quotes and delivery"],
  ["food-beverage", "Food & Beverage", "utensils", "Production, distributors and orders"],
  ["pharma", "Pharma", "flask-conical", "Batch records, distribution and portals"],
  ["sports", "Sports & Fitness", "activity", "Class booking, members and coaching"],
  ["government", "Government", "building-2", "Citizen services and online forms"],
  ["nonprofit", "Nonprofit", "handshake", "Donations, volunteers and impact reports"],
];
const SPAN = ["xl:col-span-3", "xl:col-span-2", "xl:col-span-1"];

export default function IndustryDirectory({ industries }: { industries: IndustryLink[] }) {
  const [active, setActive] = useState(0);
  const bySlug = new Map<string, Pick<IndustryLink, "label" | "icon" | "desc" | "href"> & { photo: string }>([
    ...NO_PAGE.map(([slug, label, icon, desc]) => [slug, { label, icon, desc, href: "/contact", photo: `/media/industries/${slug}-card.jpg` }] as const),
    ...industries.map((i) => {
      const slug = i.href.split("/").pop()!;
      return [slug, { ...i, photo: industryCardPhoto(slug) }] as const;
    }),
  ]);
  // anything added in the CMS later still shows up, in the last sector
  const listed = new Set(SECTORS.flatMap((s) => s.slugs));
  const extra = [...bySlug.keys()].filter((s) => !listed.has(s));
  const sectors = SECTORS.map((s, i) => ({
    ...s,
    items: [...s.slugs, ...(i === SECTORS.length - 1 ? extra : [])].flatMap((slug) => (bySlug.has(slug) ? [{ slug, ...bySlug.get(slug)! }] : [])),
  }));

  return (
    <div className="mt-10 grid gap-5 lg:mt-12 lg:grid-cols-[300px_1fr] lg:items-start">
      <div role="tablist" aria-label="Sectors" aria-orientation="vertical" className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] lg:sticky lg:top-24 lg:flex-col lg:rounded-2xl lg:border lg:border-[#0b0f19]/10 lg:bg-white lg:p-2">
        {sectors.map((s, i) => {
          const on = i === active;
          return (
            <button
              key={s.name}
              type="button"
              role="tab"
              id={`sector-tab-${i}`}
              aria-selected={on}
              aria-controls={`sector-${i}`}
              onClick={() => setActive(i)}
              className={`flex shrink-0 items-center gap-3 rounded-xl border px-3 py-3 text-left font-urbanist transition-colors lg:border-transparent ${on ? "border-[#0b0f19] bg-[#0b0f19] text-white" : "border-[#0b0f19]/10 bg-white text-ink hover:bg-light-surface"}`}
            >
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${on ? "bg-white/15" : "bg-[#f2f1fb]"}`}>
                <Icon name={s.icon} size={18} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block whitespace-nowrap text-[14.5px] font-bold">{s.name}</span>
                <span className={`hidden truncate text-[12px] lg:block ${on ? "text-white/60" : "text-ink-dim"}`}>{s.items.map((x) => x.label.split(" &")[0]).join(", ")}</span>
              </span>
              <ArrowRight size={15} aria-hidden className={`hidden shrink-0 transition-opacity lg:block ${on ? "opacity-100" : "opacity-0"}`} />
            </button>
          );
        })}
      </div>

      {sectors.map((s, i) => (
        <div key={s.name} role="tabpanel" id={`sector-${i}`} aria-labelledby={`sector-tab-${i}`} hidden={i !== active} className="min-w-0">
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {s.items.map((x) => (
            <li key={x.slug}>
              <Link href={x.href} data-booking={x.href === "/contact" ? "message" : undefined} className="group relative block aspect-[4/3] overflow-hidden rounded-[22px] bg-[#1b2030] transition-shadow duration-500 hover:shadow-[0_28px_48px_-24px_rgba(11,15,25,0.55)] xl:aspect-auto xl:h-[250px]">
                <Image src={x.photo} alt="" fill sizes="(min-width: 1280px) 290px, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]" />
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#080b14]/80 via-[#080b14]/20 to-transparent" />
                <span className="absolute inset-x-2.5 bottom-2.5 flex items-center gap-2.5 rounded-2xl border border-white/20 bg-white/10 p-2.5 text-white backdrop-blur-xl">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-white text-ink">
                    <Icon name={x.icon} size={16} />
                  </span>
                  <span className="min-w-0 flex-1 font-urbanist leading-tight">
                    <span className="block text-[14px] font-semibold">{x.label}</span>
                    <span className="mt-0.5 block truncate text-[11.5px] text-white/70">{x.desc}</span>
                  </span>
                  <ArrowUpRight size={15} aria-hidden className="shrink-0 transition-transform duration-300 group-hover:rotate-45" />
                </span>
              </Link>
            </li>
          ))}
          <li className={SPAN[s.items.length % 3]}>
            <Link href="/contact" data-booking="message" className="group flex h-full min-h-[200px] flex-col justify-between rounded-[22px] border border-[#6557e8]/25 bg-gradient-to-br from-[#f3f1ff] to-[#e4ecfd] p-5 transition-colors hover:border-[#6557e8]/60">
              <span className="font-urbanist text-[19px] font-bold leading-tight tracking-tight text-ink">Don&apos;t see your industry?</span>
              <span>
                <span className="block max-w-sm font-urbanist text-[13px] leading-snug text-ink-dim">Tell us what your company does and we&apos;ll tell you what we would build.</span>
                <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#0b0f19] px-4 py-2 font-urbanist text-[13px] font-semibold text-white">
                  Talk to us
                  <ArrowRight size={15} aria-hidden className="transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </span>
            </Link>
          </li>
        </ul>
        </div>
      ))}
    </div>
  );
}
