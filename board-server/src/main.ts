import { startServer } from "./server/startServer.js";

const port = Number(process.env.PORT ?? 5175);
const server = await startServer(port);
console.log(`board-server listening on ws://localhost:${server.port}/graphql`);
