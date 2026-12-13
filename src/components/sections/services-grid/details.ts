import { SiDocker, SiFigma, SiHuggingface, SiKubernetes, SiLangchain, SiNextdotjs, SiNodedotjs, SiPostgresql, SiPython, SiReact, SiShopify, SiTypescript, SiWordpress } from "react-icons/si";
import { getGroup, getService, type Service, type ServiceGroup } from "@/data/services";
import type { Tool } from "../services-bento/ServiceDialogBody";

/**
 * What each card's pop-up lists. The six cards do not match the CMS's five
 * groups, so each names its services here (real pages only).
 */
export type CardKey = "agents" | "secure" | "software" | "product" | "commerce" | "run";

type Detail = { name: string; page: string; headline: string; focus: string; services: string[]; tools: Tool[] };

const python = { icon: SiPython, name: "Python", bg: "#3776AB" };
const docker = { icon: SiDocker, name: "Docker", bg: "#2496ED" };
const kubernetes = { icon: SiKubernetes, name: "Kubernetes", bg: "#326CE5" };
const postgres = { icon: SiPostgresql, name: "PostgreSQL", bg: "#4169E1" };
const react = { icon: SiReact, name: "React", bg: "#61DAFB", fg: "#1d2130" };
const next = { icon: SiNextdotjs, name: "Next.js", bg: "#000000" };
const node = { icon: SiNodedotjs, name: "Node.js", bg: "#5FA04E" };
const ts = { icon: SiTypescript, name: "TypeScript", bg: "#3178C6" };

const DETAILS: Record<CardKey, Detail> = {
  agents: {
    name: "AI Agents & Automation",
    page: "ai-agents-automation",
    headline: "AI agents that finish real work inside the tools you already use",
    focus: getGroup("ai-agents-automation")?.focus ?? "",
    services: ["ai-consulting", "ai-agent-development", "ai-workflow-automation", "ai-chatbot-development", "voice-ai-agents", "intelligent-document-processing"],
    tools: [python, { icon: SiLangchain, name: "LangChain", bg: "#1C3C3C" }, { icon: SiHuggingface, name: "Hugging Face", bg: "#FFD21E", fg: "#1d2130" }],
  },
  secure: {
    name: "Secure & Rescue",
    page: "ai-security-governance",
    headline: "Built it with AI? Ship it safely",
    focus: "Review, test and fix the software you already have before real users depend on it.",
    services: ["ai-security-governance", "qa-test-automation", "legacy-modernization", "private-llm", "cloud-devops", "website-maintenance"],
    tools: [docker, kubernetes, postgres],
  },
  software: {
    name: "Custom & Enterprise Software",
    page: "enterprise-applications",
    headline: "ERP, CRM, portals and internal tools built around how you work",
    focus: "Business software that connects your systems and data.",
    services: ["enterprise-applications", "web-application-development", "ai-integration", "data-engineering", "legacy-modernization", "mcp-server-development"],
    tools: [next, node, ts, postgres],
  },
  product: {
    name: "Product, SaaS & Mobile",
    page: "ai-software-development",
    headline: "SaaS products and MVPs, built to scale",
    focus: getGroup("ai-software-development")?.focus ?? "",
    services: ["saas-development", "mvp-development", "generative-ai-development", "web-application-development", "mobile-app-development", "ui-ux-design"],
    tools: [react, next, node, ts, { icon: SiFigma, name: "Figma", bg: "#F24E1E" }],
  },
  commerce: {
    name: "Agentic Ecommerce",
    page: "agentic-commerce",
    headline: "Stores that AI shopping agents can find, read and buy from",
    focus: "Shopify, WooCommerce and headless stores, ready for agentic commerce.",
    services: ["agentic-commerce", "shopify-development", "woocommerce-development", "headless-commerce", "marketplace-development", "ecommerce-migration"],
    tools: [{ icon: SiShopify, name: "Shopify", bg: "#7AB55C" }, { icon: SiWordpress, name: "WordPress", bg: "#21759B" }, next],
  },
  run: {
    name: "Run & Govern",
    page: "llmops",
    headline: "Launch is day one. We stay to run, monitor and improve it",
    focus: "Monitoring, evaluation, support and cloud operations after release.",
    services: ["llmops", "website-maintenance", "cloud-devops", "ai-security-governance", "data-engineering", "ai-consulting"],
    tools: [docker, kubernetes, python],
  },
};

export function cardDetail(key: CardKey) {
  const d = DETAILS[key];
  const services = d.services.map(getService).filter((s): s is Service => !!s);
  const group = { slug: d.page, name: d.name, focus: d.focus } as ServiceGroup;
  return { group, headline: d.headline, services, tools: d.tools };
}
