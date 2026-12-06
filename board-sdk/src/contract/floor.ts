export type Id = string;

/** A point on the floor plane, in meters. */
export type Vec2 = Readonly<{ x: number; y: number }>;

export type WaypointKind = "station" | "charger" | "junction";

export type Waypoint = Readonly<{ id: Id; name: string; position: Vec2; kind: WaypointKind }>;

/** A path between two waypoints, traversable in both directions. */
export type Edge = Readonly<{ id: Id; from: Id; to: Id }>;

export type Floor = Readonly<{
  size: Readonly<{ width: number; depth: number }>;
  waypoints: Readonly<Record<Id, Waypoint>>;
  edges: Readonly<Record<Id, Edge>>;
}>;
