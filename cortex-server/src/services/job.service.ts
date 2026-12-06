import type { Id, Job, NewJob, Requestor } from "@brian7989/cortex-widget-sdk/types";
import type { FleetRepository } from "../repositories/fleet.repository.js";

export type JobService = {
  listJobs(): Readonly<Record<Id, Job>>;
  listRequestors(): Readonly<Record<Id, Requestor>>;
  createJob(job: NewJob): Promise<Id>;
  cancelJob(jobId: Id): Promise<void>;
};

export function createJobService(fleetRepo: FleetRepository): JobService {
  return {
    listJobs: () => fleetRepo.getSnapshot().jobs,
    listRequestors: () => fleetRepo.getSnapshot().requestors,
    createJob: (job) => fleetRepo.createJob(job),
    cancelJob: (jobId) => fleetRepo.cancelJob(jobId),
  };
}
