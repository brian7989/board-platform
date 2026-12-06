import type { z } from "zod";
import { BoardError, genericMessages, type BoardErrorCode } from "../../contract/index.js";

/** The checked form of an action group: same names and results, arguments arrive as `unknown`. */
export type Checked<T> = {
  [K in keyof T]: T[K] extends (...args: never[]) => Promise<infer R> ? (...args: unknown[]) => Promise<R> : never;
};

// Plain objects, not Errors: nothing but the code and a safe message crosses to the widget.
const refusal = (code: BoardErrorCode, message: string) => ({ code, message });

/** Validates a widget's arguments with `schema`, runs the action, and rejects with a plain `{ code, message }`. */
export function checked<A extends unknown[], R>(schema: z.ZodType<A>, run: (...args: A) => Promise<R>) {
  return async (...args: unknown[]): Promise<R> => {
    const parsed = schema.safeParse(args);
    if (!parsed.success) throw refusal("INVALID", genericMessages.INVALID);
    try {
      return await run(...parsed.data);
    } catch (e) {
      if (e instanceof BoardError) throw refusal(e.code, e.message);
      throw refusal("FAILED", genericMessages.FAILED);
    }
  };
}
