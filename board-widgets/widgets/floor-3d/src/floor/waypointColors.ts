import type { Waypoint } from "@your-org/board-sdk/widget";

export const waypointColors: Record<Waypoint["kind"], string> = {
  station: "#2563eb",
  charger: "#16a34a",
  junction: "#6b7280",
};
