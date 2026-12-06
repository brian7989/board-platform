import type { Actions } from "../../contract/index.js";
import { checked, type Checked } from "../../board/connection/checked.js";
import { schemas } from "../../schemas/index.js";

export const jobs = (get: () => Actions): Checked<Actions["jobs"]> => ({
  create: checked(schemas.jobs.create, (job) => get().jobs.create(job)),
  cancel: checked(schemas.jobs.cancel, (jobId) => get().jobs.cancel(jobId)),
});
