import type { Id, Vec2 } from "../floor/types.js";

export type RobotStatus = "idle" | "moving" | "charging" | "paused";

/**
 * Where a robot is and which way it faces. Heading is radians, counterclockwise from +x.
 * Poses change many times a second, so they travel in their own `poses` collection, keyed by robot id.
 */
export type Pose = Readonly<{ position: Vec2; heading: number }>;

export type Robot = Readonly<{
  id: Id;
  name: string;
  status: RobotStatus;
  /** 0 (empty) to 1 (full), in whole percent steps, so it changes about once a second at most. */
  battery: number;
  jobId?: Id;
}>;
