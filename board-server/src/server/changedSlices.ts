import type { BoardData } from "@your-org/board-sdk/contract";

const keys = ["floor", "robots", "jobs", "requestors"] as const satisfies readonly (keyof BoardData)[];

/** The slices whose reference differs between two snapshots. */
export function changedSlices(prev: BoardData, next: BoardData): Partial<BoardData> {
  const patch: Record<string, unknown> = {};
  for (const key of keys) if (prev[key] !== next[key]) patch[key] = next[key];
  return patch as Partial<BoardData>;
}
