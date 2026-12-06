import { applyPatch, type BoardData } from "@your-org/board-sdk/contract";
import type { BoardSource } from "@your-org/board-sdk/board";
import { createActions } from "./actions";
import { createGraphqlClient } from "./client";
import { FleetChanged, Snapshot } from "./documents";
import { toBoardData, toBoardPatch } from "./toBoardData";

/** Connects to a fleet backend over GraphQL (graphql-ws) and presents it as a board source. */
export function createFleet(url: string): BoardSource {
  const client = createGraphqlClient(url);
  const listeners = new Set<() => void>();

  // Undefined until the first snapshot. After a reconnect the old data stays until a new snapshot replaces it.
  let data: BoardData | undefined;
  // Incremented per snapshot request; a late answer to an earlier request is dropped.
  let latestRequest = 0;
  // False from (re)connect until that connection's snapshot has arrived.
  let hasSnapshot = false;

  function setData(next: BoardData) {
    data = next;
    listeners.forEach((listener) => listener());
  }

  // Started before the first snapshot request, so no change can fall between the two.
  client.listen(FleetChanged, ({ fleetChanged }) => {
    // A delta that arrives before the snapshot was produced before the snapshot was read, so
    // it is already included in it. Applying it on top would be redundant or move data backwards.
    if (!hasSnapshot || !data) return;
    const next = applyPatch(data, toBoardPatch(fleetChanged));
    if (isSame(next, data)) return; // keep the reference, so React does not re-render
    setData(next);
  });

  async function loadSnapshot() {
    hasSnapshot = false;
    const request = ++latestRequest;
    try {
      const result = await client.run(Snapshot, {});
      if (request !== latestRequest) return;
      hasSnapshot = true;
      setData(toBoardData(result));
    } catch (error) {
      console.error("fleet snapshot failed", error); // the next reconnect tries again
    }
  }

  // Runs on the first connect and on every reconnect; deltas missed while offline are gone,
  // so a fresh snapshot is the only way to catch up.
  client.onConnected(loadSnapshot);

  return {
    getSnapshot: () => data,
    subscribe(listener) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    actions: createActions(client),
  };
}

/** applyPatch always returns a new top-level object; the parts keep their reference when unchanged. */
function isSame(next: BoardData, previous: BoardData): boolean {
  return (
    next.floor === previous.floor &&
    next.robots === previous.robots &&
    next.poses === previous.poses &&
    next.jobs === previous.jobs &&
    next.requestors === previous.requestors
  );
}
