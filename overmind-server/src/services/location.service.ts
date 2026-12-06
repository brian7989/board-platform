import type { Locations } from "@overmind/widget-sdk/types";
import type { FleetRepository } from "../repositories/fleet.repository.js";

export type LocationService = {
  getLocations(): Locations;
};

export function createLocationService(fleetRepo: FleetRepository): LocationService {
  return {
    getLocations: () => fleetRepo.getSnapshot().locations,
  };
}
