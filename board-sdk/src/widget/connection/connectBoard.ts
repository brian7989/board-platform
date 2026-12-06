import { connect, WindowMessenger, type RemoteProxy } from "penpal";
import { BoardError, genericMessages, type BoardApi, type BoardPatch } from "../../contract/index.js";
import { applyBoardPatch, hasSnapshot, setSnapshot } from "./store.js";

let board: Promise<RemoteProxy<BoardApi>> | undefined;

/** The connection to the board. Rejects with UNAVAILABLE if `connectBoard` was never called. */
export function getBoard(): Promise<RemoteProxy<BoardApi>> {
  return board ?? Promise.reject(new BoardError("UNAVAILABLE", genericMessages.UNAVAILABLE));
}

async function loadSnapshot(): Promise<void> {
  try {
    const data = await (await getBoard()).getSnapshot();
    if (data) setSnapshot(data);
  } catch {
    // The widget stays in its loading state; a later patch triggers another attempt.
  }
}

function update(patch: BoardPatch): void {
  // A patch can't be applied to nothing: ask for a fresh snapshot instead of dropping it.
  if (hasSnapshot()) applyBoardPatch(patch);
  else void loadSnapshot();
}

/** Connects to the parent window (the board) and loads the first snapshot. */
export function connectBoard(boardOrigins: string[]): void {
  const messenger = new WindowMessenger({ remoteWindow: window.parent, allowedOrigins: boardOrigins });
  board = connect<BoardApi>({ messenger, methods: { update } }).promise;
  void loadSnapshot();
}
