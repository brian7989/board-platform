import react from "@vitejs/plugin-react";
import { defaultClientConditions, defineConfig } from "vite";

const server = { port: 5173, strictPort: true };

export default defineConfig({
  plugins: [react()],
  // Use the SDK's source from the workspace: SDK edits show up live, no packing.
  resolve: {
    tsconfigPaths: true,
    conditions: ["source", ...defaultClientConditions],
  },
  server,
  preview: server,
});
