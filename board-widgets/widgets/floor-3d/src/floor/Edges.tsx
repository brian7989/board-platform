import { useBoardData } from "@your-org/board-sdk/widget";
import { useMemo } from "react";
import { toScene } from "../lib/coords";

export function Edges() {
  const size = useBoardData((data) => data.floor.size);
  const waypoints = useBoardData((data) => data.floor.waypoints);
  const edges = useBoardData((data) => data.floor.edges);

  const positions = useMemo(() => {
    if (!size || !waypoints || !edges) return new Float32Array(0);
    const points: number[] = [];
    for (const edge of Object.values(edges)) {
      const from = waypoints[edge.from];
      const to = waypoints[edge.to];
      if (!from || !to) continue;
      points.push(...toScene(from.position, size), ...toScene(to.position, size));
    }
    return new Float32Array(points);
  }, [size, waypoints, edges]);

  return (
    <lineSegments key={positions.length}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <lineBasicMaterial color="#9ca3af" />
    </lineSegments>
  );
}
