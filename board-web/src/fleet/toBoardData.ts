// Turns GraphQL answers into the board's own types (board-sdk/contract).
// Every field is copied by hand, so a schema change shows up here as a type error.
import type {
  BoardData,
  BoardPatch,
  Edge,
  Floor,
  Job,
  JobStatus,
  Pose,
  Requestor,
  RequestorKind,
  Robot,
  RobotStatus,
  Waypoint,
  WaypointKind,
} from "@your-org/board-sdk/contract";
import type * as Gql from "./gql/graphql";

// GraphQL enums are SHOUTING_CASE, the contract's are camelCase. Typed as Record<…>,
// so a value added to the schema fails the type check until it is listed here.
const waypointKinds: Record<Gql.WaypointKind, WaypointKind> = {
  STATION: "station",
  CHARGER: "charger",
  JUNCTION: "junction",
};

const robotStatuses: Record<Gql.RobotStatus, RobotStatus> = {
  IDLE: "idle",
  MOVING: "moving",
  CHARGING: "charging",
  PAUSED: "paused",
};

const requestorKinds: Record<Gql.RequestorKind, RequestorKind> = {
  STATION: "station",
  OPERATOR: "operator",
};

const jobStatuses: Record<Gql.JobStatus, JobStatus> = {
  QUEUED: "queued",
  ASSIGNED: "assigned",
  PICKING_UP: "pickingUp",
  DELIVERING: "delivering",
  DONE: "done",
  CANCELLED: "cancelled",
};

// The shapes the two documents return (see documents.ts).
type SnapshotResult = Gql.SnapshotQuery;
type DeltaResult = Gql.FleetChangedSubscription["fleetChanged"];
type GqlWaypoint = SnapshotResult["floor"]["waypoints"][number];
type GqlEdge = SnapshotResult["floor"]["edges"][number];
type GqlRobot = SnapshotResult["robots"][number];
type GqlPose = SnapshotResult["poses"][number];
type GqlJob = SnapshotResult["jobs"][number];
type GqlRequestor = SnapshotResult["requestors"][number];

/** Items as a record keyed by id. */
function byId<T extends { id: string }>(items: readonly T[]): Record<string, T> {
  return Object.fromEntries(items.map((item) => [item.id, item]));
}

function toWaypoint(waypoint: GqlWaypoint): Waypoint {
  return {
    id: waypoint.id,
    name: waypoint.name,
    position: { x: waypoint.position.x, y: waypoint.position.y },
    kind: waypointKinds[waypoint.kind],
  };
}

function toEdge(edge: GqlEdge): Edge {
  return { id: edge.id, from: edge.from, to: edge.to };
}

function toFloor(floor: SnapshotResult["floor"]): Floor {
  return {
    size: { width: floor.width, depth: floor.depth },
    waypoints: byId(floor.waypoints.map(toWaypoint)),
    edges: byId(floor.edges.map(toEdge)),
  };
}

// The contract leaves optional values out; GraphQL sends null. Hence the spreads below.
function toRobot(robot: GqlRobot): Robot {
  return {
    id: robot.id,
    name: robot.name,
    status: robotStatuses[robot.status],
    battery: robot.battery,
    ...(robot.jobId !== null && { jobId: robot.jobId }),
  };
}

function toPose(pose: GqlPose): Pose {
  return { position: { x: pose.position.x, y: pose.position.y }, heading: pose.heading };
}

function toJob(job: GqlJob): Job {
  return {
    id: job.id,
    requestorId: job.requestorId,
    from: job.from,
    to: job.to,
    ...(job.robotId !== null && { robotId: job.robotId }),
    status: jobStatuses[job.status],
    createdAt: job.createdAt,
  };
}

function toRequestor(requestor: GqlRequestor): Requestor {
  return { id: requestor.id, name: requestor.name, kind: requestorKinds[requestor.kind] };
}

/** Poses are keyed by robot id, the contract's way of saying which robot a pose belongs to. */
function posesByRobotId(poses: readonly GqlPose[]): Record<string, Pose> {
  return Object.fromEntries(poses.map((pose) => [pose.robotId, toPose(pose)]));
}

export function toBoardData(snapshot: SnapshotResult): BoardData {
  return {
    floor: toFloor(snapshot.floor),
    robots: byId(snapshot.robots.map(toRobot)),
    poses: posesByRobotId(snapshot.poses),
    jobs: byId(snapshot.jobs.map(toJob)),
    requestors: byId(snapshot.requestors.map(toRequestor)),
  };
}

/** A delta as a patch. Empty parts are left out, so nothing is "changed" when nothing changed. */
export function toBoardPatch(delta: DeltaResult): BoardPatch {
  const hasRobots = delta.robots.length > 0;
  const hasPoses = delta.poses.length > 0;
  const hasJobs = delta.jobs.length > 0 || delta.removedJobIds.length > 0;
  return {
    ...(hasRobots && { robots: { set: byId(delta.robots.map(toRobot)) } }),
    ...(hasPoses && { poses: { set: posesByRobotId(delta.poses) } }),
    ...(hasJobs && {
      jobs: {
        ...(delta.jobs.length > 0 && { set: byId(delta.jobs.map(toJob)) }),
        ...(delta.removedJobIds.length > 0 && { removed: delta.removedJobIds }),
      },
    }),
  };
}
