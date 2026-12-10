"use client";

/**
 * The one consultation window of the prototype, shared by whatever can open it. It lives in memory only: the
 * window is mounted once in the root layout, so moving between pages keeps the conversation and the brief.
 */
import { useSyncExternalStore } from "react";
import type { Handoff } from "@/components/ai-prototype/Workspace";

type State = { open: boolean; handoff: Handoff | null };
const CLOSED: State = { open: false, handoff: null };
let state = CLOSED;
let opened = 0;
const listeners = new Set<() => void>();
/** the homepage box, while it is on screen: unsent words go back to it */
let box: { draft: (text: string) => void; taken: () => void } | null = null;

const set = (next: State) => {
  state = next;
  listeners.forEach((l) => l());
};

export const useAi = () =>
  useSyncExternalStore(
    (l) => (listeners.add(l), () => void listeners.delete(l)),
    () => state,
    () => CLOSED,
  );

export const openAi = (mode: Handoff["mode"], text = "", origin?: DOMRect) => set({ open: true, handoff: { id: ++opened, mode, text, origin } });
export const resumeAi = () => set({ ...state, open: true });
export const hideAi = () => state.open && set({ ...state, open: false });
export const returnDraft = (draft: string) => {
  if (draft) box?.draft(draft);
  hideAi();
};
export const takenDraft = () => box?.taken();
export const holdBox = (b: NonNullable<typeof box>) => {
  box = b;
  return () => {
    if (box === b) box = null;
  };
};
