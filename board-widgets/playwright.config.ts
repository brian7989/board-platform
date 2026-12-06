import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  webServer: [
    {
      command: "npm start",
      cwd: "../board-server",
      port: 5175,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: "npm run preview",
      url: "http://localhost:5174/_preview/index.html",
      reuseExistingServer: !process.env.CI,
    },
  ],
  use: {
    baseURL: "http://localhost:5174",
    // SwiftShader gives headless Chromium WebGL for floor-3d.
    launchOptions: { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] },
  },
});
