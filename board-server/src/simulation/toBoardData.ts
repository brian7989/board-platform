import type { BoardData, Floor, Id, Job, Pose, Requestor, Robot } from "@your-org/board-sdk/contract";
import type { SimRobot, SimState } from "./state.js";

// The floor never changes, so one copy per internal floor object is enough.
const floorCache = new WeakMap<Floor, Floor>();
function copyFloor(floor: Floor): Floor {
  let copy = floorCache.get(floor);
  if (!copy) {
    copy = {
      size: { width: floor.size.width, depth: floor.size.depth },
      waypoints: Object.fromEntries(
        Object.values(floor.waypoints).map((w) => [w.id, { id: w.id, name: w.name, position: { x: w.position.x, y: w.position.y }, kind: w.kind }]),
      ),
      edges: Object.fromEntries(Object.values(floor.edges).map((e) => [e.id, { id: e.id, from: e.from, to: e.to }])),
    };
    floorCache.set(floor, copy);
  }
  return copy;
}

/** Battery travels in whole percent steps, so a driving robot changes about once a second. */
const roundBattery = (battery: number) => Math.round(battery * 100) / 100;

const copyRobot = (r: SimRobot): Robot => ({
  id: r.id,
  name: r.name,
  status: r.status,
  battery: roundBattery(r.battery),
  ...(r.jobId ? { jobId: r.jobId } : {}),
});
const copyPose = (r: SimRobot): Pose => ({ position: { x: r.position.x, y: r.position.y }, heading: r.heading });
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

const sameRobot = (a: Robot, b: Robot) =>
  a.id === b.id && a.name === b.name && a.status === b.status && a.battery === b.battery && a.jobId === b.jobId;
const samePose = (a: Pose, b: Pose) =>
  a.heading === b.heading && a.position.x === b.position.x && a.position.y === b.position.y;
const sameJob = (a: Job, b: Job) =>
  a.id === b.id &&
  a.requestorId === b.requestorId &&
  a.from === b.from &&
  a.to === b.to &&
  a.robotId === b.robotId &&
  a.status === b.status &&
  a.createdAt === b.createdAt;
const sameRequestor = (a: Requestor, b: Requestor) => a.id === b.id && a.name === b.name && a.kind === b.kind;

/**
 * Builds a collection from internal items, reusing the item from `prev` when it is equal.
 * Returns `prev` itself when no item changed, was added or was removed.
 */
function collection<S, T>(
  source: Readonly<Record<Id, S>>,
  prev: Readonly<Record<Id, T>> | undefined,
  copy: (item: S) => T,
  same: (a: T, b: T) => boolean,
): Readonly<Record<Id, T>> {
  const next: Record<Id, T> = {};
  let changed = !prev;
  let count = 0;
  for (const id in source) {
    const fresh = copy(source[id]!);
    const old = prev?.[id];
    if (old !== undefined && same(old, fresh)) next[id] = old;
    else {
      next[id] = fresh;
      changed = true;
    }
    count++;
  }
  if (!changed && prev && Object.keys(prev).length !== count) changed = true;
  return changed ? next : prev!;
}

/**
 * Copies the contract's fields out of the simulation state; internal fields never leave.
 * Pass the previous result as `prev`: every item (and collection) that did not change in its
 * contract fields keeps its reference, even if the internal object behind it changed.
 */
export function toBoardData(state: SimState, prev?: BoardData): BoardData {
  const floor = copyFloor(state.floor);
  const robots = collection(state.robots, prev?.robots, copyRobot, sameRobot);
  const poses = collection(state.robots, prev?.poses, copyPose, samePose);
  const jobs = collection(state.jobs, prev?.jobs, copyJob, sameJob);
  const requestors = collection(state.requestors, prev?.requestors, copyRequestor, sameRequestor);
  if (prev && prev.floor === floor && prev.robots === robots && prev.poses === poses && prev.jobs === jobs && prev.requestors === requestors) {
    return prev;
  }
  return { floor, robots, poses, jobs, requestors };
}
