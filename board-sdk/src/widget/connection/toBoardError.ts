import { PenpalError } from "penpal";
import { BoardError, genericMessages, type BoardErrorCode } from "../../contract/index.js";

const codes: readonly string[] = ["NOT_FOUND", "INVALID", "CONFLICT", "UNAVAILABLE", "FAILED"] satisfies BoardErrorCode[];

function isRefusal(e: unknown): e is { code: BoardErrorCode; message: string } {
  if (typeof e !== "object" || e === null) return false;
  const { code, message } = e as Record<string, unknown>;
  return typeof code === "string" && codes.includes(code) && typeof message === "string";
}

/** A refusal from the board keeps its code and message; a lost connection becomes UNAVAILABLE. */
export function toBoardError(e: unknown): BoardError {
  if (e instanceof BoardError) return e;
  if (e instanceof PenpalError) return new BoardError("UNAVAILABLE", genericMessages.UNAVAILABLE);
  if (isRefusal(e)) return new BoardError(e.code, e.message);
  return new BoardError("FAILED", genericMessages.FAILED);
}
