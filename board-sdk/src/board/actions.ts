import type { Actions } from "../contract/index.js";
import type { Checked } from "./connection/checked.js";
import { jobs } from "../domains/jobs/board.js";
import { robots } from "../domains/robots/board.js";

/**
 * The widget-facing methods. `get` returns the board's current actions, so they are read
 * at call time. Typed so a missing action fails the type check.
 */
export const checkedActions = (get: () => Actions): { [D in keyof Actions]: Checked<Actions[D]> } => ({
  jobs: jobs(get),
  robots: robots(get),
});
