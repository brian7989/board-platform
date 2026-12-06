import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Sandboxed frames have the origin "null", so local servers must allow it.
const server = { port: 5174, strictPort: true, cors: { origin: "*" } };

// Root is widgets/, so dev and built URLs match: /<widget>/index.html
export default defineConfig({
  root: "widgets",
  plugins: [react()],
  server,
  preview: server,
  build: { outDir: "../dist" },
});
