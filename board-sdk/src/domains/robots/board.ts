import type { Actions } from "../../contract/index.js";
import { checked, type Checked } from "../../board/connection/checked.js";
import { schemas } from "../../schemas/index.js";

export const robots = (get: () => Actions): Checked<Actions["robots"]> => ({
  pause: checked(schemas.robots.pause, (robotId) => get().robots.pause(robotId)),
  resume: checked(schemas.robots.resume, (robotId) => get().robots.resume(robotId)),
});
