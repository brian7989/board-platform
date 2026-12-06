import type { AddressInfo } from "node:net";
import cors from "@fastify/cors";
import { type FastifyTRPCPluginOptions, fastifyTRPCPlugin } from "@trpc/server/adapters/fastify";
import Fastify from "fastify";
import { type AppRouter, appRouter } from "./api/routers/index.js";
import { createSimFleetRepository, type SimFleetOptions } from "./repositories/fleet.repository.js";
import { createServices } from "./services/index.js";

export const TRPC_PREFIX = "/trpc";

export async function buildApp(initialOptions?: SimFleetOptions) {
  const app = Fastify({ logger: false });
  const fleetRepo = createSimFleetRepository(initialOptions);
  const services = createServices(fleetRepo);

  app.addHook("onClose", async () => {
    fleetRepo.close();
  });

  await app.register(cors, { origin: true });

  app.get("/health", async () => ({ status: "ok" }));

  app.post<{ Body: SimFleetOptions | undefined }>("/reset", async (request) => {
    fleetRepo.reset(request.body);
    return { status: "ok" };
  });

  await app.register(fastifyTRPCPlugin, {
    prefix: TRPC_PREFIX,
    trpcOptions: {
      router: appRouter,
      createContext: () => ({ services }),
    } satisfies FastifyTRPCPluginOptions<AppRouter>["trpcOptions"],
  });

  return app;
}

export async function startServer(
  port: number,
  options?: SimFleetOptions,
): Promise<{ port: number; close(): Promise<void> }> {
  const app = await buildApp(options);
  await app.listen({ port, host: "127.0.0.1" });

  const address = app.server.address() as AddressInfo;

  return {
    port: address.port,
    close: () => app.close(),
  };
}
