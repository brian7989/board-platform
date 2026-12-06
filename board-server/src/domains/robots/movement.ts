import type { Floor, Job, RobotStatus } from "@your-org/board-sdk/contract";
import { distance } from "../../lib/vec2.js";
import { mapRecord } from "../../lib/records.js";
import type { SimRobot, SimState } from "../../simulation/state.js";
import { shortestPath } from "../floor/routing.js";

export const SPEED_METERS_PER_SECOND = 1.2;

type Moved = { robot: SimRobot; job: Job | undefined };

const routeBetween = (floor: Floor, from: string, to: string) => (shortestPath(floor, from, to) ?? []).slice(1);

/** Moves every robot along its route and advances its job. */
export function moveRobots(state: SimState, dt: number): SimState {
  let jobs = state.jobs;
  const robots = mapRecord(state.robots, (robot) => {
    const job = robot.jobId ? state.jobs[robot.jobId] : undefined;
    const moved = moveRobot(state.floor, robot, job, dt);
    if (moved.job && moved.job !== job) jobs = { ...jobs, [moved.job.id]: moved.job };
    return moved.robot;
  });
  return robots === state.robots && jobs === state.jobs ? state : { ...state, robots, jobs };
}

function moveRobot(floor: Floor, start: SimRobot, startJob: Job | undefined, dt: number): Moved {
  let robot = start;
  let job = startJob;

  // An assigned robot sets off: to the pickup, or straight to the drop-off if it is already there.
  if (robot.status === "idle" && job?.status === "assigned") {
    if (robot.route.length === 0) {
      job = { ...job, status: "delivering" };
      robot = { ...robot, status: "moving", route: routeBetween(floor, robot.waypointId, job.to) };
    } else {
      job = { ...job, status: "pickingUp" };
      robot = { ...robot, status: "moving" };
    }
  }
  if (robot.status !== "moving") return { robot, job };

  let budget = SPEED_METERS_PER_SECOND * dt;
  let { position, heading, waypointId, route } = robot;
  let status: RobotStatus = robot.status;
  let driven = 0;
  let jobId = robot.jobId;

  while (budget > 0 && route.length > 0) {
    const target = floor.waypoints[route[0]!]!.position;
    const remaining = distance(position, target);
    heading = Math.atan2(target.y - position.y, target.x - position.x);
    if (budget < remaining) {
      const t = budget / remaining;
      position = { x: position.x + (target.x - position.x) * t, y: position.y + (target.y - position.y) * t };
      driven += budget;
      budget = 0;
      break;
    }

    // Arrived at the next waypoint.
    position = target;
    waypointId = route[0]!;
    route = route.slice(1);
    budget -= remaining;
    driven += remaining;
    if (route.length > 0) continue;

    if (job?.status === "pickingUp") {
      job = { ...job, status: "delivering" };
      route = routeBetween(floor, waypointId, job.to);
    } else {
      if (job?.status === "delivering") job = { ...job, status: "done" };
      status = "idle";
      jobId = undefined;
    }
  }

  const { jobId: _old, ...withoutJob } = robot;
  robot = { ...withoutJob, ...(jobId ? { jobId } : {}), status, position, heading, waypointId, route, drivenMeters: driven };
  return { robot, job };
}
