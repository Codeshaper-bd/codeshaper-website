"use client";
import { homeCopy, type CopyOf } from "@/lib/homeCopy";
import { SectionEyebrow, SectionTitle } from "@/components/system/SectionHeading";
import LifeGallery from "./LifeGallery";

/**
 * Homepage › life at CodeShaper: the scroll-driven 3D team gallery
 * (LifeGallery) under its heading. The words come from the CMS
 * (Pages › Home › Team photos). The previous photo wall, PhotoCloud, is
 * kept in the codebase but no longer mounted here.
 */
export default function ImpactWorkflow({ copy }: { copy?: CopyOf<"impactWorkflow"> }) {
  const c = homeCopy("impactWorkflow", copy);
  return (
    <div className="bg-light-surface p-3 sm:p-4">
      <LifeGallery
        heading={[
          <SectionEyebrow key="e" className="mx-auto">{c.eyebrow}</SectionEyebrow>,
          <SectionTitle key="t" id="impact-heading" className="mx-auto max-w-[22ch] text-balance">
            {c.title}
          </SectionTitle>,
        ]}
      />
    </div>
  );
}
