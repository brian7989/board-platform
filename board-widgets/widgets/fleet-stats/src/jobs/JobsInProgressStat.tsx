import { useBoardData } from "@your-org/board-sdk/widget";
import { useMemo } from "react";
import { StatCard } from "../stats/StatCard";

export function JobsInProgressStat() {
  const jobs = useBoardData((data) => data.jobs);
  const { inProgress, queued } = useMemo(() => {
    const list = Object.values(jobs ?? {});
    return {
      inProgress: list.filter((j) => j.status !== "done" && j.status !== "cancelled").length,
      queued: list.filter((j) => j.status === "queued").length,
    };
  }, [jobs]);
  return <StatCard title="Jobs in progress" value={inProgress} subtext={`${queued} queued`} />;
}
