import { useStore } from "zustand";
import type { BoardData } from "../../contract/index.js";
import { dataStore } from "../connection/store.js";

/**
 * Reads from the board's data; `undefined` until the first snapshot arrives.
 * `select` must return a slice or a value from the store. Build derived objects with `useMemo`.
 */
export function useBoardData<T>(select: (data: BoardData) => T): T | undefined {
  return useStore(dataStore, (state) => (state.data ? select(state.data) : undefined));
}
