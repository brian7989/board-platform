// Edit this file to try your widget with different data. The preview reads nothing else.
import type { BoardData, Edge, Id, Job, Pose, Requestor, Robot, Waypoint, WaypointKind } from "@your-org/board-sdk/contract";

// A 4 x 3 grid of waypoints: stations on the top row, junctions in the middle,
// two chargers and two more stations on the bottom row.
const kinds: WaypointKind[] = [
  "station", "station", "station", "station",
  "junction", "junction", "junction", "junction",
  "charger", "station", "station", "charger",
];
const waypoints: Record<Id, Waypoint> = {};
kinds.forEach((kind, i) => {
  const id = `wp-${i + 1}`;
  const name = kind === "station" ? `Station ${kinds.slice(0, i + 1).filter((k) => k === "station").length}` : kind === "charger" ? `Charger ${i === 8 ? 1 : 2}` : `Junction ${i - 3}`;
  waypoints[id] = { id, name, kind, position: { x: 3 + (i % 4) * 8, y: 3 + Math.floor(i / 4) * 7 } };
});

// Neighbours on the grid: 3 x 3 horizontal + 4 x 2 vertical = 17 edges.
const edges: Record<Id, Edge> = {};
const connect = (a: number, b: number) => {
  const id = `edge-${Object.keys(edges).length + 1}`;
  edges[id] = { id, from: `wp-${a}`, to: `wp-${b}` };
};
for (let i = 1; i <= 12; i++) {
  if (i % 4 !== 0) connect(i, i + 1);
  if (i <= 8) connect(i, i + 4);
}

const robot = (n: number, status: Robot["status"], battery: number, jobId?: Id): Robot =>
  ({ id: `robot-${n}`, name: `AMR ${n}`, status, battery, ...(jobId ? { jobId } : {}) });

const robots: Record<Id, Robot> = Object.fromEntries([
  robot(1, "moving", 0.82, "job-3"),
  robot(2, "idle", 0.95),
  robot(3, "charging", 0.18),
  robot(4, "moving", 0.47, "job-4"),
  robot(5, "paused", 0.64, "job-5"),
].map((r) => [r.id, r]));

const pose = (x: number, y: number, heading: number): Pose => ({ position: { x, y }, heading });
const poses: Record<Id, Pose> = {
  "robot-1": pose(7, 3, 0),
  "robot-2": pose(11, 10, Math.PI / 2),
  "robot-3": pose(3, 17, Math.PI),
  "robot-4": pose(19, 6.5, -Math.PI / 2),
  "robot-5": pose(27, 13, Math.PI),
};

const requestors: Record<Id, Requestor> = Object.fromEntries(([
  { id: "req-1", name: "Station 1", kind: "station" },
  { id: "req-2", name: "Station 2", kind: "station" },
  { id: "req-3", name: "Station 3", kind: "station" },
  { id: "req-4", name: "Operator", kind: "operator" },
] satisfies Requestor[]).map((r) => [r.id, r]));

const now = Date.now();
const job = (n: number, status: Job["status"], requestorId: Id, from: Id, to: Id, minutesAgo: number, robotId?: Id): Job =>
  ({ id: `job-${n}`, status, requestorId, from, to, createdAt: now - minutesAgo * 60_000, ...(robotId ? { robotId } : {}) });

const jobs: Record<Id, Job> = Object.fromEntries([
  job(1, "done", "req-1", "wp-1", "wp-3", 30, "robot-2"),
  job(2, "done", "req-2", "wp-2", "wp-10", 22, "robot-1"),
  job(3, "delivering", "req-3", "wp-3", "wp-11", 8, "robot-1"),
  job(4, "pickingUp", "req-1", "wp-4", "wp-2", 5, "robot-4"),
  job(5, "delivering", "req-4", "wp-10", "wp-1", 4, "robot-5"),
  job(6, "queued", "req-2", "wp-11", "wp-4", 1),
].map((j) => [j.id, j]));

export const sampleData: BoardData = {
  floor: { size: { width: 30, depth: 20 }, waypoints, edges },
  robots,
  poses,
  jobs,
  requestors,
};
