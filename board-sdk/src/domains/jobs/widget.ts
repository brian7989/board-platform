import type { Actions } from "../../contract/index.js";
import { options, type Call } from "../../widget/connection/call.js";

export const jobs = (call: Call): Actions["jobs"] => ({
  create: (job) => call((board) => board.jobs.create(job, options)),
  cancel: (jobId) => call((board) => board.jobs.cancel(jobId, options)),
});
