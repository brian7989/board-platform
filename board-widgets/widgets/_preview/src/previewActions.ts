// A small in-memory store for the preview: the sample data plus actions that change it.
// It has the shape useSyncExternalStore wants (subscribe + getSnapshot).
import { BoardError, type Actions, type BoardData, type Id, type NewJob } from "@your-org/board-sdk/contract";
import { sampleData } from "./sampleData";

export type PreviewStore = { getSnapshot(): BoardData; subscribe(listener: () => void): () => void; actions: Actions };

export function createPreviewStore(initial: BoardData = sampleData): PreviewStore {
  let data = initial;
  let nextJob = Object.keys(initial.jobs).length + 1;
  const listeners = new Set<() => void>();
  const set = (next: BoardData) => {
    data = next;
    listeners.forEach((listener) => listener());
  };

  function createJob({ requestorId, from, to }: NewJob): Id {
    if (from === to) throw new BoardError("INVALID", "Pick two different waypoints.");
    if (!data.requestors[requestorId]) throw new BoardError("NOT_FOUND", `Unknown requestor ${requestorId}.`);
    if (!data.floor.waypoints[from] || !data.floor.waypoints[to]) throw new BoardError("NOT_FOUND", "Unknown waypoint.");
    const id = `job-${nextJob++}`;
    set({ ...data, jobs: { ...data.jobs, [id]: { id, requestorId, from, to, status: "queued", createdAt: Date.now() } } });
    return id;
  }

  function cancelJob(jobId: Id) {
    const job = data.jobs[jobId];
    if (!job) throw new BoardError("NOT_FOUND", `Unknown job ${jobId}.`);
    if (job.status === "done" || job.status === "cancelled") throw new BoardError("CONFLICT", "The job is already finished.");
    set({ ...data, jobs: { ...data.jobs, [jobId]: { ...job, status: "cancelled" } } });
  }

  function setPaused(robotId: Id, paused: boolean) {
    const robot = data.robots[robotId];
    if (!robot) throw new BoardError("NOT_FOUND", `Unknown robot ${robotId}.`);
    if ((robot.status === "paused") === paused) throw new BoardError("CONFLICT", paused ? "The robot is already paused." : "The robot is not paused.");
    set({ ...data, robots: { ...data.robots, [robotId]: { ...robot, status: paused ? "paused" : "idle" } } });
  }

  return {
    getSnapshot: () => data,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    actions: {
      jobs: {
        create: async (job) => createJob(job),
        cancel: async (jobId) => cancelJob(jobId),
      },
      robots: {
        pause: async (robotId) => setPaused(robotId, true),
        resume: async (robotId) => setPaused(robotId, false),
      },
    },
  };
}
