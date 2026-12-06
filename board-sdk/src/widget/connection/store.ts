import { createStore } from "zustand/vanilla";
import type { BoardData } from "../../contract/index.js";

/** The widget's copy of the board's data. `undefined` until the first snapshot arrives. */
export const dataStore = createStore<{ data: BoardData | undefined }>(() => ({ data: undefined }));

export function setSnapshot(data: BoardData): void {
  dataStore.setState({ data });
}

/** Merges changed slices into a new top-level object; untouched slices keep their reference. */
export function applyPatch(patch: Partial<BoardData>): void {
  const { data } = dataStore.getState();
  if (data) dataStore.setState({ data: { ...data, ...patch } });
}

export function hasSnapshot(): boolean {
  return dataStore.getState().data !== undefined;
}
