import { WebSocketServer } from "ws";
import { createSimFleet, type SimFleet } from "../fleet/createSimFleet.js";
import { handleConnection } from "./connection.js";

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

export function startServer(port: number): Promise<{ port: number; close(): Promise<void> }> {
  let shared: SimFleet | undefined;
  const server = new WebSocketServer({ port });

  server.on("connection", (socket, request) => {
    const options = ownFleetOptions(request.url);
    // A seeded connection gets its own fleet, so tests stay isolated.
    const fleet = options ? createSimFleet(options) : (shared ??= createSimFleet());
    handleConnection(socket, fleet);
  });

  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.once("listening", () => {
      const address = server.address();
      resolve({
        port: address && typeof address === "object" ? address.port : port,
        close: () =>
          new Promise<void>((done) => {
            server.clients.forEach((client) => client.terminate());
            server.close(() => done());
          }),
      });
    });
  });
}
