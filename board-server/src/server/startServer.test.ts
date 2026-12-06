import { afterEach, describe, expect, it } from "vitest";
import { createClient, type Client } from "graphql-ws";
import WebSocket from "ws";
import { startServer } from "./startServer.js";

let close: (() => Promise<void>) | undefined;
const clients: Client[] = [];
afterEach(async () => {
  clients.splice(0).forEach((client) => client.dispose());
  await close?.();
  close = undefined;
});

async function start(query = "?seed=1&demand=off&speed=4") {
  const server = await startServer(0);
  close = server.close;
  return { server, client: connect(server.port, query) };
}

function connect(port: number, query = "?seed=1&demand=off&speed=4") {
  const client = createClient({ url: `ws://localhost:${port}/graphql${query}`, webSocketImpl: WebSocket, lazy: false });
  clients.push(client);
  return client;
}

type Result = { data?: any; errors?: readonly { message: string; extensions?: any; stack?: string }[] };

/** Runs a query or mutation over the socket. */
function run(client: Client, query: string, variables?: Record<string, unknown>) {
  return new Promise<Result>((resolve, reject) => {
    let result: Result = {};
    client.subscribe({ query, variables }, { next: (value) => (result = value as Result), error: reject, complete: () => resolve(result) });
  });
}

/** Collects fleetChanged deltas; `until` resolves with the first delta that matches. */
function watch(client: Client) {
  const inbox: any[] = [];
  const waiting: (() => void)[] = [];
  client.subscribe(
    { query: "subscription { fleetChanged { robots { id } poses { robotId } jobs { id status } removedJobIds } }" },
    {
      next: (value) => {
        inbox.push((value.data as any).fleetChanged);
        waiting.splice(0).forEach((wake) => wake());
      },
      error: () => {},
      complete: () => {},
    },
  );
  return async (match: (delta: any) => boolean) => {
    for (;;) {
      const index = inbox.findIndex(match);
      if (index >= 0) return inbox.splice(index, 1)[0];
      await new Promise<void>((wake) => waiting.push(wake));
    }
  };
}

const CREATE = `mutation ($input: NewJobInput!) { createJob(input: $input) { id status from to } }`;
const goodJob = { requestorId: "req-1", from: "wp-1", to: "wp-4" };

describe("board-server GraphQL", () => {
  it("answers the snapshot query", async () => {
    const { client } = await start();
    const { data } = await run(
      client,
      "{ robots { id status } floor { waypoints { id kind } edges { id } } poses { robotId position { x } } }",
    );
    expect(data.robots).toHaveLength(5);
    expect(data.floor.waypoints).toHaveLength(12);
    expect(data.floor.edges).toHaveLength(17);
    expect(data.poses).toHaveLength(5);
  });

  it("refuses bad arguments with INVALID and unknown ids with NOT_FOUND, without stacks", async () => {
    const { client } = await start();
    for (const bad of [{ ...goodJob, requestorId: "" }, { ...goodJob, from: "x".repeat(300) }]) {
      const result = await run(client, CREATE, { input: bad });
      expect(result.errors?.[0]).toMatchObject({ message: "The request was not valid.", extensions: { code: "INVALID" } });
    }
    const unknown = await run(client, 'mutation { cancelJob(jobId: "job-99") { id } }');
    expect(unknown.errors?.[0]).toMatchObject({ message: "Job not found.", extensions: { code: "NOT_FOUND" } });
    expect(JSON.stringify(unknown)).not.toMatch(/stack|\.ts|node_modules/);
    const conflict = await run(client, 'mutation { resumeRobot(robotId: "robot-1") { id } }');
    expect(conflict.errors?.[0]?.extensions?.code).toBe("CONFLICT");
  });

  it("creates a job and sends it in a fleetChanged delta", async () => {
    const { client } = await start();
    const next = watch(client);
    const { data } = await run(client, CREATE, { input: goodJob });
    expect(data.createJob).toMatchObject({ id: expect.stringMatching(/^job-/), status: "QUEUED", from: "wp-1", to: "wp-4" });
    const delta = await next((d) => d.jobs.some((job: any) => job.id === data.createJob.id));
    expect(delta.jobs[0].status).toMatch(/^[A-Z_]+$/);
    const queried = await run(client, "{ jobs { id } }");
    expect(queried.data.jobs).toHaveLength(1);
  });

  it("sends deltas with only the items that changed", async () => {
    const { client } = await start();
    const next = watch(client);
    await run(client, CREATE, { input: goodJob });
    const delta = await next((d) => d.poses.length > 0 && d.jobs.length === 0);
    expect(delta.robots).toEqual([]);
    expect(delta.poses.length).toBeLessThan(5);
  });

  it("returns SCREAMING_CASE enums", async () => {
    const { client } = await start();
    const { data } = await run(client, "{ robots { status } floor { waypoints { kind } } requestors { kind } }");
    expect(data.robots[0].status).toMatch(/^[A-Z_]+$/);
    expect(["STATION", "CHARGER", "JUNCTION"]).toContain(data.floor.waypoints[0].kind);
    expect(["STATION", "OPERATOR"]).toContain(data.requestors[0].kind);
  });

  it("gives each seeded socket its own fleet, and unseeded sockets share one", async () => {
    const { server, client: a } = await start();
    const b = connect(server.port);
    await run(a, CREATE, { input: goodJob });
    expect((await run(a, "{ jobs { id } }")).data.jobs).toHaveLength(1);
    expect((await run(b, "{ jobs { id } }")).data.jobs).toHaveLength(0);

    const x = connect(server.port, "");
    const y = connect(server.port, "");
    await run(x, CREATE, { input: goodJob });
    expect((await run(y, "{ jobs { id } }")).data.jobs).toHaveLength(1);
  });

  it("answers plain HTTP with the shared fleet", async () => {
    const { server } = await start();
    const response = await fetch(`http://localhost:${server.port}/graphql`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ query: "{ robots { id } }" }),
    });
    expect(((await response.json()) as Result).data.robots).toHaveLength(5);
  });
});
