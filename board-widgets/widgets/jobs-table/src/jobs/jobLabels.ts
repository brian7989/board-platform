import type { JobStatus } from "@your-org/board-sdk/contract";

export const jobStatusLabels: Record<JobStatus, string> = {
  queued: "Queued",
  assigned: "Assigned",
  pickingUp: "Picking up",
  delivering: "Delivering",
  done: "Done",
  cancelled: "Cancelled",
};

export function isActive(status: JobStatus): boolean {
  return status !== "done" && status !== "cancelled";
}
