import type { JobStatus } from "@your-org/board-sdk/contract";

export const jobStatusColors: Record<JobStatus, string> = {
  queued: "gray",
  assigned: "blue",
  pickingUp: "cyan",
  delivering: "indigo",
  done: "green",
  cancelled: "red",
};
