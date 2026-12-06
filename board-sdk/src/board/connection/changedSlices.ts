import type { BoardData } from "../../contract/index.js";

/** The slices of `next` whose reference differs from `prev`; every slice when `prev` is undefined. */
export function changedSlices(prev: BoardData | undefined, next: BoardData): Partial<BoardData> {
  const changed = Object.entries(next).filter(([key, slice]) => prev?.[key as keyof BoardData] !== slice);
  return Object.fromEntries(changed) as Partial<BoardData>;
}
