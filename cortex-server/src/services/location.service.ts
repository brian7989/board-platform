import type { Locations } from "@brian7989/cortex-widget-sdk/types";
import type { FleetRepository } from "../repositories/fleet.repository.js";

export type LocationService = {
  getLocations(): Locations;
};

export function createLocationService(fleetRepo: FleetRepository): LocationService {
  return {
    getLocations: () => fleetRepo.getSnapshot().locations,
  };
}
