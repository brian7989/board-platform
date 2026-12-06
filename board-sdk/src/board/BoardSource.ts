import type { Actions, BoardData } from "../contract/index.js";

/**
 * Where a board gets its data and how it runs actions. A backend adapter provides one, and the
 * board hands it to every WidgetFrame. It is shaped for React's useSyncExternalStore:
 * `getSnapshot` returns the same object until something changes, and `undefined` until data arrives.
 */
export type BoardSource = {
  getSnapshot(): BoardData | undefined;
  /** Calls `listener` after every change. Returns a function that stops listening. */
  subscribe(listener: () => void): () => void;
  actions: Actions;
};
