import { applyPatch, BoardError, isEmptyPatch, type BoardData } from "../../contract/index.js";
import { fleetActions } from "../actions.js";
import type { ClientMessage, ServerMessage } from "../protocol.js";
import { createCalls, unavailable, type Call } from "./calls.js";

export type Fleet = {
  /** The same reference until the data changes. `undefined` before the first snapshot. */
  getSnapshot(): BoardData | undefined;
  subscribe(listener: () => void): () => void;
  actions: ReturnType<typeof fleetActions>;
  /** Stops reconnecting and closes the socket. */
  close(): void;
};

/** Connects to board-server over a WebSocket and reconnects (with a fresh snapshot) after 1 second. */
export function connectFleet(url: string): Fleet {
  let data: BoardData | undefined;
  let socket: WebSocket | undefined;
  let retry: ReturnType<typeof setTimeout> | undefined;
  let closed = false;
  const listeners = new Set<() => void>();
  const calls = createCalls();

  function setData(next: BoardData) {
    data = next;
    listeners.forEach((listener) => listener());
  }

  function handle(message: ServerMessage) {
    if (message.type === "snapshot") setData(message.data);
    else if (message.type === "patch") {
      if (data && !isEmptyPatch(message.patch)) setData(applyPatch(data, message.patch));
    }
    else if (message.type === "result") calls.resolve(message.callId, message.value);
    else calls.reject(message.callId, new BoardError(message.code, message.message));
  }

  function open() {
    const ws = new WebSocket(url);
    socket = ws;
    ws.onmessage = (event) => {
      try {
        handle(JSON.parse(String(event.data)));
      } catch {
        // Ignore malformed messages.
      }
    };
    ws.onclose = () => {
      if (socket !== ws) return;
      calls.rejectAll();
      if (!closed) retry = setTimeout(open, 1000);
    };
  }

  const call: Call = <T>(domain: string, action: string, args: unknown[]) =>
    calls.start((callId) => {
      if (socket?.readyState !== WebSocket.OPEN) throw unavailable();
      const message: ClientMessage = { type: "call", callId, domain, action, args };
      socket.send(JSON.stringify(message));
    }) as Promise<T>;

  open();

  return {
    getSnapshot: () => data,
    subscribe(listener) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    actions: fleetActions(call),
    close() {
      closed = true;
      clearTimeout(retry);
      socket?.close();
      calls.rejectAll();
    },
  };
}
