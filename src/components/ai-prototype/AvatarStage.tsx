"use client";

import { useEffect, useRef, useState } from "react";
import { startTier, type Device } from "@/lib/avatar/quality";
import type { FaceState } from "@/lib/avatar/behaviour";
import type { Viseme } from "@/lib/voice/visemes";
import type { VoiceState } from "@/lib/ai/voiceMachine";
import type { Model } from "@/lib/avatar/renderer";

const faceState = (s: VoiceState): FaceState => (s === "listening" ? "listening" : s === "speaking" ? "speaking" : s === "thinking" || s === "transcribing" || s === "stopped" ? "thinking" : "idle");
const STATUS: Record<FaceState, string> = { idle: "Ready", listening: "Listening", thinking: "Thinking", speaking: "Speaking" };

function device(low: boolean): Device {
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };
  return {
    webgl2: !!document.createElement("canvas").getContext("webgl2"),
    memoryGb: n.deviceMemory,
    cores: n.hardwareConcurrency,
    saveData: n.connection?.saveData,
    slowNetwork: /(^|-)2g$/.test(n.connection?.effectiveType ?? ""),
    coarsePointer: low || window.matchMedia("(pointer: coarse)").matches,
  };
}

/** The face. Where it cannot be drawn, whatever voice shows instead (`fallback`) is shown, and voice carries on. */
export default function AvatarStage({ state, size, model, low, mouth, fallback }: {
  state: VoiceState;
  size: "full" | "medium" | "compact";
  model: Model | null;
  low: boolean;
  mouth: () => Viseme;
  fallback: React.ReactNode;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<"loading" | "ready" | "off">("loading");
  const live = useRef({ state: faceState(state), mouth });
  live.current = { state: faceState(state), mouth };
  const path = model?.path;
  const sha256 = model?.sha256;

  useEffect(() => {
    const el = canvas.current;
    const tier = startTier(device(low));
    if (!el || tier === "off") return setPhase("off");
    let gone = false;
    let avatar: { dispose: () => void } | null = null;
    void import("@/lib/avatar/renderer")
      .then(({ createAvatar }) =>
        createAvatar({
          canvas: el,
          model: path && sha256 ? { path, sha256 } : null,
          tier,
          reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          state: () => live.current.state,
          mouth: () => live.current.mouth(),
          onGiveUp: () => !gone && setPhase("off"),
        }),
      )
      .then((made) => {
        if (gone) return made.dispose();
        avatar = made;
        setPhase("ready");
      })
      .catch(() => !gone && setPhase("off"));
    return () => {
      gone = true;
      avatar?.dispose();
    };
  }, [path, sha256, low]);

  if (phase === "off") {
    return (
      <>
        {fallback}
        <p role="status" data-avatar="off" className="mt-2 text-[12.5px] text-content-muted">The avatar cannot run on this device. Voice carries on.</p>
      </>
    );
  }
  const height = size === "full" ? "h-[min(340px,42dvh)]" : size === "medium" ? "h-[min(260px,32dvh)]" : "h-[150px]";
  return (
    <figure data-avatar={phase} className="flex w-full shrink-0 flex-col items-center">
      <canvas ref={canvas} role="img" aria-label={`Digital consultant: ${STATUS[faceState(state)].toLowerCase()}`} className={`${height} aspect-[4/5] max-w-full`} />
      <figcaption className="text-[12px] text-content-muted">
        {phase === "loading" ? "Loading the avatar" : `${model ? "Digital consultant, not a person" : "Test model, not the final consultant"} · ${STATUS[faceState(state)]}`}
      </figcaption>
    </figure>
  );
}
