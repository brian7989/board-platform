// Everything the board shares with widgets, and everything widgets may ask for.
// Widgets are published independently: after 0.3.0, only ADD to these types.
import type { Floor, Id } from "../domains/floor/types.js";
import type { Job, NewJob, Requestor } from "../domains/jobs/types.js";
import type { Robot } from "../domains/robots/types.js";

export * from "./errors.js";
export type * from "../domains/floor/types.js";
export type * from "../domains/jobs/types.js";
export type * from "../domains/robots/types.js";

/** The board's data. Each key is a slice, sent to widgets only when it changes. */
export type BoardData = Readonly<{
  floor: Floor;
  robots: Readonly<Record<Id, Robot>>;
  jobs: Readonly<Record<Id, Job>>;
  requestors: Readonly<Record<Id, Requestor>>;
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

/** What a widget exposes to the board. `update` receives only the slices that changed. */
export type WidgetApi = { update(patch: Partial<BoardData>): void };
