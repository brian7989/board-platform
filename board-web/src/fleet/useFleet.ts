import { useSyncExternalStore } from "react";
import { createFleet } from "./createFleet";

// One connection for the page (module level, so StrictMode's double render doesn't open two).
const fleet = createFleet();

export function useFleet() {
  const data = useSyncExternalStore(fleet.subscribe, fleet.getSnapshot);
  return { data, actions: fleet.actions };
}
