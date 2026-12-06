import { initTRPC, type TRPC_ERROR_CODE_KEY, TRPCError } from "@trpc/server";
import { CortexError, type CortexErrorCode, genericMessages } from "../domain/errors.js";
import type { Services } from "../services/index.js";

export type Context = {
  services: Services;
};

const CORTEX_TO_TRPC_CODE: Record<CortexErrorCode, TRPC_ERROR_CODE_KEY> = {
  NOT_FOUND: "NOT_FOUND",
  INVALID: "BAD_REQUEST",
  CONFLICT: "CONFLICT",
  UNAVAILABLE: "SERVICE_UNAVAILABLE",
  FAILED: "INTERNAL_SERVER_ERROR",
};

const t = initTRPC.context<Context>().create({
  // The same router also runs in the browser for the GitHub Pages demo (see browser.ts).
  allowOutsideOfServer: true,
  errorFormatter({ shape, error }) {
    if (error.code === "INTERNAL_SERVER_ERROR") {
      console.error("unexpected error in tRPC procedure", error.cause ?? error);
    }

    const message =
      error.cause instanceof CortexError
        ? error.cause.message
        : error.code === "BAD_REQUEST"
          ? genericMessages.INVALID
          : genericMessages.FAILED;

    return {
      ...shape,
      message,
      data: {
        ...shape.data,
        stack: undefined,
      },
    };
  },
});

const mapCortexErrors = t.middleware(async ({ next }) => {
  const result = await next();

  if (!result.ok && result.error.cause instanceof CortexError) {
    const { code, message } = result.error.cause;
    throw new TRPCError({ code: CORTEX_TO_TRPC_CODE[code], message, cause: result.error.cause });
  }

  return result;
});

export const router = t.router;
export const publicProcedure = t.procedure.use(mapCortexErrors);
