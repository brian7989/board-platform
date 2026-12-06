import type { SimState } from "../../simulation/state.js";

export const MAX_FINISHED_JOBS = 200;

/** Keeps at most `max` done or cancelled jobs, dropping the oldest by createdAt. Active jobs stay. */
export function pruneJobs(state: SimState, max = MAX_FINISHED_JOBS): SimState {
  const finished = Object.values(state.jobs).filter((job) => job.status === "done" || job.status === "cancelled");
  if (finished.length <= max) return state;
  finished.sort((a, b) => a.createdAt - b.createdAt);
  const jobs = { ...state.jobs };
  for (const job of finished.slice(0, finished.length - max)) delete jobs[job.id];
  return { ...state, jobs };
}
