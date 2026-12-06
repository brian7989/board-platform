import type { RobotStatus } from "@your-org/board-sdk/widget";

export const statusColors: Record<RobotStatus, string> = {
  idle: "#6b7280",
  moving: "#2563eb",
  charging: "#16a34a",
  paused: "#d97706",
};
