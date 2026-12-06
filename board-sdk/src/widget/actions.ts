import type { Actions } from "../contract/index.js";
import { jobs } from "../domains/jobs/widget.js";
import { robots } from "../domains/robots/widget.js";
import { call } from "./connection/call.js";

/** Typed `Actions`, so a missing action fails the type check. */
export const actions: Actions = { jobs: jobs(call), robots: robots(call) };
