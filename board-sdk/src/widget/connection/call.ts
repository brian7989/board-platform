import { CallOptions, type RemoteProxy } from "penpal";
import type { BoardApi } from "../../contract/index.js";
import { getBoard } from "./connectBoard.js";
import { toBoardError } from "./toBoardError.js";

/** Pass as the last argument of every board call: gives up after 5 seconds. */
export const options = new CallOptions({ timeout: 5000 });

export type Call = typeof call;

/** Runs one board call and turns any failure into a BoardError. */
export async function call<T>(run: (board: RemoteProxy<BoardApi>) => Promise<T>): Promise<T> {
  try {
    return await run(await getBoard());
  } catch (e) {
    throw toBoardError(e);
  }
}
