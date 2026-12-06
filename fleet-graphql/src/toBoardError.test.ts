import { BoardError, genericMessages } from "@your-org/board-sdk/contract";
import { describe, expect, it } from "vitest";
import { toBoardError } from "./toBoardError";

describe("toBoardError", () => {
  it("keeps the server's code and message", () => {
    const error = toBoardError([{ message: "No such job", extensions: { code: "NOT_FOUND" } }]);
    expect(error).toBeInstanceOf(BoardError);
    expect(error.code).toBe("NOT_FOUND");
    expect(error.message).toBe("No such job");
  });

  it("treats an unknown server code as FAILED with the generic message", () => {
    const error = toBoardError([{ message: "stack trace here", extensions: { code: "WEIRD" } }]);
    expect(error.code).toBe("FAILED");
    expect(error.message).toBe(genericMessages.FAILED);
  });

  it("treats a socket close as UNAVAILABLE", () => {
    const error = toBoardError({ code: 1006, reason: "" });
    expect(error.code).toBe("UNAVAILABLE");
    expect(error.message).toBe(genericMessages.UNAVAILABLE);
  });

  it("treats anything else as FAILED", () => {
    expect(toBoardError(new Error("boom")).code).toBe("FAILED");
  });
});
