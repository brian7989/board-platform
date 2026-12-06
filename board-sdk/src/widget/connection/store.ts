import { createStore } from "zustand/vanilla";
import { applyPatch, type BoardData, type BoardPatch } from "../../contract/index.js";

/** The widget's copy of the board's data. `undefined` until the first snapshot arrives. */
export const dataStore = createStore<{ data: BoardData | undefined }>(() => ({ data: undefined }));

export function setSnapshot(data: BoardData): void {
  dataStore.setState({ data });
}

/** Applies a patch; untouched collections and items keep their reference. */
export function applyBoardPatch(patch: BoardPatch): void {
  const { data } = dataStore.getState();
  if (data) dataStore.setState({ data: applyPatch(data, patch) });
}

export function hasSnapshot(): boolean {
  return dataStore.getState().data !== undefined;
}
