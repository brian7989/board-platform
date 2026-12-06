import { connectFleet } from "@your-org/board-sdk/fleet";

/** Connects to board-server. Swap this for your backend. */
export function createFleet() {
  const incoming = new URLSearchParams(window.location.search);
  const params = new URLSearchParams();
  for (const key of ["seed", "demand", "speed"]) {
    const value = incoming.get(key);
    if (value !== null) params.set(key, value);
  }
  return connectFleet(`${import.meta.env.VITE_FLEET_URL ?? "ws://localhost:5175"}/?${params}`);
}
