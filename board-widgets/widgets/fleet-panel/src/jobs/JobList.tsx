import { useBoardData } from "@your-org/board-sdk/widget";
import { useMemo } from "react";
import { JobRow } from "./JobRow";

export function JobList() {
  const jobs = useBoardData((data) => data.jobs);
  const newestFirst = useMemo(
    () => Object.values(jobs ?? {}).sort((a, b) => b.createdAt - a.createdAt).map((job) => job.id),
    [jobs],
  );
  return (
    <ul aria-label="Jobs">
      {newestFirst.map((id) => <JobRow key={id} jobId={id} />)}
    </ul>
  );
}
