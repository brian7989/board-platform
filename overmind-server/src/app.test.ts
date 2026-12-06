import { createTRPCClient, httpBatchLink, TRPCClientError } from "@trpc/client";
import { afterEach, describe, expect, it } from "vitest";
import type { AppRouter } from "./api/routers/index.js";
import { startServer, TRPC_PREFIX } from "./app.js";

let closeServer: (() => Promise<void>) | undefined;

afterEach(async () => {
  await closeServer?.();
  closeServer = undefined;
});

async function start() {
  const server = await startServer(0, { seed: 1, demand: false, speed: 4 });
  closeServer = server.close;

  const client = createTRPCClient<AppRouter>({
    links: [httpBatchLink({ url: `http://127.0.0.1:${server.port}${TRPC_PREFIX}` })],
  });

  return { server, client };
}

const goodJob = { requestorId: "req-1", from: "wp-1", to: "wp-4" };

describe("overmind-server Fastify + tRPC HTTP", () => {
  it("returns domain data from locations, robots, and jobs routers", async () => {
    const { client } = await start();
    const [locations, robots, jobs, requestors] = await Promise.all([
      client.locations.get.query(),
      client.robots.list.query(),
      client.jobs.list.query(),
      client.jobs.requestors.query(),
    ]);

    expect(Object.keys(locations.waypoints)).toHaveLength(12);
    expect(Object.keys(locations.edges)).toHaveLength(17);
    expect(Object.keys(robots)).toHaveLength(5);
    expect(robots["robot-1"]?.pose).toBeDefined();
    expect(Object.keys(jobs)).toHaveLength(0);
    expect(Object.keys(requestors)).toHaveLength(4);
  });

  it("maps domain refusals to standard tRPC codes without stack traces", async () => {
    const { client } = await start();

    for (const bad of [
      { ...goodJob, requestorId: "" },
      { ...goodJob, from: "x".repeat(300) },
    ]) {
      const error = await client.jobs.create.mutate(bad).catch((err: unknown) => err);
      expect(error).toBeInstanceOf(TRPCClientError);
      const trpcError = error as TRPCClientError<AppRouter>;
      expect(trpcError.message).toBe("The request was not valid.");
      expect(trpcError.data?.code).toBe("BAD_REQUEST");
    }

    const unknown = await client.jobs.cancel.mutate("job-99").catch((err: unknown) => err);
    expect(unknown).toBeInstanceOf(TRPCClientError);
    const notFound = unknown as TRPCClientError<AppRouter>;
    expect(notFound.message).toBe("Job not found.");
    expect(notFound.data?.code).toBe("NOT_FOUND");
    expect(JSON.stringify(notFound.data)).not.toMatch(/stack|\.ts|node_modules/);

    const conflict = await client.robots.resume.mutate("robot-1").catch((err: unknown) => err);
    expect((conflict as TRPCClientError<AppRouter>).data?.code).toBe("CONFLICT");
  });

  it("creates jobs and pauses/resumes robots", async () => {
    const { client } = await start();

    const jobId = await client.jobs.create.mutate(goodJob);
    expect(jobId).toMatch(/^job-/);
    expect(Object.keys(await client.jobs.list.query())).toContain(jobId);

    await client.robots.pause.mutate("robot-1");
    expect((await client.robots.list.query())["robot-1"]?.status).toBe("paused");

    await client.robots.resume.mutate("robot-1");
    expect((await client.robots.list.query())["robot-1"]?.status).toBe("idle");
  });

  it("exposes /health and /reset endpoints", async () => {
    const { server, client } = await start();

    const health = await fetch(`http://127.0.0.1:${server.port}/health`);
    expect(await health.json()).toEqual({ status: "ok" });

    await client.jobs.create.mutate(goodJob);
    expect(Object.keys(await client.jobs.list.query())).toHaveLength(1);

    await fetch(`http://127.0.0.1:${server.port}/reset`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ seed: 1, demand: false, speed: 1 }),
    });

    expect(Object.keys(await client.jobs.list.query())).toHaveLength(0);
  });
});
