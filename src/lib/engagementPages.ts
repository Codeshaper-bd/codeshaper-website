import { getEngagementModel } from "@/data/services";
import { SITE_URL } from "@/lib/site";
import { DEDICATED_TEAM_ART, END_TO_END_ART, OFFSHORE_ART, STAFF_AUG_ART, type ServiceArt } from "@/components/services/serviceArt";
import type { EngagementLandingContent } from "@/components/engagement/EngagementLanding";

/**
 * Words for the engagement model pages that follow the MVP Sprint page's
 * structure (owner, 14 Dec 2026). The page title and intro come from the CMS
 * (Services › Engagement models); everything else is written here.
 * HONESTY: no invented figures. The only numbers are the ones published in
 * the CMS comparison table (time to start, team size, commitment, pricing).
 * Icons and process art are service-card drawings (ServiceIllustration).
 */

const cms = (slug: string) => {
  const m = getEngagementModel(slug);
  if (!m) throw new Error(`Unknown engagement model "${slug}"`);
  return m;
};

const askAi = (slug: string, name: string) => {
  const m = cms(slug);
  return {
    topic: `our ${name}`,
    track: slug,
    prompt: `Explain CodeShaper's ${name} engagement model (${SITE_URL}${m.href}): what it is, who it suits, how fast it starts, what you get, and how pricing works. Use that page as the main source.`,
  };
};

function page(
  slug: string,
  name: string,
  art: ServiceArt,
  rest: Omit<EngagementLandingContent, "href" | "crumb" | "title" | "intro" | "art" | "ai">,
): EngagementLandingContent {
  const m = cms(slug);
  return { href: m.href, crumb: name, title: m.title, intro: m.longDescription, art, ai: askAi(slug, name), ...rest };
}

const consult = (body: string) => ({ art: "ux-research", when: "Before we start", title: "Free consultation", body });

export const ENGAGEMENT_PAGES: Record<string, EngagementLandingContent> = {
  "end-to-end-delivery": page("end-to-end-delivery", "End-to-End Delivery", END_TO_END_ART, {
    gets: {
      title: "What will you get from End-to-End Delivery?",
      description:
        "A full build with one partner who owns the outcome: scope, design, engineering, QA and launch, with progress you can see every week.",
      photo: "/media/services/code-review.jpg",
      photoAlt: "Engineers reviewing code together on a large screen",
      items: [
        {
          icon: "/engagement/end-to-end-delivery",
          title: "One accountable team",
          description: "Design, engineering, QA and launch sit under one lead, so you never coordinate several vendors or chase handoffs between them.",
        },
        {
          icon: "product-discovery",
          title: "Milestones you can plan around",
          description: "The build is split into milestones with clear outcomes, so you know what each phase delivers before it starts.",
        },
        {
          icon: "qa-test-automation",
          title: "Quality built in, not bolted on",
          description: "QA runs alongside every sprint and releases go out through a checklist, not a last-minute scramble.",
        },
        {
          icon: "legacy-modernization",
          title: "Everything is yours",
          description: "Source code, design files and documentation are handed over at close-out, ready for your team or ours.",
        },
      ],
    },
    how: {
      steps: [
        { title: "Discovery & user research", body: "We learn your users, goals and constraints, then turn them into a scope and a milestone plan everyone signs off on." },
        { title: "UI/UX design", body: "Flows, screens and a clickable prototype for the core journeys, with dev-ready specs so the build starts without guesswork." },
        { title: "Architecture & engineering", body: "We choose the architecture for where the product is going, then build it in sprints, core features first." },
        { title: "Quality assurance", body: "Critical flows are tested every sprint, and nothing reaches production without passing the release checklist." },
        { title: "Delivery management", body: "One delivery lead owns the plan, runs the weekly demos and keeps trade-offs and scope changes visible." },
      ],
      labels: ["Discovery & research", "UI/UX design", "Architecture: core first", "Quality assurance", "Delivery management"],
    },
    process: {
      title: "From first call to launch, with one team accountable for every step.",
      description: "Milestones you can plan around and a demo every week, so you always see the product taking shape.",
      centre: ["6 steps", "scope to launch, one team"],
      steps: [
        consult("A call with a delivery lead about your product, your users and what success looks like."),
        { art: "product-discovery", when: "Kickoff", title: "Discovery & milestone plan", body: "Goals, scope and risks agreed, then split into milestones with clear outcomes." },
        { art: "ui-ux-design", when: "First milestone", title: "Design & architecture", body: "UX for the core journeys and an architecture ready for what comes next." },
        { art: "web-application-development", when: "Every sprint", title: "Build, demo, test", body: "Working software every sprint, shown in a demo, with QA running alongside." },
        { art: "cloud-devops", when: "Each milestone", title: "Release & review", body: "Each milestone released and reviewed with you before the next one starts." },
        { art: "cro", when: "At close-out", title: "Launch & handover", body: "Production launch, then code, designs and documentation handed over, with a plan for what's next." },
      ],
    },
    faqTitle: "End-to-End Delivery FAQs",
    faqs: [
      { q: "Who is End-to-End Delivery for?", a: "Teams that want a full product built by one accountable partner, from scope and design to engineering, QA and launch, instead of coordinating several vendors." },
      { q: "How soon can we start?", a: "Typically within 1–3 weeks, depending on how ready the scope is and which roles the project needs." },
      { q: "How is it priced?", a: "By milestones or time and materials. Clear, stable scope suits milestones; scope that will keep evolving suits time and materials. We recommend one on the first call." },
      { q: "How big is the team and how long does it run?", a: "Usually 4–10 people across design, engineering and QA, for 2–6 months or more, depending on the product." },
      { q: "How do you handle scope changes?", a: "Openly: trade-offs, priorities and timeline impact are discussed with you, rather than absorbed silently or refused outright." },
      { q: "Do we own the code?", a: "Yes, always. Source code, design assets and documentation are handed over as part of every engagement's close-out." },
    ],
  }),

  "hire-dedicated-developers": page("hire-dedicated-developers", "Dedicated Team", DEDICATED_TEAM_ART, {
    gets: {
      title: "What will you get from a Dedicated Development Team?",
      description:
        "A stable team that works your roadmap as an extension of your product org, managed by us, so you get steady output without the cost and wait of hiring.",
      photo: "/media/studio/team-hoodies.webp",
      photoAlt: "The CodeShaper team together in the studio",
      items: [
        {
          icon: "/hire-dedicated-developers",
          title: "A team that stays",
          description: "The same engineers sprint after sprint, so knowledge of your product builds up instead of walking out the door.",
        },
        {
          icon: "product-discovery",
          title: "Your roadmap, your priorities",
          description: "You set the direction; the team plans its sprints around your backlog and your release dates.",
        },
        {
          icon: "cloud-devops",
          title: "No hiring overhead",
          description: "Recruiting, onboarding and retention are ours. You pay one monthly retainer for the whole team.",
        },
        {
          icon: "qa-test-automation",
          title: "Delivery that's managed",
          description: "A delivery lead and QA come with the team, so quality and reporting don't land on your desk.",
        },
      ],
    },
    how: {
      steps: [
        { title: "Team planning", body: "We learn your roadmap, stack and ways of working, then shape the roles and seniority the team needs." },
        { title: "Onboarding to your product", body: "The team gets to know your product, codebase and tools, and joins your rituals from the first sprint." },
        { title: "Sprint planning", body: "Together we turn your roadmap into a prioritised backlog, so every sprint works on what matters most." },
        { title: "QA & code review", body: "Every change is reviewed and tested before it ships, with QA as part of the team, not an afterthought." },
        { title: "Delivery management", body: "A delivery lead keeps the team on track, reports progress every sprint and handles changes in the team." },
      ],
      labels: ["Team planning", "Onboarding", "Sprint planning: priorities first", "QA & code review", "Delivery management"],
    },
    process: {
      title: "From first call to a team shipping every sprint.",
      description: "One delivery lead, a shared backlog and a demo each sprint, so the team's output is always visible.",
      centre: ["6 steps", "first call to steady delivery"],
      steps: [
        consult("A call about your roadmap, the skills you need and how your team works."),
        { art: "product-discovery", when: "Kickoff", title: "Team shaped", body: "Roles, seniority and size agreed, then the people matched to your stack." },
        { art: "enterprise-applications", when: "First sprint", title: "Onboarding", body: "Access, tools and rituals set up, and the team ships in its first sprint." },
        { art: "web-application-development", when: "Every sprint", title: "Plan, build, demo", body: "Sprint planning on your backlog, working software, and a demo at the end." },
        { art: "cloud-devops", when: "Every month", title: "Review & report", body: "Progress, quality and priorities reviewed with you, and the plan adjusted." },
        { art: "/hire-dedicated-developers", when: "As you grow", title: "Scale up or down", body: "Add or change roles as your roadmap moves, with a proper handover and overlap." },
      ],
    },
    faqTitle: "Dedicated Team FAQs",
    faqs: [
      { q: "Who is a Dedicated Development Team for?", a: "Companies with an ongoing roadmap that want a stable team working it sprint after sprint, without building and managing that team themselves." },
      { q: "How soon can the team start?", a: "Typically within 1–2 weeks, depending on the roles and seniority you need." },
      { q: "How is it priced, and what's the minimum commitment?", a: "A monthly retainer for the team, with a commitment of 3 months or more, so the team has time to learn your product." },
      { q: "How big is the team?", a: "Usually 4–12 people, depending on your roadmap: engineers, QA and a delivery lead, managed by us." },
      { q: "Can we scale the team up or down?", a: "Yes. Team size is designed to flex with your roadmap, and role changes come with a proper handover and overlap so delivery doesn't stall." },
      { q: "Do we own the code?", a: "Yes, always. Source code, design assets and documentation belong to you." },
    ],
  }),

  "staff-augmentation": page("staff-augmentation", "Team Augmentation", STAFF_AUG_ART, {
    gets: {
      title: "What will you get from Team Augmentation?",
      description:
        "Engineers, designers or QA specialists who join your existing team and work your way, ramping fast and without adding management overhead.",
      photo: "/media/services/developer.jpg",
      photoAlt: "A developer working at a desk with code on the screen",
      items: [
        {
          icon: "/staff-augmentation",
          title: "Fill skill gaps fast",
          description: "Add the exact skills you're missing, often within days, instead of waiting months on a new hire.",
        },
        {
          icon: "ux-research",
          title: "People matched to your stack",
          description: "We match specialists to your technology and way of working, and you meet them before they start.",
        },
        {
          icon: "enterprise-applications",
          title: "Works inside your process",
          description: "Your tools, your rituals, your code review: they join standups and sprints like any member of your team.",
        },
        {
          icon: "cloud-devops",
          title: "Flexible commitment",
          description: "Hourly or monthly, scaled up or down as your roadmap changes, with no long hiring cycles.",
        },
      ],
    },
    how: {
      steps: [
        { title: "Understanding your needs", body: "We learn the gap you need to fill: the skills, seniority, stack and how your team works day to day." },
        { title: "Matching the right people", body: "We put forward specialists who fit your stack and culture, and you meet them before deciding." },
        { title: "Onboarding to your stack", body: "Access, tools and context handed over in the first days, so they contribute from the start." },
        { title: "Quality checks", body: "We stay close to how the work is going and act early if anything needs to change." },
        { title: "Ongoing support", body: "Admin and HR stay with us, and a replacement comes with a proper handover if you ever need one." },
      ],
      labels: ["Your needs", "Matching people", "Onboarding: your stack first", "Quality checks", "Ongoing support"],
    },
    process: {
      title: "From first call to a specialist working in your team.",
      description: "Fast matching, a quick start and regular check-ins, so the extra hands help from week one.",
      centre: ["6 steps", "gap to extra hands"],
      steps: [
        consult("A call about the roles you need, the skills involved and how your team works."),
        { art: "product-discovery", when: "After the call", title: "Specialists matched", body: "Profiles that fit your stack and culture, and a chance to meet them." },
        { art: "enterprise-applications", when: "Within 3–10 days", title: "Onboarding", body: "Access, tools and context set up, and they join your next sprint." },
        { art: "web-application-development", when: "Every sprint", title: "Working in your team", body: "Your standups, your backlog, your code review, like any other member." },
        { art: "qa-test-automation", when: "Regularly", title: "Check-ins & feedback", body: "We check in with you and the specialist and act early on any issue." },
        { art: "/staff-augmentation", when: "As you need", title: "Scale up or down", body: "Add people, change roles or wind down, with a proper handover." },
      ],
    },
    faqTitle: "Team Augmentation FAQs",
    faqs: [
      { q: "Who is Team Augmentation for?", a: "Teams with their own process and leadership that need extra engineers, designers or QA specialists, quickly and without the overhead of hiring." },
      { q: "How fast can someone start?", a: "Often within 3–10 days, depending on the role and how specialised the skills are." },
      { q: "How is it priced?", a: "Hourly or monthly, with a flexible commitment that can grow or shrink with your roadmap." },
      { q: "How many people can we add?", a: "Usually 1–8 specialists, from a single engineer to a small group across engineering, design and QA." },
      { q: "Who manages them day to day?", a: "You do: they work inside your process and priorities. We handle admin and HR, check in regularly, and arrange a replacement with a proper handover if you need one." },
      { q: "Do we own the work?", a: "Yes, always. Everything they produce for you, including code and design assets, belongs to you." },
    ],
  }),

  "offshore-development-center": page("offshore-development-center", "Offshore Development", OFFSHORE_ART, {
    gets: {
      title: "What will you get from an Offshore Development Center?",
      description:
        "Your own long-term engineering team, hired, onboarded and run by us, with working-hour overlap, clear rituals and one accountable lead.",
      photo: "/media/studio/desk.webp",
      photoAlt: "A workspace in the CodeShaper studio",
      items: [
        {
          icon: "/offshore-development-center",
          title: "Your own long-term team",
          description: "Engineers who work only on your product and build deep knowledge of it over months and years.",
        },
        {
          icon: "cloud-devops",
          title: "Hired and run for you",
          description: "Hiring, onboarding, delivery processes and management are handled by us, so you scale without setting up abroad yourself.",
        },
        {
          icon: "enterprise-applications",
          title: "Time zones that work",
          description: "Planned overlap hours and written async updates keep decisions moving across time zones.",
        },
        {
          icon: "qa-test-automation",
          title: "Clear rituals and quality gates",
          description: "Standups, demos, code review and release checks are set up from day one and kept up as the team grows.",
        },
      ],
    },
    how: {
      steps: [
        { title: "Team design & hiring", body: "We plan the roles, seniority and size the center needs, then hire people who fit your product and culture." },
        { title: "Onboarding & setup", body: "Tools, access and documentation set up, and the team onboarded to your product and codebase." },
        { title: "Processes & rituals", body: "Sprints, standups, demos and overlap hours agreed with you, so the team works as part of your org." },
        { title: "Quality gates", body: "Code review, testing and release checks built into the workflow, with quality tracked as the team grows." },
        { title: "Center management", body: "One accountable lead runs the center day to day: people, delivery and reporting to you." },
      ],
      labels: ["Team design & hiring", "Onboarding & setup", "Processes: rituals first", "Quality gates", "Center management"],
    },
    process: {
      title: "From first call to your own offshore team, delivering.",
      description: "One accountable lead, overlap hours and clear rituals, so your offshore team feels like part of your own.",
      centre: ["6 steps", "plan to a running center"],
      steps: [
        consult("A call about your product, the team you need and the time zones you work in."),
        { art: "product-discovery", when: "Kickoff", title: "Team plan", body: "Roles, size, overlap hours and ways of working agreed." },
        { art: "enterprise-applications", when: "Next", title: "Hiring & onboarding", body: "People hired and onboarded to your product, tools and codebase." },
        { art: "web-application-development", when: "Every sprint", title: "Delivery with clear rituals", body: "Sprints, demos and code review, with overlap hours for live decisions." },
        { art: "qa-test-automation", when: "Every month", title: "Review & reporting", body: "Delivery, quality and team health reviewed with you." },
        { art: "cloud-devops", when: "As you grow", title: "Scale the center", body: "New roles and people added as your roadmap grows." },
      ],
    },
    faqTitle: "Offshore Development FAQs",
    faqs: [
      { q: "Who is an Offshore Development Center for?", a: "Companies that want a long-term engineering team of their own, without setting up and running an office abroad themselves." },
      { q: "How is it different from a Dedicated Team?", a: "A Dedicated Team works your roadmap as a managed squad; an Offshore Development Center is your own long-term team that we hire, onboard and run for you, built to grow with you." },
      { q: "How soon can we start?", a: "Typically within 1–2 weeks to agree the plan and begin, with hiring paced to the roles you need." },
      { q: "How big is the team, and what's the commitment?", a: "Usually 5–15 people, with a commitment of 3 months or more, as it is built for the long term." },
      { q: "How do you keep communication fast across time zones?", a: "Planned overlap hours, written async updates and one accountable point of contact keep cross-timezone work from turning into blind spots." },
      { q: "Do we own the code?", a: "Yes, always. Source code, design assets and documentation belong to you." },
    ],
  }),
};
