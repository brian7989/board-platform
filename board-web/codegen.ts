import type { CodegenConfig } from "@graphql-codegen/cli";

// Generates typed documents from the server's schema. Run `npm run codegen` after changing
// either the schema or src/fleet/documents.ts; the output is committed.
const config: CodegenConfig = {
  schema: "../board-server/src/schema.graphql",
  documents: "src/fleet/**/*.ts",
  ignoreNoDocuments: true,
  generates: {
    "src/fleet/gql/": {
      preset: "client",
      presetConfig: { fragmentMasking: false },
      // Enums become plain string unions ("IDLE" | "MOVING" ...), not TypeScript enums.
      config: { enumsAsTypes: true },
    },
  },
};

export default config;
