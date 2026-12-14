import type { ServiceGroupSlug } from "@/data/services";
import type { ProblemArtName } from "@/components/services/ProblemArt";

/**
 * Words for the sections of every /services/<slug> page, one set per service
 * group. What the CMS holds for a service (lib/details.ts) always wins.
 *
 * REVIEW: first drafts written for the page design (13 Dec 2026). They describe
 * how the work is done and claim no numbers, clients or results; a person must
 * check them before launch.
 */
export type Item = { title: string; description: string; art?: ProblemArtName };
export type Story = {
  problemsTitle?: string;
  problemsIntro?: string;
  problems: Item[];
  /** Optional line under the "What We Deliver" title. */
  deliverablesIntro?: string;
  deliverables: Item[];
  process: Item[];
  /** "Our Process" title and the notes under the steps (timeline, cadence, what we need). */
  processTitle?: string;
  processNotes?: (Item & { icon: string })[];
  stack: { category: string; tools: string[] }[];
  faqs: { q: string; a: string }[];
};

const faqs = (first: { q: string; a: string }) => [
  first,
  { q: "How do you scope and estimate the work?", a: "We start with a short discovery conversation, then share a written scope with its assumptions, so you know what is included before any build work starts." },
  { q: "Who owns the code and the files?", a: "You do. Source code, design files and documentation are handed over as part of the work." },
  { q: "What happens after launch?", a: "We can stay on for monitoring, fixes and improvements, or hand over to your team with documentation." },
];

export const SERVICE_STORIES: Record<string, Story> = {
  "ai-agents-automation": {
    // the owner's words (13 Dec 2026), cards 01 to 04
    problemsTitle: "Where businesses lose time, leads and opportunities.",
    problems: [
      { art: "leads", title: "Finding new customers takes too much effort", description: "Finding prospects, collecting contact details and qualifying leads manually slows down your sales pipeline." },
      { art: "content", title: "Marketing content is difficult to keep up with", description: "Creating social posts, writing campaigns, designing creatives and producing videos takes time and resources." },
      { art: "inbox", title: "Customer messages and follow-ups get missed", description: "Managing inquiries across channels and following up with every potential customer becomes difficult as your business grows." },
      { art: "tasks", title: "Repetitive work slows down your team", description: "Manual data entry, reporting, scheduling and routine operations take valuable time away from important business decisions." },
      // REVIEW: 05 and 06 were drafted to make six; the owner has not written them
      { art: "sync", title: "Your tools do not talk to each other", description: "Customer, order and support details sit in separate apps, so people move them across by hand." },
      { art: "answers", title: "Answers are buried in files and chats", description: "Your team spends time hunting for the right document before they can reply or decide." },
    ],
    // the owner's words (13 Dec 2026), one section: no separate service list
    deliverables: [
      { title: "More qualified leads", description: "Discover prospects, enrich lead data and identify potential customers automatically." },
      { title: "Faster marketing production", description: "Generate marketing copy, social media posts, campaigns and promotional videos with AI." },
      { title: "Always-on customer support", description: "Answer common questions, manage inquiries and support customers with AI agents." },
      { title: "Less manual work", description: "Connect your tools, automate workflows and reduce repetitive administrative tasks." },
    ],
    process: [
      { title: "Map the use case", description: "Find where automation saves real time." },
      { title: "Prove it on your data", description: "A small, working slice before the full build." },
      { title: "Build and connect", description: "Integrations, permissions and approval steps." },
      { title: "Test and evaluate", description: "Check answers and actions against real cases." },
      { title: "Launch and watch", description: "Release gradually, monitor and improve." },
    ],
    stack: [
      { category: "Models", tools: ["OpenAI", "Anthropic", "Open-source models"] },
      { category: "Agent building", tools: ["Python", "LangChain", "MCP"] },
      { category: "Data", tools: ["PostgreSQL", "Vector search"] },
      { category: "Operations", tools: ["Docker", "Logging and evaluation"] },
    ],
    faqs: faqs({ q: "Will this replace our team?", a: "No. The aim is to remove manual busywork. A person stays in the loop on anything consequential." }),
  },
  "ai-software-development": {
    problemsTitle: "Where software projects stall, slip and cost more.",
    problems: [
      { art: "scope", title: "An idea with no clear first version", description: "Everything feels necessary, so nothing ships." },
      { art: "fragile", title: "Software that is hard to change", description: "Each new feature takes longer and breaks something else." },
      { art: "release", title: "Releases nobody trusts", description: "Testing happens at the end, by hand, if at all." },
      { art: "workaround", title: "Off-the-shelf tools that do not fit", description: "Your team works around the software instead of with it." },
      { art: "stretched", title: "A team stretched too thin", description: "New work waits because the people who know the code are busy keeping it running." },
      { art: "demo", title: "AI features stuck at the demo", description: "A prototype works in a meeting, but not with real users and real data." },
    ],
    deliverables: [
      { title: "Product scope", description: "The user journeys that matter for the first release." },
      { title: "Designed, working product", description: "Web, mobile or internal, built to be maintained." },
      { title: "Automated tests and releases", description: "Checks that run before anything ships." },
      { title: "Documentation and handover", description: "Your team can run and extend it." },
    ],
    processTitle: "A clear process from first idea to working software.",
    process: [
      { title: "Discovery & scope", description: "Goals, users, constraints and what the first release must do." },
      { title: "Architecture & plan", description: "Tech choices, data model and a sprint plan you can see." },
      { title: "Design & prototype", description: "Key flows and screens you can click before we build." },
      { title: "Build in sprints", description: "Working software every sprint, tracked on a shared board." },
      { title: "Testing & release", description: "Automated tests, code review and security basics before anything ships." },
      { title: "Launch & support", description: "Release, monitor and improve, or hand over with documentation." },
    ],
    processNotes: [
      { icon: "calendar-days", title: "Typical timeline", description: "Agreed in the written scope; most projects start with a focused first release." },
      { icon: "message-square", title: "Review cadence", description: "A demo every sprint and a shared board you can check at any time." },
      { icon: "clipboard-list", title: "What we need to start", description: "Your idea or product brief (or a call), the users it serves, and access to any existing code or systems." },
    ],

    stack: [
      { category: "Web", tools: ["React", "Next.js", "TypeScript"] },
      { category: "Backend", tools: ["Node.js", "Laravel", "Python"] },
      { category: "Data", tools: ["PostgreSQL", "MySQL"] },
      { category: "Cloud", tools: ["AWS", "Docker"] },
    ],
    faqs: faqs({ q: "Can we start with a small MVP?", a: "Yes. A focused first release is usually the safest way to learn what to build next." }),
  },
  "ai-integration-infrastructure": {
    problemsTitle: "Where AI and systems get stuck before production.",
    problems: [
      { art: "blind", title: "AI that cannot see your data", description: "Answers stay generic because documents and systems are not connected." },
      { art: "security", title: "Security questions with no answer", description: "Who can see what, where data goes and what is stored." },
      { art: "legacy", title: "Old systems that block new work", description: "Important software has no clean way in." },
      { art: "unseen", title: "Costs and failures you cannot see", description: "No monitoring until a customer reports a problem." },
      { art: "scattered", title: "Data spread across too many places", description: "The same customer or order lives in several systems, with no single source to trust." },
      { art: "deploy", title: "Releases that depend on one person", description: "Deploys are manual, so only someone who knows the steps can ship or roll back." },
    ],
    deliverables: [
      { title: "Integration plan", description: "Which systems connect, how, and with what access." },
      { title: "Secure connections", description: "APIs, pipelines and permissions that respect your rules." },
      { title: "Infrastructure as code", description: "Environments you can rebuild and review." },
      { title: "Monitoring and runbooks", description: "Alerts, logs and clear steps when something fails." },
    ],
    processTitle: "A careful process for connecting AI to your systems.",
    process: [
      { title: "Audit & discovery", description: "Systems, data flows, access and risks as they are today." },
      { title: "Architecture & access", description: "How it connects, who can see what, and how failures are handled." },
      { title: "Proof on one path", description: "One integration working end to end on your real data." },
      { title: "Build & connect", description: "APIs, pipelines and infrastructure as code, widened step by step." },
      { title: "Harden & test", description: "Security review, failure tests, limits and alerts." },
      { title: "Operate & improve", description: "Monitoring, runbooks, cost reports and ongoing improvements." },
    ],
    processNotes: [
      { icon: "calendar-days", title: "Typical timeline", description: "Set in the written scope after the audit, one connection at a time rather than all at once." },
      { icon: "message-square", title: "Review cadence", description: "Weekly check-ins, with a written update on each connected system." },
      { icon: "clipboard-list", title: "What we need to start", description: "A walkthrough of your current systems, the data involved, your security rules and access to a test environment." },
    ],

    stack: [
      { category: "Cloud", tools: ["AWS", "Azure"] },
      { category: "Platform", tools: ["Docker", "Kubernetes"] },
      { category: "Data", tools: ["PostgreSQL", "Vector search"] },
      { category: "AI", tools: ["MCP", "RAG", "Evaluation"] },
    ],
    faqs: faqs({ q: "Do you work with our existing systems?", a: "Yes. We connect to what you already run, and only replace a system when keeping it costs more than changing it." }),
  },
  "ui-ux-product-design": {
    problemsTitle: "Where products lose users before they see the value.",
    problems: [
      { art: "stuck", title: "People get stuck on the first screen", description: "The product needs explaining before it can be used." },
      { art: "inconsistent", title: "Every screen looks different", description: "No shared components, so design and code drift apart." },
      { art: "opinion", title: "Decisions made by opinion", description: "Nobody has watched a real person use it." },
      { art: "unclear", title: "AI features nobody understands", description: "Users cannot tell what it did or how to correct it." },
      { art: "dropoff", title: "Users drop off before the key step", description: "Sign-up, checkout or setup asks too much, so people leave halfway." },
      { art: "specs", title: "Developers guess what the design means", description: "Missing states and specs turn into rework during the build." },
    ],
    deliverables: [
      { title: "User flows", description: "The shortest path through each important task." },
      { title: "Clickable prototype", description: "Test the idea before paying to build it." },
      { title: "Design system", description: "Components and rules your developers can follow." },
      { title: "Accessible screens", description: "Contrast, keyboard use and clear states." },
    ],
    // the owner's own design process and notes (13 Dec 2026)
    processTitle: "A clear process with fast feedback loops.",
    process: [
      { title: "Discovery & alignment", description: "Goals, users, constraints, current issues, and success metrics." },
      { title: "Flows & structure", description: "User flows, IA, and wireframes for critical journeys." },
      { title: "Visual direction & UI system", description: "Typography, spacing, components, and visual language aligned to the brand and usability." },
      { title: "High-fidelity design & prototype", description: "Key screens, interactions, states, responsive behavior, and a clickable prototype." },
      { title: "Review cycles", description: "Structured review rounds with clear decisions and an iteration plan." },
      { title: "Handoff & build support", description: "Dev specs, notes, and collaboration during implementation." },
    ],
    processNotes: [
      { icon: "calendar-days", title: "Typical timeline", description: "1–3 weeks (small scope), 3–6 weeks (full product areas)" },
      { icon: "message-square", title: "Review cadence", description: "Async reviews + weekly walkthroughs (or as needed)" },
      { icon: "clipboard-list", title: "What we need to start", description: "Product brief (or a call), key flows, brand references (if any), and access to existing designs if available" },
    ],

    stack: [
      { category: "Design", tools: ["Figma", "Framer"] },
      { category: "Build", tools: ["React", "Tailwind CSS"] },
    ],
    faqs: faqs({ q: "Can you design without building?", a: "Yes. You get the design files and specs, and your own team can build from them." }),
  },
  "websites-commerce": {
    problemsTitle: "Where websites and stores lose visitors and sales.",
    problems: [
      { art: "unfound", title: "A site people cannot find", description: "It does not show up in search or in AI answers." },
      { art: "slow", title: "Slow pages that lose visitors", description: "Heavy themes and scripts get in the way." },
      { art: "noaction", title: "Visitors who do not act", description: "The next step is unclear or too much work." },
      { art: "devchange", title: "Every change needs a developer", description: "Simple edits wait for days." },
      { art: "checkout", title: "Checkout that loses buyers", description: "Extra steps, surprise costs or slow payment pages end the sale at the last moment." },
      { art: "platform", title: "A platform that holds you back", description: "An old theme or platform makes every new feature, market or integration harder." },
    ],
    deliverables: [
      { title: "Site or store", description: "On the platform that fits how you sell and edit." },
      { title: "Editable content", description: "Your team updates pages without code." },
      { title: "Search and speed basics", description: "Structure, metadata and performance from the start." },
      { title: "Analytics and handover", description: "See what works and know how to change it." },
    ],
    processTitle: "A clear process from plan to launch, and after.",
    process: [
      { title: "Plan & content", description: "Goals, audience, pages and the content each one needs." },
      { title: "Structure & wireframes", description: "Sitemap, page layouts and the path to each key action." },
      { title: "Design", description: "Brand-led layouts, phone first, then larger screens." },
      { title: "Build & integrate", description: "Pages, store, payments and the tools you already use, editable by your team." },
      { title: "Check & launch", description: "Speed, search, forms, payments and redirects tested before go-live." },
      { title: "Measure & care", description: "Analytics, fixes and updates after launch." },
    ],
    processNotes: [
      { icon: "calendar-days", title: "Typical timeline", description: "Agreed in the written scope, by the number of pages, products and integrations." },
      { icon: "message-square", title: "Review cadence", description: "Weekly reviews of designs and builds on a staging site you can click through." },
      { icon: "clipboard-list", title: "What we need to start", description: "Your goals, brand assets, content or product data, and access to your current site or store if there is one." },
    ],

    stack: [
      { category: "Commerce", tools: ["Shopify", "WooCommerce"] },
      { category: "Sites", tools: ["WordPress", "Webflow", "Next.js"] },
      { category: "Measure", tools: ["Google Analytics", "Search Console"] },
    ],
    faqs: faqs({ q: "Which platform should we use?", a: "It depends on how you sell and who edits the site. We recommend one after hearing both." }),
  },
};

export const serviceStory = (group: ServiceGroupSlug): Story => SERVICE_STORIES[group] ?? SERVICE_STORIES["ai-software-development"];
