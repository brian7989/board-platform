import type { RobotStatus } from "@your-org/board-sdk/contract";

export const robotStatusColors: Record<RobotStatus, string> = {
  idle: "gray",
  moving: "blue",
  charging: "teal",
  paused: "orange",
};

/** Battery fraction → Progress color. */
export function batteryColor(fraction: number): string {
  if (fraction < 0.2) return "red";
  if (fraction < 0.5) return "yellow";
  return "green";
}
