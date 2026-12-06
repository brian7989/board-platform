import { afterEach, describe, expect, it } from "vitest";
import WebSocket from "ws";
import type { ServerMessage } from "@your-org/board-sdk/fleet";
import { startServer } from "./startServer.js";

let close: (() => Promise<void>) | undefined;
afterEach(async () => {
  await close?.();
  close = undefined;
});

/** Connects and gives back a way to wait for the next message that matches. */
async function connect(port: number, query = "?seed=1&demand=off&speed=4") {
  const socket = new WebSocket(`ws://localhost:${port}/${query}`);
  const inbox: ServerMessage[] = [];
  const waiting: (() => void)[] = [];
  socket.on("message", (raw) => {
    inbox.push(JSON.parse(raw.toString()));
    waiting.splice(0).forEach((wake) => wake());
  });
  await new Promise((resolve) => socket.once("open", resolve));

  async function next(match: (message: ServerMessage) => boolean): Promise<ServerMessage> {
    for (;;) {
      const index = inbox.findIndex(match);
      if (index >= 0) return inbox.splice(index, 1)[0]!;
      await new Promise<void>((wake) => waiting.push(wake));
    }
  }
  let callId = 0;
  async function call(domain: string, action: string, ...args: unknown[]) {
    const id = ++callId;
    socket.send(JSON.stringify({ type: "call", callId: id, domain, action, args }));
    return next((m) => (m.type === "result" || m.type === "error") && m.callId === id);
  }
  return { socket, next, call };
}

describe("board-server", () => {
  it("sends a snapshot, answers calls, and sends patches", async () => {
    const server = await startServer(0);
    close = server.close;
    const client = await connect(server.port);

    const snapshot = await client.next((m) => m.type === "snapshot");
    expect(snapshot.type === "snapshot" && Object.keys(snapshot.data.robots)).toHaveLength(5);

    const invalid = await client.call("jobs", "create", { requestorId: "req-1", from: "wp-1" });
    expect(invalid).toMatchObject({ type: "error", code: "INVALID" });

    const unknown = await client.call("jobs", "cancel", "job-99");
    expect(unknown).toMatchObject({ type: "error", code: "NOT_FOUND" });

    const missing = await client.call("jobs", "explode");
    expect(missing).toMatchObject({ type: "error", code: "INVALID", message: "Unknown action." });
    const proto = await client.call("__proto__", "toString");
    expect(proto).toMatchObject({ type: "error", code: "INVALID" });

    const created = await client.call("jobs", "create", { requestorId: "req-1", from: "wp-1", to: "wp-4" });
    expect(created).toMatchObject({ type: "result", value: expect.stringMatching(/^job-/) });

    const patch = await client.next((m) => m.type === "patch" && "jobs" in m.patch);
    expect(patch.type === "patch" && Object.keys(patch.patch.jobs?.set ?? {})).toHaveLength(1);
    expect(patch.type === "patch" && patch.patch.floor).toBeUndefined();
    expect(patch.type === "patch" && patch.patch.requestors).toBeUndefined();
    expect(patch.type === "patch" && patch.patch.robots).toBeUndefined();
    client.socket.close();
  });

  it("sends patches whose set holds only the items that changed", async () => {
    const server = await startServer(0);
    close = server.close;
    const client = await connect(server.port);
    const snapshot = await client.next((m) => m.type === "snapshot");
    await client.call("jobs", "create", { requestorId: "req-1", from: "wp-1", to: "wp-4" });
    const patch = await client.next((m) => m.type === "patch" && "poses" in m.patch);
    if (snapshot.type !== "snapshot" || patch.type !== "patch") throw new Error("unexpected messages");
    const poses = patch.patch.poses!.set!;
    expect(Object.keys(poses).length).toBeGreaterThan(0);
    expect(Object.keys(poses).length).toBeLessThan(5);
    expect(poses).not.toHaveProperty("robot-1");
    client.socket.close();
  });

  it("gives each seeded connection its own fleet", async () => {
    const server = await startServer(0);
    close = server.close;
    const a = await connect(server.port);
    const b = await connect(server.port);
    await a.call("jobs", "create", { requestorId: "req-1", from: "wp-1", to: "wp-4" });
    const snapshot = await b.next((m) => m.type === "snapshot");
    expect(snapshot.type === "snapshot" && Object.keys(snapshot.data.jobs)).toHaveLength(0);
    a.socket.close();
    b.socket.close();
  });
});
