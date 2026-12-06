import type { Actions } from "../contract/index.js";
import { jobs } from "../domains/jobs/fleet.js";
import { robots } from "../domains/robots/fleet.js";
import type { Call } from "./connection/calls.js";

/** Typed `Actions`, so a missing action fails the type check. */
export const fleetActions = (call: Call): Actions => ({ jobs: jobs(call), robots: robots(call) });
