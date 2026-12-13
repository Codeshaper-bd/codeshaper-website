import "server-only";
import { createGateway } from "./gateway";

/** One gateway per server process, so its limits are shared by every /api/ai route. */
const globalStore = globalThis as typeof globalThis & { csAiGateway?: ReturnType<typeof createGateway> };

export const aiGateway = () => (globalStore.csAiGateway ??= createGateway());

type HotModule = { hot?: { dispose: (callback: () => void) => void } };

/**
 * Development only: a hot reload rebuilds the gateway's module, so the cached instance (holding
 * the old route table) must be dropped or new addresses keep answering from it. Production keeps
 * the one instance for the process's life.
 */
if (process.env.NODE_ENV !== "production" && typeof module !== "undefined" && (module as unknown as HotModule).hot) {
  (module as unknown as HotModule).hot?.dispose(() => {
    delete globalStore.csAiGateway;
  });
}
