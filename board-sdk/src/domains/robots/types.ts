import type { Id, Vec2 } from "../floor/types.js";

export type RobotStatus = "idle" | "moving" | "charging" | "paused";

/** Where a robot is and which way it faces. Heading is radians, counterclockwise from +x. */
export type Pose = Readonly<{ position: Vec2; heading: number }>;

export type Robot = Readonly<{
  id: Id;
  name: string;
  status: RobotStatus;
  pose: Pose;
  /** 0 (empty) to 1 (full). */
  battery: number;
  jobId?: Id;
}>;
