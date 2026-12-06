import type { Floor, Id } from "@your-org/board-sdk/contract";
import type { SimRobot, SimState } from "../../simulation/state.js";
import { routeLength, shortestPath } from "../floor/routing.js";

const MIN_BATTERY = 0.3;

function nearestIdleRobot(floor: Floor, robots: SimRobot[], pickup: Id): SimRobot | undefined {
  let best: SimRobot | undefined;
  let bestLength = Infinity;
  for (const robot of robots) {
    if (robot.status !== "idle" || robot.jobId !== undefined || robot.battery < MIN_BATTERY) continue;
    const path = shortestPath(floor, robot.waypointId, pickup);
    if (!path) continue;
    const length = routeLength(floor, path);
    if (length < bestLength) {
      best = robot;
      bestLength = length;
    }
  }
  return best;
}

/** Gives each queued job (oldest first) the nearest idle robot with at least 30% battery. */
export function assignJobs(state: SimState): SimState {
  let robots = state.robots;
  let jobs = state.jobs;

  for (const job of Object.values(state.jobs)) {
    if (job.status !== "queued") continue;
    const robot = nearestIdleRobot(state.floor, Object.values(robots), job.from);
    if (!robot) continue;

    const route = shortestPath(state.floor, robot.waypointId, job.from) ?? [];
    robots = { ...robots, [robot.id]: { ...robot, jobId: job.id, route: route.slice(1) } };
    jobs = { ...jobs, [job.id]: { ...job, status: "assigned", robotId: robot.id } };
  }

  return jobs === state.jobs ? state : { ...state, robots, jobs };
}
