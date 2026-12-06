import type { SubscriptionResolvers } from "../../generated/graphql.js";
import type { FleetDelta } from "../../generated/graphql.js";
import type { SimFleet } from "../../fleet/createSimFleet.js";
import type { BoardPatch } from "@your-org/board-sdk/contract";

/** The robots, poses and jobs a patch touches. */
export function toFleetDelta(patch: BoardPatch): FleetDelta {
  return {
    robots: Object.values(patch.robots?.set ?? {}),
    poses: Object.entries(patch.poses?.set ?? {}).map(([robotId, { position, heading }]) => ({ robotId, position, heading })),
    jobs: Object.values(patch.jobs?.set ?? {}),
    removedJobIds: [...(patch.jobs?.removed ?? [])],
  };
}

const isEmptyDelta = (d: FleetDelta) =>
  !d.robots.length && !d.poses.length && !d.jobs.length && !d.removedJobIds.length;

/**
 * Yields a delta after each change to the fleet. The fleet ticks only while this runs, so the
 * `finally` (run when the client unsubscribes or disconnects) stops the ticks again.
 */
async function* fleetChanges(fleet: SimFleet): AsyncGenerator<FleetDelta> {
  let wake: (() => void) | undefined;
  let dirty = false;
  const unsubscribe = fleet.subscribe(() => {
    dirty = true;
    wake?.();
  });
  try {
    let sent = fleet.getSnapshot();
    for (;;) {
      if (!dirty) await new Promise<void>((resolve) => (wake = resolve));
      dirty = false;
      const latest = fleet.getSnapshot();
      const delta = toFleetDelta(fleet.getPatch(sent, latest));
      sent = latest;
      if (!isEmptyDelta(delta)) yield delta;
    }
  } finally {
    unsubscribe();
  }
}

export const Subscription: SubscriptionResolvers = {
  fleetChanged: {
    subscribe: (_, __, { fleet }) => fleetChanges(fleet),
    resolve: (delta: FleetDelta) => delta,
  },
};
