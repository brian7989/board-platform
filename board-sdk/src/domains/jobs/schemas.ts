import { z } from "zod";
import type { Actions } from "../../contract/index.js";
import type { NewJob } from "./types.js";
import { id } from "../../schemas/id.js";

const newJob: z.ZodType<NewJob> = z.strictObject({ requestorId: id, from: id, to: id });

/** Argument lists for each jobs action. Extra arguments are rejected. */
export const jobs = {
  create: z.tuple([newJob]),
  cancel: z.tuple([id]),
} satisfies { [K in keyof Actions["jobs"]]: z.ZodType<Parameters<Actions["jobs"][K]>> };
