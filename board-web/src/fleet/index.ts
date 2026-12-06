import { createFleet } from "./createFleet";

// The page's one connection to the backend. The demo settings in the page URL
// (?seed=…&demand=…&speed=…) are passed on, so each page can have its own simulated fleet.
const url = new URL(import.meta.env.VITE_FLEET_URL ?? "ws://localhost:5175/graphql");
const page = new URLSearchParams(window.location.search);
for (const key of ["seed", "demand", "speed"]) {
  const value = page.get(key);
  if (value !== null) url.searchParams.set(key, value);
}

export const fleet = createFleet(url.toString());
