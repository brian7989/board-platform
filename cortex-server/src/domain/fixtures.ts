import type {
  Edge,
  Id,
  Locations,
  Requestor,
  Robot,
  Waypoint,
  WaypointKind,
} from "@brian7989/cortex-widget-sdk/types";

const COLUMNS = 4;
const ROWS = 3;

const WAYPOINT_KINDS: readonly WaypointKind[] = [
  "station",
  "junction",
  "junction",
  "station",
  "charger",
  "station",
  "station",
  "charger",
  "station",
  "junction",
  "junction",
  "station",
];

const KIND_LABELS: Record<WaypointKind, string> = {
  station: "Station",
  charger: "Charger",
  junction: "Junction",
};

const ROBOT_STARTS: readonly { waypointId: Id; battery: number }[] = [
  { waypointId: "wp-2", battery: 0.95 },
  { waypointId: "wp-3", battery: 0.8 },
  { waypointId: "wp-5", battery: 0.72 },
  { waypointId: "wp-8", battery: 1.0 },
  { waypointId: "wp-10", battery: 0.64 },
];

const waypointId = (row: number, column: number): Id => `wp-${row * COLUMNS + column + 1}`;

/** A 30 x 20 m floor: 12 waypoints (6 stations, 2 chargers, 4 junctions) and 17 grid edges. */
export function createLocations(): Locations {
  const waypoints: Record<Id, Waypoint> = {};
  const counts: Record<WaypointKind, number> = { station: 0, charger: 0, junction: 0 };

  for (let row = 0; row < ROWS; row++) {
    for (let column = 0; column < COLUMNS; column++) {
      const kind = WAYPOINT_KINDS[row * COLUMNS + column];
      if (!kind) {
        continue;
      }
      const id = waypointId(row, column);
      counts[kind] += 1;
      waypoints[id] = {
        id,
        name: `${KIND_LABELS[kind]} ${counts[kind]}`,
        position: { x: 3 + column * 8, y: 4 + row * 6 },
        kind,
      };
    }
  }

  const edges: Record<Id, Edge> = {};
  const connect = (from: Id, to: Id): void => {
    const id = `edge-${from}-${to}`;
    edges[id] = { id, from, to };
  };

  for (let row = 0; row < ROWS; row++) {
    for (let column = 0; column < COLUMNS; column++) {
      if (column + 1 < COLUMNS) {
        connect(waypointId(row, column), waypointId(row, column + 1));
      }
      if (row + 1 < ROWS) {
        connect(waypointId(row, column), waypointId(row + 1, column));
      }
    }
  }

  return { waypoints, edges };
}

/** Four requestors: three stations and one floor operator. */
export function createRequestors(): Record<Id, Requestor> {
  const list: Requestor[] = [
    { id: "req-1", name: "Receiving", kind: "station" },
    { id: "req-2", name: "Packing", kind: "station" },
    { id: "req-3", name: "Shipping", kind: "station" },
    { id: "req-4", name: "Floor operator", kind: "operator" },
  ];
  return Object.fromEntries(list.map((requestor) => [requestor.id, requestor]));
}

/** Five idle robots (AMR 1..AMR 5) positioned at floor waypoints with 64-100% battery. */
export function createRobots(locations: Locations = createLocations()): Record<Id, Robot> {
  const robots: Record<Id, Robot> = {};
  ROBOT_STARTS.forEach(({ waypointId: at, battery }, index) => {
    const id = `robot-${index + 1}`;
    const waypoint = locations.waypoints[at];
    if (!waypoint) {
      throw new Error(`Missing start waypoint: ${at}`);
    }
    robots[id] = {
      id,
      name: `AMR ${index + 1}`,
      status: "idle",
      battery,
      pose: { position: { ...waypoint.position }, heading: 0 },
    };
  });
  return robots;
}
