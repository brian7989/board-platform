import type { Actions, Id } from "../../contract/index.js";
import type { Call } from "../../fleet/connection/calls.js";

export const jobs = (call: Call): Actions["jobs"] => ({
  create: (job) => call<Id>("jobs", "create", [job]),
  cancel: (jobId) => call<void>("jobs", "cancel", [jobId]),
});
