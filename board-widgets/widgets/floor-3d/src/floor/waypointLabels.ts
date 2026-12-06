import type { Waypoint } from "@your-org/board-sdk/widget";

export const waypointLabels: Record<Waypoint["kind"], string> = {
  station: "Station",
  charger: "Charger",
  junction: "Junction",
};
