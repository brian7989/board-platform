import { useBoardData } from "@your-org/board-sdk/widget";
import { useMemo } from "react";
import { toScene } from "../lib/coords";
import { waypointColors } from "./waypointColors";

export function Waypoints() {
  const size = useBoardData((data) => data.floor.size);
  const waypoints = useBoardData((data) => data.floor.waypoints);
  const list = useMemo(() => Object.values(waypoints ?? {}), [waypoints]);
  if (!size) return null;

  return (
    <>
      {list.map((waypoint) => {
        const radius = waypoint.kind === "junction" ? 0.2 : 0.4;
        return (
          <mesh key={waypoint.id} position={toScene(waypoint.position, size)}>
            <cylinderGeometry args={[radius, radius, 0.1, 24]} />
            <meshStandardMaterial color={waypointColors[waypoint.kind]} />
          </mesh>
        );
      })}
    </>
  );
}
