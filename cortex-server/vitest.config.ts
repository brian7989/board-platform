import { defineConfig } from "vitest/config";

// Use the SDK's source from the workspace, as cortex-client does.
export default defineConfig({
  resolve: { conditions: ["source"] },
  ssr: { resolve: { conditions: ["source"] } },
});
