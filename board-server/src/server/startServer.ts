import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { createYoga } from "graphql-yoga";
import { useServer } from "graphql-ws/use/ws";
import { WebSocketServer } from "ws";
import { createSimFleet, type SimFleet } from "../fleet/createSimFleet.js";
import type { Context } from "./context.js";
import { toGraphQLError } from "./errors.js";
import { schema } from "./schema.js";

const PATH = "/graphql";

/** Reads ?seed=1&demand=off&speed=4. Without a seed the connection joins the shared fleet. */
function ownFleetOptions(url: string | undefined) {
  const params = new URL(url ?? "/", "http://localhost").searchParams;
  const seed = params.get("seed");
  if (seed === null) return undefined;
  const speed = Number(params.get("speed") ?? 1);
  return {
    seed: Number(seed),
    demand: params.get("demand") !== "off",
    speed: Number.isFinite(speed) ? speed : 1,
  };
}

type Enveloped = ReturnType<ReturnType<typeof createYoga>["getEnveloped"]>;

export function startServer(port: number): Promise<{ port: number; close(): Promise<void> }> {
  let shared: SimFleet | undefined;
  const sharedFleet = () => (shared ??= createSimFleet());
  // A seeded socket gets its own fleet, so tests stay isolated.
  const socketFleets = new WeakMap<object, SimFleet>();

  const yoga = createYoga<{ socket?: object; req?: { url?: string } }, Context>({
    schema,
    graphqlEndpoint: PATH,
    logging: false, // toGraphQLError logs the unexpected errors; refusals are not worth a log line
    maskedErrors: { maskError: toGraphQLError },
    context: ({ socket, req }) => {
      const options = socket && ownFleetOptions(req?.url);
      if (!socket || !options) return { fleet: sharedFleet() };
      if (!socketFleets.has(socket)) socketFleets.set(socket, createSimFleet(options));
      return { fleet: socketFleets.get(socket)! };
    },
  });

  const server = createServer(yoga);
  const wsServer = new WebSocketServer({ server, path: PATH });

  // Every operation on a socket, including queries and mutations, runs through yoga so it shares
  // the schema, context and error masking with plain HTTP.
  const stopWs = useServer(
    {
      execute: (args) => (args.rootValue as Pick<Enveloped, "execute">).execute(args),
      subscribe: (args) => (args.rootValue as Pick<Enveloped, "subscribe">).subscribe(args),
      onSubscribe: async (ctx, _id, params) => {
        const { schema, execute, subscribe, contextFactory, parse, validate } = yoga.getEnveloped({
          ...ctx,
          req: ctx.extra.request,
          socket: ctx.extra.socket,
          params,
        });
        const args = {
          schema,
          operationName: params.operationName,
          document: parse(params.query),
          variableValues: params.variables,
          contextValue: await contextFactory(),
          rootValue: { execute, subscribe },
        };
        const errors = validate(args.schema, args.document);
        return errors.length ? errors : args;
      },
    },
    wsServer,
  );

  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, () => {
      resolve({
        port: (server.address() as AddressInfo).port,
        close: async () => {
          await stopWs.dispose();
          wsServer.clients.forEach((client) => client.terminate());
          await new Promise<void>((done) => server.close(() => done()));
        },
      });
    });
  });
}
