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

const r1 = { id: "r1", name: "R1", status: "idle", battery: 1 };
const r2 = { id: "r2", name: "R2", status: "idle", battery: 1 };
const data = {
  floor: { size: 1 },
  robots: { r1, r2 },
  poses: { r1: { position: { x: 0, y: 0 }, heading: 0 } },
  jobs: {},
  requestors: {},
} as unknown as BoardData;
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

  it("applies a per-item patch into a new object and keeps unchanged items and collections", () => {
    const fleet = connectFleet("ws://x");
    socket().receive({ type: "snapshot", data });
    const before = fleet.getSnapshot()!;
    const r1b = { ...r1, battery: 0.5 };
    socket().receive({
      type: "patch",
      patch: { jobs: { set: { j1: { id: "j1" } } }, robots: { set: { r1: r1b } }, poses: { removed: ["r1"] } },
    });
    const after = fleet.getSnapshot()!;
    expect(after).not.toBe(before);
    expect(after.floor).toBe(before.floor);
    expect(after.requestors).toBe(before.requestors);
    expect(after.robots.r1).toEqual(r1b);
    expect(after.robots.r2).toBe(before.robots.r2);
    expect(after.poses).toEqual({});
    expect(after.jobs).toHaveProperty("j1");
  });

  it("ignores an empty patch: same reference, no notification", () => {
    const fleet = connectFleet("ws://x");
    socket().receive({ type: "snapshot", data });
    const before = fleet.getSnapshot();
    const listener = vi.fn();
    fleet.subscribe(listener);
    socket().receive({ type: "patch", patch: {} });
    expect(fleet.getSnapshot()).toBe(before);
    expect(listener).not.toHaveBeenCalled();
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
