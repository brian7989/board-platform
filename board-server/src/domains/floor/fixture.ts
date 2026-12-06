import type { Edge, Floor, Waypoint, WaypointKind } from "@your-org/board-sdk/contract";

const COLUMNS = 4;
const ROWS = 3;

// Row by row, top to bottom: 6 stations, 2 chargers, 4 junctions.
const kinds: WaypointKind[] = [
  "station", "junction", "junction", "station",
  "charger", "station", "station", "charger",
  "station", "junction", "junction", "station",
];

export const waypointId = (row: number, column: number) => `wp-${row * COLUMNS + column + 1}`;

/** A 30 x 20 m floor: 12 waypoints on a 4 x 3 grid, joined by its 17 grid edges. */
export function createFloor(): Floor {
  const waypoints: Record<string, Waypoint> = {};
  const counts: Record<WaypointKind, number> = { station: 0, charger: 0, junction: 0 };
  const label = { station: "Station", charger: "Charger", junction: "Junction" };

  for (let row = 0; row < ROWS; row++) {
    for (let column = 0; column < COLUMNS; column++) {
      const kind = kinds[row * COLUMNS + column]!;
      const id = waypointId(row, column);
      counts[kind] += 1;
      waypoints[id] = {
        id,
        name: `${label[kind]} ${counts[kind]}`,
        position: { x: 3 + column * 8, y: 4 + row * 6 },
        kind,
      };
    }
  }

  const edges: Record<string, Edge> = {};
  const connect = (from: string, to: string) => {
    const id = `edge-${from}-${to}`;
    edges[id] = { id, from, to };
  };
  for (let row = 0; row < ROWS; row++) {
    for (let column = 0; column < COLUMNS; column++) {
      if (column + 1 < COLUMNS) connect(waypointId(row, column), waypointId(row, column + 1));
      if (row + 1 < ROWS) connect(waypointId(row, column), waypointId(row + 1, column));
    }
  }

  return { size: { width: 30, depth: 20 }, waypoints, edges };
}
