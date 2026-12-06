import { BoardError, genericMessages, type BoardErrorCode } from "@your-org/board-sdk/contract";

const codesFromServer: readonly BoardErrorCode[] = ["NOT_FOUND", "INVALID", "CONFLICT", "UNAVAILABLE", "FAILED"];

/** The `extensions.code` of the first GraphQL error, if the server sent one we know. */
function serverCode(error: unknown): BoardErrorCode | undefined {
  const first = Array.isArray(error) ? error[0] : error;
  const code = (first as { extensions?: { code?: unknown } } | undefined)?.extensions?.code;
  return codesFromServer.find((known) => known === code);
}

function serverMessage(error: unknown): string {
  const first = Array.isArray(error) ? error[0] : error;
  return (first as { message?: string } | undefined)?.message ?? genericMessages.FAILED;
}

/** Socket trouble (closed, refused, timed out) rather than an answer from the server. */
function isConnectionProblem(error: unknown): boolean {
  if (error instanceof Event) return true; // the browser's WebSocket error and close events
  return typeof error === "object" && error !== null && "code" in error && "reason" in error; // a close event
}

/** Turns whatever a failed request threw into a BoardError whose message is safe to show. */
export function toBoardError(error: unknown): BoardError {
  if (error instanceof BoardError) return error;
  const code = serverCode(error);
  if (code) return new BoardError(code, serverMessage(error));
  if (isConnectionProblem(error)) return new BoardError("UNAVAILABLE", genericMessages.UNAVAILABLE);
  return new BoardError("FAILED", genericMessages.FAILED);
}
