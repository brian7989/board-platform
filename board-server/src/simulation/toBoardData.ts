import type { BoardData, Floor, Job, Requestor, Robot } from "@your-org/board-sdk/contract";
import type { SimRobot, SimState } from "./state.js";

// One BoardData slice per internal slice: the same internal object gives the same slice object.
const cache = new WeakMap<object, unknown>();
function memoized<S extends object, T>(source: S, build: (source: S) => T): T {
  if (!cache.has(source)) cache.set(source, build(source));
  return cache.get(source) as T;
}

const copyFloor = (floor: Floor): Floor => ({
  size: { width: floor.size.width, depth: floor.size.depth },
  waypoints: Object.fromEntries(
    Object.values(floor.waypoints).map((w) => [w.id, { id: w.id, name: w.name, position: { x: w.position.x, y: w.position.y }, kind: w.kind }]),
  ),
  edges: Object.fromEntries(Object.values(floor.edges).map((e) => [e.id, { id: e.id, from: e.from, to: e.to }])),
});

const copyRobot = (r: SimRobot): Robot => ({
  id: r.id,
  name: r.name,
  status: r.status,
  pose: { position: { x: r.position.x, y: r.position.y }, heading: r.heading },
  battery: r.battery,
  ...(r.jobId ? { jobId: r.jobId } : {}),
});

const copyJob = (j: Job): Job => ({
  id: j.id,
  requestorId: j.requestorId,
  from: j.from,
  to: j.to,
  ...(j.robotId ? { robotId: j.robotId } : {}),
  status: j.status,
  createdAt: j.createdAt,
});

const copyRequestor = (r: Requestor): Requestor => ({ id: r.id, name: r.name, kind: r.kind });

const copyEach = <T extends { id: string }, U>(record: Readonly<Record<string, T>>, copy: (item: T) => U) =>
  Object.fromEntries(Object.values(record).map((item) => [item.id, copy(item)]));

/** Copies the contract's fields out of the simulation state; internal fields never leave. */
export function toBoardData(state: SimState): BoardData {
  return {
    floor: memoized(state.floor, copyFloor),
    robots: memoized(state.robots, (robots) => copyEach(robots, copyRobot)),
    jobs: memoized(state.jobs, (jobs) => copyEach(jobs, copyJob)),
    requestors: memoized(state.requestors, (requestors) => copyEach(requestors, copyRequestor)),
  };
}
