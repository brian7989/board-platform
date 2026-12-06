// GraphQL answers → the board's own types (board-sdk/contract).
// Fields with the same name and shape are copied by spreading; only the differences are written out.
import type { BoardData, BoardPatch, JobStatus, Pose, RequestorKind, RobotStatus, WaypointKind } from "@your-org/board-sdk/contract";
import type * as Gql from "./generated/graphql";

// GraphQL enums are SHOUTING_CASE, the contract's are camelCase. A value added to the schema
// fails the type check until it is listed here.
const waypointKinds: Record<Gql.WaypointKind, WaypointKind> = { STATION: "station", CHARGER: "charger", JUNCTION: "junction" };
const requestorKinds: Record<Gql.RequestorKind, RequestorKind> = { STATION: "station", OPERATOR: "operator" };
const robotStatuses: Record<Gql.RobotStatus, RobotStatus> = { IDLE: "idle", MOVING: "moving", CHARGING: "charging", PAUSED: "paused" };
const jobStatuses: Record<Gql.JobStatus, JobStatus> = {
  QUEUED: "queued",
  ASSIGNED: "assigned",
  PICKING_UP: "pickingUp",
  DELIVERING: "delivering",
  DONE: "done",
  CANCELLED: "cancelled",
};

const byId = <T extends { id: string }>(items: readonly T[]) => Object.fromEntries(items.map((item) => [item.id, item]));

// GraphQL sends null where the contract leaves the field out.
const toRobot = (robot: Gql.RobotFieldsFragment) => ({ ...robot, status: robotStatuses[robot.status], jobId: robot.jobId ?? undefined });
const toJob = (job: Gql.JobFieldsFragment) => ({ ...job, status: jobStatuses[job.status], robotId: job.robotId ?? undefined });
const toPoses = (poses: readonly Gql.PoseFieldsFragment[]): Record<string, Pose> =>
  Object.fromEntries(poses.map(({ robotId, position, heading }) => [robotId, { position, heading }]));

export function toBoardData({ floor, robots, poses, jobs, requestors }: Gql.SnapshotQuery): BoardData {
  return {
    floor: {
      size: { width: floor.width, depth: floor.depth },
      waypoints: byId(floor.waypoints.map((waypoint) => ({ ...waypoint, kind: waypointKinds[waypoint.kind] }))),
      edges: byId(floor.edges),
    },
    robots: byId(robots.map(toRobot)),
    poses: toPoses(poses),
    jobs: byId(jobs.map(toJob)),
    requestors: byId(requestors.map((requestor) => ({ ...requestor, kind: requestorKinds[requestor.kind] }))),
  };
}

/** A delta as a patch. Parts with nothing in them are left out. */
export function toBoardPatch({ robots, poses, jobs, removedJobIds }: Gql.FleetChangedSubscription["fleetChanged"]): BoardPatch {
  return {
    ...(robots.length > 0 && { robots: { set: byId(robots.map(toRobot)) } }),
    ...(poses.length > 0 && { poses: { set: toPoses(poses) } }),
    ...((jobs.length > 0 || removedJobIds.length > 0) && {
      jobs: {
        ...(jobs.length > 0 && { set: byId(jobs.map(toJob)) }),
        ...(removedJobIds.length > 0 && { removed: removedJobIds }),
      },
    }),
  };
}
