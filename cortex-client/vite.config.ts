import react from "@vitejs/plugin-react";
import { defaultClientConditions, defineConfig } from "vite";

const server = { port: 5173, strictPort: true };

export default defineConfig({
  // "/" locally; build with VITE_BASE=/cortex/ to serve from GitHub Pages.
  base: process.env.VITE_BASE ?? "/",
  plugins: [react()],
  // Use the SDK's source from the workspace: SDK edits show up live, no packing.
  resolve: {
    tsconfigPaths: true,
    conditions: ["source", ...defaultClientConditions],
  },
  server,
  preview: server,
});
