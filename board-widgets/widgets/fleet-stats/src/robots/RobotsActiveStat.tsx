import { useBoardData } from "@your-org/board-sdk/widget";
import { useMemo } from "react";
import { StatCard } from "../stats/StatCard";

export function RobotsActiveStat() {
  const robots = useBoardData((data) => data.robots);
  const { moving, total } = useMemo(() => {
    const list = Object.values(robots ?? {});
    return { moving: list.filter((r) => r.status === "moving").length, total: list.length };
  }, [robots]);
  return (
    <StatCard
      title="Robots active"
      value={`${moving} / ${total}`}
      subtext="moving"
      ring={{ fraction: total ? moving / total : 0, color: "indigo" }}
    />
  );
}
