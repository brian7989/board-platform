import { defineConfig } from "vitest/config";

// Only unit tests next to the source; tests/ belongs to Playwright.
export default defineConfig({
  test: { include: ["src/**/*.test.ts"] },
});
