import { createInitialState, type SimRobot, type SimState } from "./state.js";

/** A fresh state without demand, for tests. */
export const newState = (): SimState => createInitialState({ demand: false, now: 0 });

/** Replaces fields of one robot. */
export function withRobot(state: SimState, robotId: string, patch: Partial<SimRobot>): SimState {
  return { ...state, robots: { ...state.robots, [robotId]: { ...state.robots[robotId]!, ...patch } } };
}
