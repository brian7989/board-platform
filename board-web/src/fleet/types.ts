import type { Actions, BoardData } from "@your-org/board-sdk/contract";

/**
 * The only thing the board depends on. A real backend adapter must provide it.
 * It is shaped for React's useSyncExternalStore: `getSnapshot` returns the same object until
 * something changes, and it is `undefined` until the first data arrives.
 */
export type Fleet = {
  getSnapshot(): BoardData | undefined;
  /** Calls `listener` after every change. Returns a function that stops listening. */
  subscribe(listener: () => void): () => void;
  actions: Actions;
};
