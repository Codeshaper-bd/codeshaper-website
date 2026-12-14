import type { ComponentType } from "react";
import { ArrowUpRight, MapPin } from "lucide-react";
import {
  SiAppstore,
  SiBehance,
  SiDribbble,
  SiFigma,
  SiGithub,
  SiGoogleplay,
  SiYoutube,
} from "react-icons/si";
import ShareButtons from "@/components/blog/ShareButtons";
import type { CaseStudy } from "@/lib/caseStudies";
import { caseMeta, LINK_LABEL, LINK_ORDER, type CaseLinkKind } from "@/lib/caseStudyMeta";
import { OWN_PRODUCTS } from "@/lib/caseStudyProof";
import { caseStudyWash } from "@/lib/caseStudyWash";
import { textSafeAccent } from "@/lib/color";

type IconType = ComponentType<{ size?: number; className?: string; "aria-hidden"?: boolean }>;

const LINK_ICON: Partial<Record<CaseLinkKind, IconType>> = {
  appStore: SiAppstore,
  playStore: SiGoogleplay,
  dribbble: SiDribbble,
  behance: SiBehance,
  figma: SiFigma,
  youtube: SiYoutube,
  github: SiGithub,
};

const Eyebrow = ({ children }: { children: string }) => (
  <p className="font-urbanist text-[10.5px] font-semibold uppercase tracking-[0.16em] text-ink-faint">
    {children}
  </p>
);

/**
 * The project's fact sheet: who the client is and where, the project's
 * facts as a spec sheet, where the work can be seen, and sharing. Sticky
 * beside the story on wide screens; a plain card above it on phones. Every
 * row shows only when the fact is real.
 */
export default function CaseStudyFactSheet({ story, url }: { story: CaseStudy; url: string }) {
  const meta = caseMeta(story.slug);
  const own = OWN_PRODUCTS.has(story.slug);
  const live = meta.links?.website ?? story.liveUrl;
  const others = LINK_ORDER.flatMap((k) =>
    k !== "website" && meta.links?.[k] ? [{ kind: k, href: meta.links[k]! }] : [],
  );
  // development only: show the owner which link slots are still empty
  const missing =
    process.env.NODE_ENV === "development"
      ? LINK_ORDER.filter((k) => (k === "website" ? !live : !meta.links?.[k])).map((k) => LINK_LABEL[k])
      : [];

  const based = story.market && story.market !== "Global" ? story.market : null;
  const rows: [string, string][] = [
    ["Industry", story.industry],
    ...(story.engagementModel ? [["Engagement", story.engagementModel] as [string, string]] : []),
    ...(story.timeline ? [["Timeline", story.timeline] as [string, string]] : []),
    ...(story.team ? [["Team", story.team] as [string, string]] : []),
    ...(story.platforms ? [["Platforms", story.platforms] as [string, string]] : []),
    ...(story.tech.length ? [["Stack", story.tech.join(", ")] as [string, string]] : []),
    ...(story.services.length ? [["Services", story.services.join(", ")] as [string, string]] : []),
  ];

  return (
    <div className="overflow-hidden rounded-[24px] border border-hairline-light bg-light-raised shadow-[0_1px_2px_rgba(16,15,26,0.04),0_12px_32px_-18px_rgba(16,15,26,0.12)]">
      {/* client, on the project's own colour wash (the same one behind its film) */}
      <div className={`relative isolate px-6 pb-4 ${meta.backdrop ? "pt-[100px]" : "pt-5"}`}>
        {meta.backdrop ? (
          // the project's own picture (cropped past its site text) across the top, fading down into the card
          <div
            data-backdrop
            aria-hidden
            className="absolute inset-0 -z-10 bg-no-repeat [mask-image:linear-gradient(180deg,#000_0%,rgba(0,0,0,0.85)_35%,transparent_70%)] dark:opacity-50"
            style={{
              backgroundImage: `url(${meta.backdrop.src})`,
              backgroundSize: meta.backdrop.size ?? "cover",
              backgroundPosition: meta.backdrop.position ?? "center",
            }}
          />
        ) : (
          <div
            aria-hidden
            className="absolute inset-0 -z-10 opacity-70 dark:opacity-25"
            style={{ background: caseStudyWash(story.slug) }}
          />
        )}
        <Eyebrow>{own ? "Our product" : "Client"}</Eyebrow>
        {meta.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={meta.logo} alt={story.project} className="mt-3 h-9 w-auto" />
        ) : (
          <p className="mt-1.5 font-urbanist text-[24px] font-bold leading-tight tracking-[-0.01em] text-ink">
            {story.project}
          </p>
        )}
        {(based || meta.markets?.length) && (
          <p className="mt-2 flex items-center gap-1.5 font-urbanist text-[13px] text-ink-dim">
            <MapPin size={13} strokeWidth={1.75} className="shrink-0" aria-hidden />
            {based}
            {based && meta.markets?.length ? <span className="text-ink-faint">·</span> : null}
            {meta.markets?.length ? `Serves ${meta.markets.join(" & ")}` : null}
          </p>
        )}
      </div>

      {/* the project as a spec sheet */}
      <dl className="border-t border-hairline-light px-6">
        {rows.map(([label, value], i) => (
          <div
            key={label}
            className={`grid grid-cols-[84px_minmax(0,1fr)] gap-3 py-2 ${i ? "border-t border-hairline-light/70" : ""}`}
          >
            <dt className="pt-px font-urbanist text-[12px] text-ink-faint">{label}</dt>
            <dd className="font-urbanist text-[13px] font-medium leading-snug text-ink">
              {label === "Industry" ? (
                <span style={{ color: textSafeAccent(story.accent) }}>{value}</span>
              ) : (
                value
              )}
            </dd>
          </div>
        ))}
      </dl>

      {/* where the work can be seen */}
      {(live || others.length > 0 || missing.length > 0) && (
        <div className="space-y-2.5 border-t border-hairline-light px-6 py-4">
          {live && (
            <a
              href={live}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between rounded-full bg-ink py-2.5 pl-5 pr-2.5 font-urbanist text-[13px] font-semibold text-canvas transition-transform duration-300 hover:scale-[1.01]"
            >
              <span>
                Visit live site
                <span className="ml-2 font-normal opacity-60">{live.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</span>
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-canvas/15">
                <ArrowUpRight size={14} strokeWidth={2} className="transition-transform duration-200 group-hover:-translate-y-px group-hover:translate-x-px" aria-hidden />
              </span>
            </a>
          )}
          {others.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {others.map(({ kind, href }) => {
                const Icon = LINK_ICON[kind]!;
                return (
                  <a
                    key={kind}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-hairline-light bg-card px-3 py-1.5 font-urbanist text-[12px] font-semibold text-ink transition-colors hover:border-fg/[0.2]"
                  >
                    <Icon size={13} aria-hidden />
                    {LINK_LABEL[kind]}
                  </a>
                );
              })}
            </div>
          )}
          {missing.length > 0 && (
            <p
              data-placeholder
              className="rounded-lg border border-dashed border-hairline-light px-3 py-2 font-urbanist text-[11px] leading-snug text-ink-faint"
            >
              [Dev only] Links to add: {missing.join(" · ")}
            </p>
          )}
        </div>
      )}

      {/* share */}
      <div className="border-t border-hairline-light px-6 py-4 [&_p]:mb-2 [&_a]:h-8 [&_a]:w-8 [&_button]:h-8 [&_button]:w-8">
        <ShareButtons url={url} title={story.headline} label="Share this case study" />
      </div>
    </div>
  );
}
