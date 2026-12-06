import { defineConfig } from "@playwright/test";

// The end-to-end tests need overmind-server and overmind-widgets checked out next to this repo.
export default defineConfig({
  testDir: "tests",
  workers: 1,
  webServer: [
    {
      command: "npm start",
      cwd: "../overmind-server",
      url: "http://127.0.0.1:5175/health",
      reuseExistingServer: !process.env.CI,
    },
    {
      command: "npm run preview",
      url: "http://localhost:5173",
      reuseExistingServer: !process.env.CI,
    },
    {
      command: "npm run build && npm run preview",
      cwd: "../overmind-widgets",
      url: "http://localhost:5174/robots-table/index.html",
      reuseExistingServer: !process.env.CI,
    },
  ],
  use: {
    baseURL: "http://localhost:5173",
    launchOptions: { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] },
  },
});
