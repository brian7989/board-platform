import { BoardError, genericMessages, type BoardErrorCode } from "@your-org/board-sdk/contract";

const codes: readonly BoardErrorCode[] = ["NOT_FOUND", "INVALID", "CONFLICT", "UNAVAILABLE", "FAILED"];

/** Turns whatever a failed request threw into a BoardError whose message is safe to show. */
export function toBoardError(error: unknown): BoardError {
  if (error instanceof BoardError) return error;
  // A GraphQL answer carries a list of errors; the first one is enough.
  const first = (Array.isArray(error) ? error[0] : error) as { message?: string; extensions?: { code?: unknown } } | undefined;
  const code = codes.find((known) => known === first?.extensions?.code);
  if (code) return new BoardError(code, first?.message ?? genericMessages.FAILED);
  // Socket trouble (refused, closed, timed out) rather than an answer from the server.
  const isSocketProblem = first instanceof Event || (typeof first === "object" && first !== null && "code" in first && "reason" in first);
  return new BoardError(isSocketProblem ? "UNAVAILABLE" : "FAILED", genericMessages[isSocketProblem ? "UNAVAILABLE" : "FAILED"]);
}
