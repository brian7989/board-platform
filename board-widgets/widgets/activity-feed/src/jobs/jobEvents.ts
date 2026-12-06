import type { BoardData, Job, JobStatus } from "@your-org/board-sdk/contract";
import type { EventKind, FeedEvent } from "../events/types";

type Jobs = BoardData["jobs"];
type Robots = BoardData["robots"];

const statusKinds: Record<Exclude<JobStatus, "queued">, EventKind> = {
  assigned: "jobAssigned",
  pickingUp: "jobPickingUp",
  delivering: "jobDelivering",
  done: "jobDone",
  cancelled: "jobCancelled",
};

function statusText(job: Job, status: Exclude<JobStatus, "queued">, robots: Robots): string {
  const robot = (job.robotId && robots[job.robotId]?.name) || "a robot";
  switch (status) {
    case "assigned": return `Job ${job.id} assigned to ${robot}`;
    case "pickingUp": return `${robot} is picking up job ${job.id}`;
    case "delivering": return `${robot} is delivering job ${job.id}`;
    case "done": return `Job ${job.id} done`;
    case "cancelled": return `Job ${job.id} cancelled`;
  }
}

/** Events for what changed between two job slices. */
export function jobEvents(prev: Jobs, next: Jobs, robots: Robots): FeedEvent[] {
  const events: FeedEvent[] = [];
  for (const job of Object.values(next)) {
    const before = prev[job.id];
    if (!before) {
      events.push({ kind: "jobCreated", text: `Job ${job.id} queued` });
      if (job.status === "queued") continue;
    } else if (before.status === job.status) continue;
    if (job.status !== "queued") {
      events.push({ kind: statusKinds[job.status], text: statusText(job, job.status, robots) });
    }
  }
  return events;
}
