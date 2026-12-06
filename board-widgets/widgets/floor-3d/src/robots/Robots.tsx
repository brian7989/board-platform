import { useBoardData } from "@your-org/board-sdk/widget";
import { useMemo } from "react";
import { Robot } from "./Robot";

export function Robots() {
  const robots = useBoardData((data) => data.robots);
  const ids = useMemo(() => Object.keys(robots ?? {}), [robots]);

  return (
    <>
      {ids.map((id) => (
        <Robot key={id} id={id} />
      ))}
    </>
  );
}
