import type { NewJob } from "@brian7989/cortex-widget-sdk/types";
import { z } from "zod";
import { CortexError, genericMessages } from "../domain/errors.js";

export const idSchema = z.string().min(1).max(200);
export const newJobSchema: z.ZodType<NewJob> = z.strictObject({
  requestorId: idSchema,
  from: idSchema,
  to: idSchema,
});

export function parseInput<T>(schema: z.ZodType<T>): (raw: unknown) => T {
  return (raw: unknown) => {
    const result = schema.safeParse(raw);
    if (!result.success) {
      throw new CortexError("INVALID", genericMessages.INVALID);
    }
    return result.data;
  };
}
