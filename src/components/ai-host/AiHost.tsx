"use client";

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import type { Founder } from "@/lib/founders";
import StickyAiLauncher from "./StickyAiLauncher";
import { hideAi, returnDraft, takenDraft, useAi } from "./store";

// written out here so a production build can drop the window and its code altogether
const Workspace =
  process.env.NEXT_PUBLIC_AI_PROTOTYPE === "1" && (process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_AI_BACKEND === "gateway")
    ? dynamic(() => import("@/components/ai-prototype/Workspace"), { ssr: false })
    : null;

export default function AiHost({ founders }: { founders: Founder[] }) {
  const { open, handoff } = useAi();
  const path = usePathname();
  const last = useRef(path);

  // a new page (a link, Back) is shown, not covered: the window steps aside and keeps everything
  useEffect(() => {
    if (last.current === path) return;
    last.current = path;
    hideAi();
  }, [path]);

  // mounted from the first opening on, so closing it keeps the conversation
  if (!Workspace) return null;
  return (
    <>
      <StickyAiLauncher founders={founders} />
      {handoff ? <Workspace founders={founders} open={open} handoff={handoff} onClose={returnDraft} onTaken={takenDraft} /> : null}
    </>
  );
}
