import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  webServer: { command: "npm run preview", url: "http://localhost:5174/_preview/index.html" },
  use: { baseURL: "http://localhost:5174" },
});
