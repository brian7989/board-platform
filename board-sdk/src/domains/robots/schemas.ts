import { z } from "zod";
import type { Actions } from "../../contract/index.js";
import { id } from "../../schemas/id.js";

/** Argument lists for each robots action. Extra arguments are rejected. */
export const robots = {
  pause: z.tuple([id]),
  resume: z.tuple([id]),
} satisfies { [K in keyof Actions["robots"]]: z.ZodType<Parameters<Actions["robots"][K]>> };
