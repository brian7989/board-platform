import { readFileSync } from "node:fs";
import { createSchema } from "graphql-yoga";
import type { Resolvers } from "../generated/graphql.js";
import type { Context } from "./context.js";
import { enums } from "./enums.js";
import { Mutation } from "./resolvers/mutation.js";
import { Query } from "./resolvers/query.js";
import { Subscription } from "./resolvers/subscription.js";

const typeDefs = readFileSync(new URL("../schema.graphql", import.meta.url), "utf8");

const resolvers: Resolvers = { ...enums, Query, Mutation, Subscription };

export const schema = createSchema<Context>({ typeDefs, resolvers });
