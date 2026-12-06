import { BoardError, genericMessages, type Actions, type BoardErrorCode } from "@your-org/board-sdk/contract";
import { schemas } from "@your-org/board-sdk/schemas";
import type { ClientMessage, ServerMessage } from "@your-org/board-sdk/fleet";
import type { SimFleet } from "../fleet/createSimFleet.js";

type Handler = (fleet: SimFleet, raw: unknown[]) => Promise<unknown>;

// One line per action. A missing action fails the type check.
const handlers: { [D in keyof Actions]: { [A in keyof Actions[D]]: Handler } } = {
  jobs: {
    create: (fleet, raw) => fleet.actions.jobs.create(...schemas.jobs.create.parse(raw)),
    cancel: (fleet, raw) => fleet.actions.jobs.cancel(...schemas.jobs.cancel.parse(raw)),
  },
  robots: {
    pause: (fleet, raw) => fleet.actions.robots.pause(...schemas.robots.pause.parse(raw)),
    resume: (fleet, raw) => fleet.actions.robots.resume(...schemas.robots.resume.parse(raw)),
  },
};

const fail = (callId: number, code: BoardErrorCode, message: string): ServerMessage => ({
  type: "error",
  callId,
  code,
  message,
});

const isValidationError = (error: unknown) => error instanceof Error && "issues" in error;

function findHandler(domain: string, action: string): Handler | undefined {
  if (!Object.hasOwn(handlers, domain)) return undefined;
  const actions: Record<string, Handler> = handlers[domain as keyof Actions];
  return Object.hasOwn(actions, action) ? actions[action] : undefined;
}

/** Validates the arguments, runs the action, and answers with a result or a safe error. */
export async function handleCall(fleet: SimFleet, call: ClientMessage): Promise<ServerMessage> {
  const handler = findHandler(call.domain, call.action);
  if (!handler) return fail(call.callId, "INVALID", "Unknown action.");
  try {
    return { type: "result", callId: call.callId, value: await handler(fleet, call.args) };
  } catch (error) {
    if (error instanceof BoardError) return fail(call.callId, error.code, error.message);
    if (isValidationError(error)) return fail(call.callId, "INVALID", genericMessages.INVALID);
    return fail(call.callId, "FAILED", genericMessages.FAILED);
  }
}
