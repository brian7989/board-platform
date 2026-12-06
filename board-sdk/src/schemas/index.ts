// Argument schemas for every action, shared by the board side and board-server.
// Widgets never import this entry, so their bundles carry no zod.
import type { Actions } from "../contract/index.js";
import { jobs } from "../domains/jobs/schemas.js";
import { robots } from "../domains/robots/schemas.js";

export const schemas = { jobs, robots } satisfies Record<keyof Actions, unknown>;
