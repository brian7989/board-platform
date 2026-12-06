import type { Floor, Id } from "@your-org/board-sdk/contract";
import { mapRecord } from "../../lib/records.js";
import type { SimRobot, SimState } from "../../simulation/state.js";
import { routeLength, shortestPath } from "../floor/routing.js";

const DRAIN_PER_METER = 0.005;
const CHARGE_PER_SECOND = 0.05;
const LOW_BATTERY = 0.2;

function nearestChargerRoute(floor: Floor, from: Id): Id[] | undefined {
  let best: Id[] | undefined;
  for (const waypoint of Object.values(floor.waypoints)) {
    if (waypoint.kind !== "charger") continue;
    const path = shortestPath(floor, from, waypoint.id);
    if (path && (!best || routeLength(floor, path) < routeLength(floor, best))) best = path;
  }
  return best;
}

function updateBattery(floor: Floor, robot: SimRobot, dt: number): SimRobot {
  if (robot.drivenMeters > 0) {
    const battery = Math.max(0, robot.battery - robot.drivenMeters * DRAIN_PER_METER);
    return { ...robot, battery, drivenMeters: 0 };
  }

  if (robot.status === "charging") {
    const battery = Math.min(1, robot.battery + CHARGE_PER_SECOND * dt);
    return battery >= 1 ? { ...robot, battery, status: "idle" } : { ...robot, battery };
  }

  // A free robot that is running low goes to the nearest charger.
  if (robot.status === "idle" && robot.jobId === undefined && robot.battery < LOW_BATTERY) {
    const path = nearestChargerRoute(floor, robot.waypointId);
    if (!path) return robot;
    if (path.length === 1) return { ...robot, status: "charging" };
    return { ...robot, status: "moving", route: path.slice(1) };
  }
  return robot;
}

/** Drains driven distance, charges robots at a charger, and sends low robots to charge. */
export function updateBatteries(state: SimState, dt: number): SimState {
  const robots = mapRecord(state.robots, (robot) => updateBattery(state.floor, robot, dt));
  return robots === state.robots ? state : { ...state, robots };
}
