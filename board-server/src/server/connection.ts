import type { WebSocket } from "ws";
import type { ClientMessage, ServerMessage } from "@your-org/board-sdk/fleet";
import type { SimFleet } from "../fleet/createSimFleet.js";
import { changedSlices } from "./changedSlices.js";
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
  const send = (message: ServerMessage) => {
    if (socket.readyState === socket.OPEN) socket.send(JSON.stringify(message));
  };

  let sent = fleet.getSnapshot();
  send({ type: "snapshot", data: sent });

  const unsubscribe = fleet.subscribe(() => {
    const latest = fleet.getSnapshot();
    const patch = changedSlices(sent, latest);
    sent = latest;
    if (Object.keys(patch).length > 0) send({ type: "patch", patch });
  });

  socket.on("message", async (raw) => {
    const call = parseCall(raw.toString());
    if (call) send(await handleCall(fleet, call));
  });
  socket.on("close", unsubscribe);
}
