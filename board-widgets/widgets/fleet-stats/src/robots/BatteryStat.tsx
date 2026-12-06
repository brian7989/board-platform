import { useBoardData } from "@your-org/board-sdk/widget";
import { useMemo } from "react";
import { formatPercent } from "../lib/formatPercent";
import { StatCard } from "../stats/StatCard";

function colorFor(fraction: number): string {
  if (fraction < 0.2) return "red";
  if (fraction < 0.5) return "yellow";
  return "green";
}

export function BatteryStat() {
  const robots = useBoardData((data) => data.robots);
  const summary = useMemo(() => {
    const list = Object.values(robots ?? {});
    if (list.length === 0) return undefined;
    const average = list.reduce((sum, r) => sum + r.battery, 0) / list.length;
    const lowest = list.reduce((a, b) => (b.battery < a.battery ? b : a));
    return { average, lowest };
  }, [robots]);

  if (!summary) return <StatCard title="Average battery" value="–" />;
  return (
    <StatCard
      title="Average battery"
      value={formatPercent(summary.average)}
      subtext={`Lowest: ${summary.lowest.name} (${formatPercent(summary.lowest.battery)})`}
      ring={{ fraction: summary.average, color: colorFor(summary.average) }}
    />
  );
}
