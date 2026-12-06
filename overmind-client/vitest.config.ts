import { defineConfig } from "vitest/config";

// Only unit tests next to the source; tests/ belongs to Playwright.
export default defineConfig({
  resolve: {
    tsconfigPaths: true,
    conditions: ["source"],
  },
  ssr: {
    resolve: { conditions: ["source"] },
  },
  test: { include: ["src/**/*.test.ts"] },
});
