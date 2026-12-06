import type { QueryResolvers } from "../../generated/graphql.js";

export const Query: QueryResolvers = {
  floor: (_, __, { fleet }) => {
    const { size, waypoints, edges } = fleet.getSnapshot().floor;
    return { width: size.width, depth: size.depth, waypoints: Object.values(waypoints), edges: Object.values(edges) };
  },
  robots: (_, __, { fleet }) => Object.values(fleet.getSnapshot().robots),
  poses: (_, __, { fleet }) =>
    Object.entries(fleet.getSnapshot().poses).map(([robotId, { position, heading }]) => ({ robotId, position, heading })),
  jobs: (_, __, { fleet }) => Object.values(fleet.getSnapshot().jobs),
  requestors: (_, __, { fleet }) => Object.values(fleet.getSnapshot().requestors),
};
