import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BoardData } from "../../contract/index.js";
import { connectFleet } from "./connectFleet.js";

class FakeSocket {
  static OPEN = 1;
  static all: FakeSocket[] = [];
  readyState = 1;
  sent: { callId: number; domain: string; action: string; args: unknown[] }[] = [];
  onmessage?: (e: { data: string }) => void;
  onclose?: () => void;
  constructor(public url: string) {
    FakeSocket.all.push(this);
  }
  send(text: string) {
    this.sent.push(JSON.parse(text));
  }
  close() {
    this.onclose?.();
  }
  receive(message: object) {
    this.onmessage?.({ data: JSON.stringify(message) });
  }
}

const data = { floor: { size: 1 }, robots: { r1: 1 }, jobs: {}, requestors: {} } as unknown as BoardData;
const socket = () => FakeSocket.all.at(-1)!;

beforeEach(() => {
  FakeSocket.all = [];
  vi.useFakeTimers();
  vi.stubGlobal("WebSocket", FakeSocket);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("connectFleet", () => {
  it("stores the snapshot, keeps its reference, and notifies", () => {
    const fleet = connectFleet("ws://x");
    const listener = vi.fn();
    fleet.subscribe(listener);
    expect(fleet.getSnapshot()).toBeUndefined();
    socket().receive({ type: "snapshot", data });
    expect(fleet.getSnapshot()).toBeDefined();
    expect(fleet.getSnapshot()).toBe(fleet.getSnapshot());
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("merges a patch into a new object and keeps unchanged slices", () => {
    const fleet = connectFleet("ws://x");
    socket().receive({ type: "snapshot", data });
    const before = fleet.getSnapshot()!;
    socket().receive({ type: "patch", patch: { jobs: { j1: { id: "j1" } } } });
    const after = fleet.getSnapshot()!;
    expect(after).not.toBe(before);
    expect(after.floor).toBe(before.floor);
    expect(after.robots).toBe(before.robots);
    expect(after.jobs).toHaveProperty("j1");
  });

  it("resolves a call with its result", async () => {
    const fleet = connectFleet("ws://x");
    const result = fleet.actions.jobs.create({ requestorId: "a", from: "b", to: "c" });
    const call = socket().sent[0]!;
    expect(call).toMatchObject({ domain: "jobs", action: "create", args: [{ requestorId: "a", from: "b", to: "c" }] });
    socket().receive({ type: "result", callId: call.callId, value: "job-1" });
    await expect(result).resolves.toBe("job-1");
  });

  it("rejects a call with the server's BoardError", async () => {
    const fleet = connectFleet("ws://x");
    const result = fleet.actions.robots.pause("r9");
    socket().receive({ type: "error", callId: socket().sent[0]!.callId, code: "NOT_FOUND", message: "No such robot." });
    await expect(result).rejects.toMatchObject({ name: "BoardError", code: "NOT_FOUND", message: "No such robot." });
  });

  it("rejects with UNAVAILABLE after 5 seconds", async () => {
    const result = connectFleet("ws://x").actions.robots.pause("r1");
    const assertion = expect(result).rejects.toMatchObject({ code: "UNAVAILABLE" });
    await vi.advanceTimersByTimeAsync(5000);
    await assertion;
  });

  it("rejects pending calls when the socket closes, then reconnects after 1 second", async () => {
    const fleet = connectFleet("ws://x");
    const result = fleet.actions.robots.pause("r1");
    socket().close();
    await expect(result).rejects.toMatchObject({ code: "UNAVAILABLE" });
    expect(FakeSocket.all).toHaveLength(1);
    vi.advanceTimersByTime(1000);
    expect(FakeSocket.all).toHaveLength(2);
    fleet.close();
    vi.advanceTimersByTime(5000);
    expect(FakeSocket.all).toHaveLength(2);
  });
});
