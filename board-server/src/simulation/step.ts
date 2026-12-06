import { spawnDemand } from "../domains/jobs/demand.js";
import { assignJobs } from "../domains/jobs/dispatch.js";
import { updateBatteries } from "../domains/robots/battery.js";
import { moveRobots } from "../domains/robots/movement.js";
import type { Rng } from "./random.js";
import type { SimState } from "./state.js";

/**
 * One tick of `dt` seconds: demand, move, battery, dispatch. A job that dispatch assigns shows as
 * "assigned" for one tick before its robot drives off. Unchanged slices keep their reference.
 */
export function step(state: SimState, dt: number, rng: Rng): SimState {
  let next = spawnDemand(state, dt, rng);
  next = moveRobots(next, dt);
  next = updateBatteries(next, dt);
  next = assignJobs(next);
  return { ...next, time: next.time + dt * 1000 };
}
