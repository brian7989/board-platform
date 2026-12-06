export type OvermindErrorCode = "NOT_FOUND" | "INVALID" | "CONFLICT" | "UNAVAILABLE" | "FAILED";

export const genericMessages = {
  INVALID: "The request was not valid.",
  UNAVAILABLE: "Overmind didn't respond. Try again.",
  FAILED: "Action failed.",
} as const satisfies Partial<Record<OvermindErrorCode, string>>;

/** A domain error whose message is safe to return to clients. */
export class OvermindError extends Error {
  public readonly code: OvermindErrorCode;

  constructor(code: OvermindErrorCode, message: string) {
    super(message);
    this.name = "OvermindError";
    this.code = code;
  }
}
