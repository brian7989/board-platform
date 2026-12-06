import { initTRPC, type TRPC_ERROR_CODE_KEY, TRPCError } from "@trpc/server";
import { genericMessages, OvermindError, type OvermindErrorCode } from "../domain/errors.js";
import type { Services } from "../services/index.js";

export type Context = {
  services: Services;
};

const OVERMIND_TO_TRPC_CODE: Record<OvermindErrorCode, TRPC_ERROR_CODE_KEY> = {
  NOT_FOUND: "NOT_FOUND",
  INVALID: "BAD_REQUEST",
  CONFLICT: "CONFLICT",
  UNAVAILABLE: "SERVICE_UNAVAILABLE",
  FAILED: "INTERNAL_SERVER_ERROR",
};

const t = initTRPC.context<Context>().create({
  errorFormatter({ shape, error }) {
    if (error.code === "INTERNAL_SERVER_ERROR") {
      console.error("unexpected error in tRPC procedure", error.cause ?? error);
    }

    const message =
      error.cause instanceof OvermindError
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

const mapOvermindErrors = t.middleware(async ({ next }) => {
  const result = await next();

  if (!result.ok && result.error.cause instanceof OvermindError) {
    const { code, message } = result.error.cause;
    throw new TRPCError({ code: OVERMIND_TO_TRPC_CODE[code], message, cause: result.error.cause });
  }

  return result;
});

export const router = t.router;
export const publicProcedure = t.procedure.use(mapOvermindErrors);
