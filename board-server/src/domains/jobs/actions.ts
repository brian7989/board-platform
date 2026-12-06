import { BoardError, type Id, type NewJob } from "@your-org/board-sdk/contract";
import { shortestPath } from "../floor/routing.js";
import type { SimState } from "../../simulation/state.js";

/** Adds a queued job. Refuses with NOT_FOUND or INVALID. */
export function createJob(state: SimState, input: NewJob): { state: SimState; id: Id } {
  if (!state.requestors[input.requestorId]) throw new BoardError("NOT_FOUND", "Requestor not found.");
  if (!state.floor.waypoints[input.from] || !state.floor.waypoints[input.to]) {
    throw new BoardError("NOT_FOUND", "Waypoint not found.");
  }
  if (input.from === input.to) throw new BoardError("INVALID", "Pickup and drop-off must differ.");
  if (!shortestPath(state.floor, input.from, input.to)) throw new BoardError("INVALID", "No route between those waypoints.");

  const id = `job-${state.nextJobNumber}`;
  const job = {
    id,
    requestorId: input.requestorId,
    from: input.from,
    to: input.to,
    status: "queued" as const,
    createdAt: state.time,
  };
  return { id, state: { ...state, jobs: { ...state.jobs, [id]: job }, nextJobNumber: state.nextJobNumber + 1 } };
}

/**
 * Cancels a job. Its robot finishes the edge it is on, then idles.
 * Refuses with NOT_FOUND or CONFLICT.
 */
export function cancelJob(state: SimState, jobId: Id): SimState {
  const job = state.jobs[jobId];
  if (!job) throw new BoardError("NOT_FOUND", "Job not found.");
  if (job.status === "done" || job.status === "cancelled") {
    throw new BoardError("CONFLICT", `Job is already ${job.status}.`);
  }

  const jobs = { ...state.jobs, [jobId]: { ...job, status: "cancelled" as const } };
  const robot = job.robotId ? state.robots[job.robotId] : undefined;
  if (!robot) return { ...state, jobs };

  const { jobId: _released, ...rest } = robot;
  // A robot that has not left yet has nothing to finish; a moving one keeps only its current edge.
  const before = robot.status === "paused" ? robot.pausedStatus : robot.status;
  const finished = before === "idle" ? [] : robot.route.slice(0, 1);
  return { ...state, jobs, robots: { ...state.robots, [robot.id]: { ...rest, route: finished } } };
}
