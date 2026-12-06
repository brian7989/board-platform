import { defineConfig } from "@playwright/test";

// The end-to-end test needs the board-widgets repo checked out next to this one.
export default defineConfig({
  testDir: "tests",
  webServer: [
    { command: "npm run preview", url: "http://localhost:5173" },
    { command: "npm run build && npm run preview", cwd: "../board-widgets", url: "http://localhost:5174/todo/index.html" },
  ],
  use: { baseURL: "http://localhost:5173" },
});
