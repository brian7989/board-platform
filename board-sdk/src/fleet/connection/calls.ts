import { BoardError, genericMessages } from "../../contract/index.js";

type Pending = { resolve(value: unknown): void; reject(error: BoardError): void; timer: ReturnType<typeof setTimeout> };

export const unavailable = () => new BoardError("UNAVAILABLE", genericMessages.UNAVAILABLE);

/** Tracks calls awaiting an answer from the server. Each gives up after 5 seconds. */
export function createCalls() {
  const pending = new Map<number, Pending>();
  let nextId = 1;

  function settle(callId: number, how: (p: Pending) => void) {
    const p = pending.get(callId);
    if (!p) return;
    pending.delete(callId);
    clearTimeout(p.timer);
    how(p);
  }

  return {
    start(send: (callId: number) => void): Promise<unknown> {
      return new Promise((resolve, reject) => {
        const callId = nextId++;
        const timer = setTimeout(() => settle(callId, (p) => p.reject(unavailable())), 5000);
        pending.set(callId, { resolve, reject, timer });
        try {
          send(callId);
        } catch {
          settle(callId, (p) => p.reject(unavailable()));
        }
      });
    },
    resolve: (callId: number, value: unknown) => settle(callId, (p) => p.resolve(value)),
    reject: (callId: number, error: BoardError) => settle(callId, (p) => p.reject(error)),
    rejectAll: () => [...pending.keys()].forEach((id) => settle(id, (p) => p.reject(unavailable()))),
  };
}

export type Call = <T>(domain: string, action: string, args: unknown[]) => Promise<T>;
