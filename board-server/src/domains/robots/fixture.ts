import type { Floor, Id } from "@your-org/board-sdk/contract";
import type { SimRobot } from "../../simulation/state.js";

const starts: { at: Id; battery: number }[] = [
  { at: "wp-2", battery: 0.95 },
  { at: "wp-3", battery: 0.8 },
  { at: "wp-5", battery: 0.72 },
  { at: "wp-8", battery: 1 },
  { at: "wp-10", battery: 0.64 },
];

/** 5 idle robots at different waypoints, 60 to 100% charged. */
export function createRobots(floor: Floor): Record<Id, SimRobot> {
  const robots: Record<Id, SimRobot> = {};
  starts.forEach(({ at, battery }, index) => {
    const id = `robot-${index + 1}`;
    robots[id] = {
      id,
      name: `AMR ${index + 1}`,
      status: "idle",
      position: floor.waypoints[at]!.position,
      heading: 0,
      battery,
      waypointId: at,
      route: [],
      drivenMeters: 0,
    };
  });
  return robots;
}
