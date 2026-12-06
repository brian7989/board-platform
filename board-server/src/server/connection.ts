import type { WebSocket } from "ws";
import type { ClientMessage, ServerMessage } from "@your-org/board-sdk/fleet";
import type { SimFleet } from "../fleet/createSimFleet.js";
import { handleCall } from "./handleCall.js";

function parseCall(text: string): ClientMessage | undefined {
  try {
    const message = JSON.parse(text);
    const valid =
      message?.type === "call" &&
      typeof message.callId === "number" &&
      typeof message.domain === "string" &&
      typeof message.action === "string" &&
      Array.isArray(message.args);
    return valid ? message : undefined;
  } catch {
    return undefined;
  }
}

/** Sends the snapshot, then a patch after each change, and answers calls until the socket closes. */
export function handleConnection(socket: WebSocket, fleet: SimFleet): void {
  const sendText = (text: string) => {
    if (socket.readyState === socket.OPEN) socket.send(text);
  };
  const send = (message: ServerMessage) => sendText(JSON.stringify(message));

  let sent = fleet.getSnapshot();
  send({ type: "snapshot", data: sent });

  const unsubscribe = fleet.subscribe(() => {
    const latest = fleet.getSnapshot();
    const message = fleet.getPatchMessage(sent, latest);
    sent = latest;
    if (message) sendText(message);
  });

  socket.on("message", async (raw) => {
    const call = parseCall(raw.toString());
    if (call) send(await handleCall(fleet, call));
  });
  socket.on("close", unsubscribe);
}
