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
    problemsIntro: "Running a business shouldn't mean spending hours on repetitive tasks. We help eliminate everyday bottlenecks with intelligent AI agents and automation.",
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
    deliverablesIntro: "Practical AI solutions that help your business find customers, create more, respond faster and operate efficiently.",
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
    problems: [
      { title: "An idea with no clear first version", description: "Everything feels necessary, so nothing ships." },
      { title: "Software that is hard to change", description: "Each new feature takes longer and breaks something else." },
      { title: "Releases nobody trusts", description: "Testing happens at the end, by hand, if at all." },
      { title: "Off-the-shelf tools that do not fit", description: "Your team works around the software instead of with it." },
    ],
    deliverables: [
      { title: "Product scope", description: "The user journeys that matter for the first release." },
      { title: "Designed, working product", description: "Web, mobile or internal, built to be maintained." },
      { title: "Automated tests and releases", description: "Checks that run before anything ships." },
      { title: "Documentation and handover", description: "Your team can run and extend it." },
    ],
    process: [
      { title: "Discovery", description: "Goals, users and what success means." },
      { title: "Design", description: "Flows and screens you can click before we build." },
      { title: "Build in sprints", description: "A demo every week and a shared board." },
      { title: "Quality checks", description: "Review, testing and security basics." },
      { title: "Launch and support", description: "Release, watch and improve." },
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
    problems: [
      { title: "AI that cannot see your data", description: "Answers stay generic because documents and systems are not connected." },
      { title: "Security questions with no answer", description: "Who can see what, where data goes and what is stored." },
      { title: "Old systems that block new work", description: "Important software has no clean way in." },
      { title: "Costs and failures you cannot see", description: "No monitoring until a customer reports a problem." },
    ],
    deliverables: [
      { title: "Integration plan", description: "Which systems connect, how, and with what access." },
      { title: "Secure connections", description: "APIs, pipelines and permissions that respect your rules." },
      { title: "Infrastructure as code", description: "Environments you can rebuild and review." },
      { title: "Monitoring and runbooks", description: "Alerts, logs and clear steps when something fails." },
    ],
    process: [
      { title: "Audit", description: "Systems, data and risks as they are today." },
      { title: "Design", description: "Architecture, access and failure handling." },
      { title: "Connect", description: "Build one path end to end, then widen." },
      { title: "Harden", description: "Security review, tests and limits." },
      { title: "Operate", description: "Monitor, report and improve." },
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
    problems: [
      { title: "People get stuck on the first screen", description: "The product needs explaining before it can be used." },
      { title: "Every screen looks different", description: "No shared components, so design and code drift apart." },
      { title: "Decisions made by opinion", description: "Nobody has watched a real person use it." },
      { title: "AI features nobody understands", description: "Users cannot tell what it did or how to correct it." },
    ],
    deliverables: [
      { title: "User flows", description: "The shortest path through each important task." },
      { title: "Clickable prototype", description: "Test the idea before paying to build it." },
      { title: "Design system", description: "Components and rules your developers can follow." },
      { title: "Accessible screens", description: "Contrast, keyboard use and clear states." },
    ],
    process: [
      { title: "Research", description: "Users, goals and current friction." },
      { title: "Structure", description: "Information and flows before visuals." },
      { title: "Design", description: "Screens, states and components." },
      { title: "Test", description: "Watch people use it and fix what fails." },
      { title: "Handover", description: "Specs and support while it is built." },
    ],
    stack: [
      { category: "Design", tools: ["Figma", "Framer"] },
      { category: "Build", tools: ["React", "Tailwind CSS"] },
    ],
    faqs: faqs({ q: "Can you design without building?", a: "Yes. You get the design files and specs, and your own team can build from them." }),
  },
  "websites-commerce": {
    problems: [
      { title: "A site people cannot find", description: "It does not show up in search or in AI answers." },
      { title: "Slow pages that lose visitors", description: "Heavy themes and scripts get in the way." },
      { title: "Visitors who do not act", description: "The next step is unclear or too much work." },
      { title: "Every change needs a developer", description: "Simple edits wait for days." },
    ],
    deliverables: [
      { title: "Site or store", description: "On the platform that fits how you sell and edit." },
      { title: "Editable content", description: "Your team updates pages without code." },
      { title: "Search and speed basics", description: "Structure, metadata and performance from the start." },
      { title: "Analytics and handover", description: "See what works and know how to change it." },
    ],
    process: [
      { title: "Plan", description: "Goals, pages and content." },
      { title: "Design", description: "Layouts for phone first, then larger screens." },
      { title: "Build", description: "Pages, store and integrations." },
      { title: "Check", description: "Speed, search, forms and payments." },
      { title: "Launch and care", description: "Release, watch and maintain." },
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
