import { RiClaudeFill, RiGeminiFill, RiOpenaiFill, RiPerplexityFill } from "react-icons/ri";
import type { IconType } from "react-icons";

/**
 * "Ask AI about <topic>": four assistants (owner, 14 Dec 2026), each opening
 * in a new tab with a ready question about one page, pointing the assistant
 * at that page as the main source. Links as in the footer
 * (sections/footer/AskAI.tsx): ChatGPT, Claude and Perplexity take `?q=`;
 * Gemini has no reliable prefill link, so its button opens Google AI Mode
 * (search with `udm=50`, answered by Gemini). `data-ask-ai` is for analytics.
 */
export default function AskAiAbout({ topic, prompt, track, bare = false }: { topic: string; prompt: string; track: string; /** no card: words above the buttons */ bare?: boolean }) {
  const q = encodeURIComponent(prompt);
  const ais: { key: string; name: string; href: string; icon: IconType; color?: string }[] = [
    { key: "chatgpt", name: "ChatGPT", href: `https://chatgpt.com/?q=${q}`, icon: RiOpenaiFill },
    { key: "claude", name: "Claude", href: `https://claude.ai/new?q=${q}`, icon: RiClaudeFill, color: "#D97757" },
    { key: "gemini", name: "Gemini", href: `https://www.google.com/search?udm=50&q=${q}`, icon: RiGeminiFill, color: "#4F7BF7" },
    { key: "perplexity", name: "Perplexity", href: `https://www.perplexity.ai/search?q=${q}`, icon: RiPerplexityFill, color: "#1F8A8C" },
  ];
  return (
    <div className={bare ? "flex flex-col gap-4" : "flex flex-col gap-5 rounded-2xl border border-hairline-light bg-light-surface p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between"}>
      <div>
        <p className="font-urbanist text-[15px] font-bold text-ink">Ask AI about {topic}</p>
        <p className="mt-1 font-urbanist text-[13px] leading-relaxed text-ink-dim">Get an independent summary from the assistant you already use.</p>
      </div>
      <ul className="flex flex-wrap gap-2">
        {ais.map((a) => (
          <li key={a.key}>
            <a
              href={a.href}
              target="_blank"
              rel="noopener noreferrer"
              data-ask-ai={`${track}-${a.key}`}
              aria-label={`Ask ${a.name} about ${topic} (opens in a new tab)`}
              className="inline-flex items-center gap-2 rounded-full border border-hairline-light bg-canvas px-4 py-2.5 font-urbanist text-[13px] font-semibold text-ink transition-[transform,border-color] duration-300 hover:-translate-y-0.5 hover:border-ink-faint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aurora-violet"
            >
              <a.icon size={16} aria-hidden style={a.color ? { color: a.color } : undefined} />
              {a.name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
