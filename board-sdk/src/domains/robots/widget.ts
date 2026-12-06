import type { Actions } from "../../contract/index.js";
import { options, type Call } from "../../widget/connection/call.js";

export const robots = (call: Call): Actions["robots"] => ({
  pause: (robotId) => call((board) => board.robots.pause(robotId, options)),
  resume: (robotId) => call((board) => board.robots.resume(robotId, options)),
});
