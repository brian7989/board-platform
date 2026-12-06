import type { Actions } from "../../contract/index.js";
import type { Call } from "../../fleet/connection/calls.js";

export const robots = (call: Call): Actions["robots"] => ({
  pause: (robotId) => call<void>("robots", "pause", [robotId]),
  resume: (robotId) => call<void>("robots", "resume", [robotId]),
});
