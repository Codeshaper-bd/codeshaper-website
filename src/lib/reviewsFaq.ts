import type { Review } from "@/data/reviews";
import { LLMS_SUMMARY } from "@/lib/llms";

/**
 * Questions people (and answer engines) ask about our reviews, shown on
 * /reviews and marked up as FAQPage. Every answer is built from the
 * published reviews, so it changes with them and never claims more than
 * they say. A question with nothing real behind it is left out.
 */
const list = (names: string[]) => new Intl.ListFormat("en").format(names);
const who = (r: Review) => [r.name, r.role, r.company].filter(Boolean).join(", ");
// the client's own words say they came back
const CAME_BACK = /\b(\d+(st|nd|rd|th) time|second time|few times|going back)\b/i;

export function reviewsFaq(reviews: Review[]): { q: string; a: string }[] {
  const named = reviews.filter((r) => r.company).slice(0, 3);
  const returning = reviews.filter((r) => CAME_BACK.test(r.quote)).map((r) => r.name);
  const video = reviews.filter((r) => r.video).map((r) => r.name);
  return [
    named.length > 0 && { q: "What do clients say about working with CodeShaper?", a: named.map((r) => `${who(r)}: “${r.quote}”`).join(" ") },
    returning.length > 1 && { q: "Do clients work with CodeShaper more than once?", a: `Yes. ${list(returning)} each say in their review that they have come back to CodeShaper for more work.` },
    video.length > 0 && { q: "Are there video reviews of CodeShaper?", a: `Yes. ${list(video)} reviewed CodeShaper on video, and you can watch on this page.` },
    reviews.length > 0 && { q: "What does CodeShaper do?", a: LLMS_SUMMARY },
  ].filter((f): f is { q: string; a: string } => Boolean(f));
}
