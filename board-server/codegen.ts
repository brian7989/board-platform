import type { CodegenConfig } from "@graphql-codegen/cli";

const contract = "@your-org/board-sdk/contract";

const config: CodegenConfig = {
  schema: "src/schema.graphql",
  generates: {
    "src/generated/graphql.ts": {
      plugins: ["typescript", "typescript-resolvers"],
      config: {
        useTypeImports: true,
        contextType: "../server/context.js#Context",
        // Resolvers return the contract's strings; src/server/enums.ts maps them to the GraphQL names.
        enumValues: {
          WaypointKind: `${contract}#WaypointKind`,
          RobotStatus: `${contract}#RobotStatus`,
          RequestorKind: `${contract}#RequestorKind`,
          JobStatus: `${contract}#JobStatus`,
        },
      },
    },
  },
};

export default config;
