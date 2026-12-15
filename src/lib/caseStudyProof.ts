import type { CaseStudy } from "@/lib/caseStudies";

/**
 * The proof line on a case study card: the client's results, not a description
 * of the engagement. Real figures come from the CMS (`story.stats`).
 *
 * Until the CMS holds them, two things fill the gap (both live only here, so
 * the CMS sync cannot overwrite them and they are easy to find and delete):
 *  - OWNER_PROOF: a figure the owner stated, shown as real (confirm the exact
 *    wording and the source before launch);
 *  - PLACEHOLDERS: `[bracketed]` stand-ins, shown only while a card has fewer
 *    than two real figures, and replaced by CMS stats the moment they exist.
 *    They are NOT results. Never remove the brackets, never ship them live.
 */
export type ProofStat = { value: string; label: string; placeholder?: boolean; /** context under the figure, e.g. whose result it is */ note?: string; /** public source that verifies the figure */ source?: { label: string; href: string } };

/** Stated by the owner (not yet in the CMS). */
const OWNER_PROOF: Record<string, ProofStat[]> = {
  // Verified 14 Dec 2026: Series A of c. USD 10M, led by IRIS Ventures (press release, 16 Jul 2024).
  essentialist: [{ value: "$10M", label: "Series A raised", note: "By Essentialist (the client), Jul 2024, led by IRIS Ventures", source: { label: "Press release", href: "https://www.prweb.com/releases/essentialist-announces-10-million-in-series-a-funding-led-by-iris-ventures-302196496.html" } }],
};

/** Awaiting the real number from the owner (to be entered in the CMS). */
const PLACEHOLDERS: Record<string, ProofStat[]> = {
  fennec: [
    { value: "[00+]", label: "[Venues live]", placeholder: true },
    { value: "[00K+]", label: "[People using the app]", placeholder: true },
  ],
  acculance: [
    { value: "[00+]", label: "[Businesses on the platform]", placeholder: true },
    { value: "[00K+]", label: "[Sales processed]", placeholder: true },
  ],
  "toi-coin": [
    { value: "[00M+]", label: "[Film views]", placeholder: true },
    { value: "[00+]", label: "[Launch result]", placeholder: true },
  ],
};

/** Facts about the engagement, not its result ("Ongoing", "Stack"). */
const isDescriptive = (s: { value: string; label: string }) =>
  /^ongoing$/i.test(s.value) || /^stack$/i.test(s.label);

/** The figures a card shows: results first, never more than `max`. */
export function cardProof(story: CaseStudy, max: number): ProofStat[] {
  const given = OWNER_PROOF[story.slug] ?? [];
  const cms = story.stats.filter(
    (s) =>
      !isDescriptive(s) &&
      !story.headline.includes(s.value) &&
      !given.some((g) => g.label === s.label),
  );
  const real: ProofStat[] = [...given, ...cms];
  const fill = real.length < 2 ? (PLACEHOLDERS[story.slug] ?? []) : [];
  return [...real, ...fill].slice(0, max);
}

/** Built and owned by Codeshaper, not a client project (said plainly wherever it appears). */
export const OWN_PRODUCTS = new Set(["acculance"]);

/**
 * The figures in a case study's hero: results only (never placeholders, which
 * belong on the cards until the numbers arrive), the owner-stated ones first.
 */
export function heroProof(story: CaseStudy, max = 2): ProofStat[] {
  const given = ownerProof(story.slug);
  const cms = story.stats.filter((s) => !isDescriptive(s) && !given.some((g) => g.label === s.label));
  return [...given, ...cms].slice(0, max);
}

function ownerProof(slug: string): ProofStat[] {
  return OWNER_PROOF[slug] ?? [];
}

/**
 * The figures in a case study's Results section: measurable ones only (a value
 * with a number in it), owner-stated first. Words like "Weekly" stay in the
 * outcome lists, not as big numbers.
 */
export function resultFigures(story: CaseStudy, max = 4): ProofStat[] {
  return heroProof(story, 99).filter((s) => /\d/.test(s.value)).slice(0, max);
}
