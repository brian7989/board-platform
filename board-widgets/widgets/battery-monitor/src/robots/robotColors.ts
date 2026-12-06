import type { RobotStatus } from "@your-org/board-sdk/contract";

export const robotStatusColors: Record<RobotStatus, string> = {
  idle: "#6b7280",
  moving: "#2563eb",
  charging: "#16a34a",
  paused: "#d97706",
};
