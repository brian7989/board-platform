// -----------------------------------------------------------------------------
// Main contract — what widgets read and what actions they can call
// -----------------------------------------------------------------------------

/** Live fleet snapshot pushed from the Overmind host into every widget. */
export type OvermindData = Readonly<{
  locations: Locations;
  robots: Readonly<Record<Id, Robot>>;
  jobs: Readonly<Record<Id, Job>>;
  requestors: Readonly<Record<Id, Requestor>>;
}>;

/** Mutations a widget can ask the Overmind host to run. */
export type OvermindActions = {
  createJob(job: NewJob): Promise<Id>;
  cancelJob(jobId: Id): Promise<void>;
  pauseRobot(robotId: Id): Promise<void>;
  resumeRobot(robotId: Id): Promise<void>;
};

// -----------------------------------------------------------------------------
// Domain models
// -----------------------------------------------------------------------------

export type Id = string;
export type Vec2 = Readonly<{ x: number; y: number }>;

export type WaypointKind = "station" | "charger" | "junction";
export type Waypoint = Readonly<{ id: Id; name: string; position: Vec2; kind: WaypointKind }>;
export type Edge = Readonly<{ id: Id; from: Id; to: Id }>;
export type Locations = Readonly<{ waypoints: Readonly<Record<Id, Waypoint>>; edges: Readonly<Record<Id, Edge>> }>;

export type RobotStatus = "idle" | "moving" | "charging" | "paused";
export type Pose = Readonly<{ position: Vec2; heading: number }>;
export type Robot = Readonly<{ id: Id; name: string; status: RobotStatus; battery: number; pose: Pose; jobId?: Id }>;

export type JobStatus = "queued" | "assigned" | "pickingUp" | "delivering" | "done" | "cancelled";
export type Job = Readonly<{ id: Id; requestorId: Id; from: Id; to: Id; robotId?: Id; status: JobStatus; createdAt: number }>;
export type NewJob = Readonly<{ requestorId: Id; from: Id; to: Id }>;

export type RequestorKind = "station" | "operator";
export type Requestor = Readonly<{ id: Id; name: string; kind: RequestorKind }>;

// -----------------------------------------------------------------------------
// Internal iframe RPC contract (Penpal)
// -----------------------------------------------------------------------------

/** Methods a widget iframe exposes to the host window. */
export type WidgetApi = { update(data: OvermindData): void };
