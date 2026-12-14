import { REAL_REVIEWS } from "@/data/reviews";
import type { Reviewer } from "@/components/case-studies/CaseStudyCard";

/** Real data only: each case study's own client review (by caseSlug), shown at the foot of its card. */
export const CASE_REVIEWERS: Record<string, Reviewer> = {};
for (const r of REAL_REVIEWS)
  if (r.real && r.caseSlug && !CASE_REVIEWERS[r.caseSlug])
    CASE_REVIEWERS[r.caseSlug] = {
      name: r.name,
      role: [r.role, r.company].filter(Boolean).join(", "),
      photo: r.photo,
    };
