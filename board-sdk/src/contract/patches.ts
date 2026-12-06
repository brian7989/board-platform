// Turning two versions of the board's data into a patch, and applying a patch.
// Used by board-server, the fleet client, the board's WidgetFrame and the widget store alike.
import type { Id } from "../domains/floor/types.js";
import type { BoardData, BoardPatch, CollectionPatch } from "./index.js";

type Collection<T> = Readonly<Record<Id, T>>;

/** Items whose reference changed, and ids that disappeared. `undefined` when nothing changed. */
function diffCollection<T>(prev: Collection<T>, next: Collection<T>): CollectionPatch<T> | undefined {
  if (prev === next) return undefined;
  const set: Record<Id, T> = {};
  const removed: Id[] = [];
  for (const id in next) if (next[id] !== prev[id]) set[id] = next[id];
  for (const id in prev) if (!(id in next)) removed.push(id);
  const hasSet = Object.keys(set).length > 0;
  if (!hasSet && removed.length === 0) return undefined;
  return { ...(hasSet ? { set } : {}), ...(removed.length ? { removed } : {}) };
}

/** A new collection with the patch applied. Untouched items keep their reference. */
function applyCollection<T>(current: Collection<T>, patch: CollectionPatch<T> | undefined): Collection<T> {
  if (!patch) return current;
  const next: Record<Id, T> = { ...current, ...patch.set };
  for (const id of patch.removed ?? []) delete next[id];
  return next;
}

/** Everything in `data`, as a patch. */
function fullPatch(data: BoardData): BoardPatch {
  return {
    floor: data.floor,
    robots: { set: data.robots },
    poses: { set: data.poses },
    jobs: { set: data.jobs },
    requestors: { set: data.requestors },
  };
}

/** What changed from `prev` to `next`. Everything, when there is no `prev`. */
export function diffBoardData(prev: BoardData | undefined, next: BoardData): BoardPatch {
  if (!prev) return fullPatch(next);
  const patch = {
    floor: prev.floor === next.floor ? undefined : next.floor,
    robots: diffCollection(prev.robots, next.robots),
    poses: diffCollection(prev.poses, next.poses),
    jobs: diffCollection(prev.jobs, next.jobs),
    requestors: diffCollection(prev.requestors, next.requestors),
  };
  return Object.fromEntries(Object.entries(patch).filter(([, value]) => value !== undefined));
}

/** `data` with `patch` applied. Unchanged collections and items keep their reference. */
export function applyPatch(data: BoardData, patch: BoardPatch): BoardData {
  return {
    floor: patch.floor ?? data.floor,
    robots: applyCollection(data.robots, patch.robots),
    poses: applyCollection(data.poses, patch.poses),
    jobs: applyCollection(data.jobs, patch.jobs),
    requestors: applyCollection(data.requestors, patch.requestors),
  };
}

export function isEmptyPatch(patch: BoardPatch): boolean {
  return Object.keys(patch).length === 0;
}
