import { describe, expect, it } from "vitest";
import { z } from "zod";
import { BoardError } from "../../contract/index.js";
import { checked } from "./checked.js";

const schema = z.tuple([z.string().min(1)]);

describe("checked", () => {
  it("runs the action with valid arguments", async () => {
    await expect(checked(schema, async (id) => `ok ${id}`)("a")).resolves.toBe("ok a");
  });

  it("rejects bad arguments with INVALID", async () => {
    await expect(checked(schema, async (_id: string) => "x")(42)).rejects.toEqual({
      code: "INVALID",
      message: "The request was not valid.",
    });
  });

  it("rejects an extra argument with INVALID", async () => {
    await expect(checked(schema, async (_id: string) => "x")("a", "b")).rejects.toMatchObject({ code: "INVALID" });
  });

  it("passes a BoardError's code and message on as a plain object", async () => {
    const run = checked(schema, async (_id: string) => {
      throw new BoardError("NOT_FOUND", "No such job.");
    });
    const error = await run("a").catch((e) => e);
    expect(error).toStrictEqual({ code: "NOT_FOUND", message: "No such job." });
  });

  it("hides other errors behind FAILED, with no stack", async () => {
    const run = checked(schema, async (_id: string) => {
      throw new Error("db password is hunter2");
    });
    const error = await run("a").catch((e) => e);
    expect(error).toStrictEqual({ code: "FAILED", message: "Action failed." });
  });
});
