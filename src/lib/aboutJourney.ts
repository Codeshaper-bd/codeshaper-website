/**
 * About › Our journey: one card per year, 2017 to 2026 (owner, 14 Dec 2026).
 *
 * HONESTY: only `real: true` cards render in production. 2017 (the start,
 * from the owner's own About words) and 2026 (the Clutch and OpenAI badges
 * in CMS › Pages › Home) are real. The years between are placeholders: the
 * repo holds no year-by-year history. Replace each with what actually
 * happened that year (and set `real: true`); never guess.
 *
 * `icon` is a lucide icon name rendered by the component; `chips` are short
 * facts (keep them true); `note` is the small line at the bottom.
 */
export type JourneyCard = {
  year: number;
  real: boolean;
  kind: string;
  icon: "flag" | "rocket" | "users" | "globe" | "package" | "award" | "sparkles" | "building";
  title: string;
  body: string;
  chips?: string[];
  note?: string;
};

const placeholder = (year: number, icon: JourneyCard["icon"]): JourneyCard => ({
  year,
  real: false,
  kind: "Milestone",
  icon,
  title: `What happened in ${year}`,
  body: "Placeholder: add this year's real milestone, such as a first product, a new office, a key client or a team step.",
  chips: ["To fill in"],
  note: "Owner to confirm",
});

export const JOURNEY: JourneyCard[] = [
  {
    year: 2017,
    real: true,
    kind: "Founded",
    icon: "flag",
    title: "CodeShaper begins",
    body: "A passionate group of tech enthusiasts starts CodeShaper with one goal: solving business challenges through technology.",
    chips: ["Custom software", "Web apps"],
    note: "Where it started",
  },
  placeholder(2018, "rocket"),
  placeholder(2019, "package"),
  placeholder(2020, "users"),
  placeholder(2021, "globe"),
  placeholder(2022, "building"),
  placeholder(2023, "package"),
  placeholder(2024, "sparkles"),
  placeholder(2025, "users"),
  {
    year: 2026,
    real: true,
    kind: "Recognition",
    icon: "award",
    title: "Recognised for AI and software",
    body: "Named among Clutch's Top Software Developers and an OpenAI Select Partner, as AI engineering becomes the core of what we build.",
    chips: ["Clutch Top Software Developers", "OpenAI Select Partner"],
    note: "Clutch · Auckland",
  },
];
