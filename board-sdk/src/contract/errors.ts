export type BoardErrorCode = "NOT_FOUND" | "INVALID" | "CONFLICT" | "UNAVAILABLE" | "FAILED";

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
