import { defineConfig } from "@playwright/test";

// The end-to-end tests need board-server and board-widgets checked out next to this repo.
export default defineConfig({
  testDir: "tests",
  webServer: [
    { command: "npm start", cwd: "../board-server", port: 5175, reuseExistingServer: !process.env.CI },
    { command: "npm run preview", url: "http://localhost:5173", reuseExistingServer: !process.env.CI },
    {
      command: "npm run build && npm run preview",
      cwd: "../board-widgets",
      url: "http://localhost:5174/robots-table/index.html",
      reuseExistingServer: !process.env.CI,
    },
  ],
  use: {
    baseURL: "http://localhost:5173",
    launchOptions: { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] },
  },
});
