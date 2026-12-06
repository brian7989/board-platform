export type BoardErrorCode = "NOT_FOUND" | "INVALID" | "CONFLICT" | "UNAVAILABLE" | "FAILED";

/** The messages for refusals that carry no detail. Used by the SDK and board-server alike. */
export const genericMessages = {
  INVALID: "The request was not valid.",
  UNAVAILABLE: "The board didn't respond. Try again.",
  FAILED: "Action failed.",
} as const satisfies Partial<Record<BoardErrorCode, string>>;

/** An error whose message is safe to show to the user. */
export class BoardError extends Error {
  constructor(
    public readonly code: BoardErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "BoardError";
  }
}
