import { BoardError, type Id } from "@your-org/board-sdk/contract";
import type { SimRobot, SimState } from "../../simulation/state.js";

function findRobot(state: SimState, robotId: Id): SimRobot {
  const robot = state.robots[robotId];
  if (!robot) throw new BoardError("NOT_FOUND", "Robot not found.");
  return robot;
}

/** Stops the robot in place; it keeps its job. Refuses with NOT_FOUND or CONFLICT. */
export function pauseRobot(state: SimState, robotId: Id): SimState {
  const robot = findRobot(state, robotId);
  if (robot.status === "paused") throw new BoardError("CONFLICT", "Robot is already paused.");
  const paused: SimRobot = { ...robot, status: "paused", pausedStatus: robot.status };
  return { ...state, robots: { ...state.robots, [robotId]: paused } };
}

/** Continues what the robot was doing. Refuses with NOT_FOUND or CONFLICT. */
export function resumeRobot(state: SimState, robotId: Id): SimState {
  const robot = findRobot(state, robotId);
  if (robot.status !== "paused") throw new BoardError("CONFLICT", "Robot is not paused.");
  const { pausedStatus, ...rest } = robot;
  const resumed: SimRobot = { ...rest, status: pausedStatus ?? "idle" };
  return { ...state, robots: { ...state.robots, [robotId]: resumed } };
}
