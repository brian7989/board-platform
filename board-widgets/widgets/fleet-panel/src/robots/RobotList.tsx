import { useBoardData } from "@your-org/board-sdk/widget";
import { useMemo } from "react";
import { RobotRow } from "./RobotRow";

export function RobotList() {
  const robots = useBoardData((data) => data.robots);
  const ids = useMemo(() => Object.keys(robots ?? {}), [robots]);
  return (
    <ul aria-label="Robots">
      {ids.map((id) => <RobotRow key={id} robotId={id} />)}
    </ul>
  );
}
