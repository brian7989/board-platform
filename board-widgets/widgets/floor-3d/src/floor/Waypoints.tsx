import { useBoardData } from "@your-org/board-sdk/widget";
import { useMemo } from "react";
import { toScene } from "../lib/coords";
import { StationLabel } from "./StationLabel";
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
          <group key={waypoint.id} position={toScene(waypoint.position, size)}>
            <mesh receiveShadow>
              <cylinderGeometry args={[radius, radius, 0.1, 24]} />
              <meshStandardMaterial color={waypointColors[waypoint.kind]} />
            </mesh>
            {waypoint.kind === "station" && <StationLabel text={waypoint.name} />}
          </group>
        );
      })}
    </>
  );
}
