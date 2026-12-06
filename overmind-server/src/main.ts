import { startServer, TRPC_PREFIX } from "./app.js";

const port = Number(process.env.PORT ?? 5175);
const server = await startServer(port);

console.log(`overmind-server listening on http://localhost:${server.port}${TRPC_PREFIX}`);
