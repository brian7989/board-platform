// Everything the board shares with widgets, and everything widgets may ask for.
// Widgets are published independently: from 1.0.0 on, only ADD to these types.
import type { Floor, Id } from "../domains/floor/types.js";
import type { Job, NewJob, Requestor } from "../domains/jobs/types.js";
import type { Pose, Robot } from "../domains/robots/types.js";

export * from "./errors.js";
export * from "./patches.js";
export type * from "../domains/floor/types.js";
export type * from "../domains/jobs/types.js";
export type * from "../domains/robots/types.js";

/**
 * The board's data. `floor` is one value; every other key is a collection keyed by id.
 * An item keeps the same object reference until it changes, so widgets can compare by reference.
 */
export type BoardData = Readonly<{
  floor: Floor;
  robots: Readonly<Record<Id, Robot>>;
  /** Keyed by robot id. Changes many times a second; read it only where you draw positions. */
  poses: Readonly<Record<Id, Pose>>;
  jobs: Readonly<Record<Id, Job>>;
  requestors: Readonly<Record<Id, Requestor>>;
}>;

/** Changes to one collection: items added or changed, and ids removed. */
export type CollectionPatch<T> = Readonly<{ set?: Readonly<Record<Id, T>>; removed?: readonly Id[] }>;

/** What changed since the last update. Only the items that changed travel. */
export type BoardPatch = Readonly<{
  floor?: Floor;
  robots?: CollectionPatch<Robot>;
  poses?: CollectionPatch<Pose>;
  jobs?: CollectionPatch<Job>;
  requestors?: CollectionPatch<Requestor>;
}>;

/** What widgets may ask the board to do. Each rejects with a BoardError if the board refuses. */
export type Actions = {
  jobs: {
    /** Resolves to the new job's id. */
    create(job: NewJob): Promise<Id>;
    cancel(jobId: Id): Promise<void>;
  };
  robots: {
    pause(robotId: Id): Promise<void>;
    resume(robotId: Id): Promise<void>;
  };
};

/** What the board exposes to a widget. `getSnapshot` returns every slice. */
export type BoardApi = Actions & { getSnapshot(): BoardData | undefined };

/** What a widget exposes to the board. `update` receives only what changed. */
export type WidgetApi = { update(patch: BoardPatch): void };
