import type { RobotStatus } from "@your-org/board-sdk/contract";

export const robotStatusLabels: Record<RobotStatus, string> = {
  idle: "Idle",
  moving: "Moving",
  charging: "Charging",
  paused: "Paused",
};
