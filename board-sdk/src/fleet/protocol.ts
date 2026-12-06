// Messages between connectFleet() and board-server, over one WebSocket.
import type { BoardData, BoardErrorCode } from "../contract/index.js";

export type ServerMessage =
  | Readonly<{ type: "snapshot"; data: BoardData }>
  | Readonly<{ type: "patch"; patch: Partial<BoardData> }>
  | Readonly<{ type: "result"; callId: number; value: unknown }>
  | Readonly<{ type: "error"; callId: number; code: BoardErrorCode; message: string }>;

export type ClientMessage = Readonly<{
  type: "call";
  callId: number;
  domain: string;
  action: string;
  args: unknown[];
}>;
