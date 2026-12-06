import type { Rng } from "../../simulation/random.js";
import type { SimState } from "../../simulation/state.js";
import { createJob } from "./actions.js";

const AVERAGE_SECONDS_BETWEEN_JOBS = 4;

/** On average every 4 s, a random station requestor asks for a job between two different stations. */
export function spawnDemand(state: SimState, dt: number, rng: Rng): SimState {
  if (!state.demand || rng() >= dt / AVERAGE_SECONDS_BETWEEN_JOBS) return state;

  const requestors = Object.values(state.requestors).filter((requestor) => requestor.kind === "station");
  const stations = Object.values(state.floor.waypoints).filter((waypoint) => waypoint.kind === "station");
  const requestor = requestors[Math.floor(rng() * requestors.length)]!;
  const from = stations[Math.floor(rng() * stations.length)]!;
  const others = stations.filter((station) => station.id !== from.id);
  const to = others[Math.floor(rng() * others.length)]!;

  return createJob(state, { requestorId: requestor.id, from: from.id, to: to.id }).state;
}
