import type { Actions } from "../../contract/index.js";
import { call, options } from "../../widget/connection/call.js";

export const robots: Actions["robots"] = {
  pause: (robotId) => call((board) => board.robots.pause(robotId, options)),
  resume: (robotId) => call((board) => board.robots.resume(robotId, options)),
};
