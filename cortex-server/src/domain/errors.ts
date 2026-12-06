export type CortexErrorCode = "NOT_FOUND" | "INVALID" | "CONFLICT" | "UNAVAILABLE" | "FAILED";

export const genericMessages = {
  INVALID: "The request was not valid.",
  UNAVAILABLE: "Cortex didn't respond. Try again.",
  FAILED: "Action failed.",
} as const satisfies Partial<Record<CortexErrorCode, string>>;

/** A domain error whose message is safe to return to clients. */
export class CortexError extends Error {
  public readonly code: CortexErrorCode;

  constructor(code: CortexErrorCode, message: string) {
    super(message);
    this.name = "CortexError";
    this.code = code;
  }
}
