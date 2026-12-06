// The one place where GraphQL enum names meet the contract's values.
export const enums = {
  WaypointKind: { STATION: "station", CHARGER: "charger", JUNCTION: "junction" },
  RobotStatus: { IDLE: "idle", MOVING: "moving", CHARGING: "charging", PAUSED: "paused" },
  RequestorKind: { STATION: "station", OPERATOR: "operator" },
  JobStatus: {
    QUEUED: "queued",
    ASSIGNED: "assigned",
    PICKING_UP: "pickingUp",
    DELIVERING: "delivering",
    DONE: "done",
    CANCELLED: "cancelled",
  },
} as const;
