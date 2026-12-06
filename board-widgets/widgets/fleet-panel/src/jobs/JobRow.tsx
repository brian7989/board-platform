import { actions, useBoardAction, useBoardData } from "@your-org/board-sdk/widget";
import { isActive, jobStatusLabels } from "./jobLabels";

export function JobRow({ jobId }: { jobId: string }) {
  const job = useBoardData((data) => data.jobs[jobId]);
  const requestor = useBoardData((data) => data.requestors[job?.requestorId ?? ""]);
  const robot = useBoardData((data) => data.robots[job?.robotId ?? ""]);
  const cancel = useBoardAction(actions.jobs.cancel);
  if (!job) return null;

  return (
    <li aria-label={`Job ${job.id}`}>
      {jobStatusLabels[job.status]}, requested by {requestor?.name ?? "unknown"}
      {robot && <>, robot {robot.name}</>}{" "}
      {isActive(job.status) && (
        <button disabled={cancel.pending} onClick={() => cancel.run(jobId)}>Cancel</button>
      )}
      {cancel.error && <p role="alert">{cancel.error}</p>}
    </li>
  );
}
