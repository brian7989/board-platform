import { useBoardData } from "@your-org/board-sdk/widget";
import { useMemo } from "react";
import { StatCard } from "../stats/StatCard";

export function JobsDoneStat() {
  const jobs = useBoardData((data) => data.jobs);
  const { done, cancelled } = useMemo(() => {
    const list = Object.values(jobs ?? {});
    return {
      done: list.filter((j) => j.status === "done").length,
      cancelled: list.filter((j) => j.status === "cancelled").length,
    };
  }, [jobs]);
  return <StatCard title="Jobs done" value={done} subtext={`${cancelled} cancelled`} />;
}
