import type { ReactNode } from "react";

/**
 * Phones show a hero description only up to its first full stop; the rest
 * appears from 640px (owner, 15 Dec 2026). Non-text children pass through.
 */
export default function FirstSentence({ children }: { children: ReactNode }) {
  const text = Array.isArray(children) && children.every((c) => typeof c === "string") ? children.join("") : children;
  if (typeof text !== "string") return <>{children}</>;
  const m = /^([\s\S]+?[.!?])\s+(?=[A-Z“"‘'(])/.exec(text);
  if (!m) return <>{text}</>;
  return (
    <>
      {m[1]}
      <span className="max-sm:hidden"> {text.slice(m[0].length)}</span>
    </>
  );
}
