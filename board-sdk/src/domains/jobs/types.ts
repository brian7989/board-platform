import type { Id } from "../floor/types.js";

export type RequestorKind = "station" | "operator";

/** Who asked for a job. */
export type Requestor = Readonly<{ id: Id; name: string; kind: RequestorKind }>;

export type JobStatus = "queued" | "assigned" | "pickingUp" | "delivering" | "done" | "cancelled";

/** Move something from one waypoint to another. */
export type Job = Readonly<{
  id: Id;
  requestorId: Id;
  from: Id;
  to: Id;
  robotId?: Id;
  status: JobStatus;
  /** Milliseconds since the epoch. */
  createdAt: number;
}>;

/** What a widget sends to create a job. */
export type NewJob = Readonly<{ requestorId: Id; from: Id; to: Id }>;
