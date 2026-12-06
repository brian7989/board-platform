export type EventKind =
  | "connected"
  | "jobCreated"
  | "jobAssigned"
  | "jobPickingUp"
  | "jobDelivering"
  | "jobDone"
  | "jobCancelled"
  | "robotPaused"
  | "robotResumed"
  | "robotCharging"
  | "robotCharged";

/** What a diff produces: no id or time yet, the hook adds those. */
export type FeedEvent = { kind: EventKind; text: string };

/** An event as shown in the feed. `at` is milliseconds since the epoch. */
export type ActivityEvent = FeedEvent & { id: number; at: number };
